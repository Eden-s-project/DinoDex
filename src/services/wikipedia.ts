import { z } from 'zod';
import { cleanDescription, cleanText } from '../utils/text';
import type { Dinosaur } from './dinosaurs';

// Atualiza texto, imagem e citação de cada dinossauro direto da Wikipédia (em inglês).
// Usado SÓ pelo script `bun run sync-data`, nunca pelo site.
// Classificação, dieta, locomoção e período continuam da coleta da RESTasaurus: vêm da
// tabela lateral do artigo, quase não mudam e são o trecho mais difícil de extrair (fase 2).

const WIKIPEDIA_API = 'https://en.wikipedia.org/w/api.php';
// A política da Wikimedia pede que robôs se identifiquem com nome e um contato
export const USER_AGENT = 'DinoDex/1.0 (https://github.com/Eden-s-project/DinoDex)';
const PAGES_PER_REQUEST = 20; // limite do resumo (exlimit) por pedido
const FILES_PER_REQUEST = 50; // limite de títulos por pedido
const PUBLIC_DOMAIN_URL = 'https://creativecommons.org/public-domain/';

// ---------- Respostas da API ----------

const titleMapSchema = z.array(z.object({ from: z.string(), to: z.string() })).optional();

const pagesResponseSchema = z.object({
    continue: z.record(z.string(), z.union([z.string(), z.number()])).optional(),
    query: z.object({
        normalized: titleMapSchema,
        redirects: titleMapSchema,
        pages: z.array(z.object({
            title: z.string(),
            missing: z.boolean().optional(),
            fullurl: z.string().optional(),
            extract: z.string().optional(),
            pageimage: z.string().optional(), // nome do arquivo, sem "File:"
            revisions: z.array(z.object({ timestamp: z.string() })).optional(),
        })),
    }),
});

const metadataValue = z.object({ value: z.union([z.string(), z.number()]) }).optional();

const imagesResponseSchema = z.object({
    query: z.object({
        normalized: titleMapSchema,
        pages: z.array(z.object({
            title: z.string(),
            imageinfo: z.array(z.object({
                url: z.string(),
                extmetadata: z.object({
                    Artist: metadataValue,
                    LicenseShortName: metadataValue,
                    LicenseUrl: metadataValue,
                    UsageTerms: metadataValue,
                }).optional(),
            })).optional(),
        })),
    }),
});

type ApiPage = z.infer<typeof pagesResponseSchema>['query']['pages'][number];
type ApiFile = z.infer<typeof imagesResponseSchema>['query']['pages'][number];

export interface WikiPage {
    title: string;
    url: string;
    extract: string;
    lastRevision: string; // ISO
    imageFile: string | null; // "Arquivo.jpg"
}

export type WikiImage = Dinosaur['image'];

// ---------- Regras puras (testadas em wikipedia.test.ts) ----------

// "https://en.wikipedia.org/wiki/Mei_long" -> "Mei long" (título que a API aceita)
export function titleFromWikipediaUrl(url: string): string {
    const slug = url.split('/wiki/')[1] ?? '';
    return decodeURIComponent(slug).replaceAll('_', ' ');
}

export function chunk<T>(items: readonly T[], size: number): T[][] {
    return Array.from({ length: Math.ceil(items.length / size) }, (_, index) => items.slice(index * size, (index + 1) * size));
}

// Mesmo formato da citação da RESTasaurus:
// Wikipedia contributors. "Zuul." Wikipedia, The Free Encyclopedia. Wikimedia Foundation, 28 Nov 2023. Web. 30 Jan 2024.
export function buildCitation(pageTitle: string, lastRevision: string, accessedAt: Date): string {
    const format = (date: Date) => date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
    return `Wikipedia contributors. "${pageTitle}." Wikipedia, The Free Encyclopedia. Wikimedia Foundation, ${format(new Date(lastRevision))}. Web. ${format(accessedAt)}.`;
}

// O autor vem em HTML: '<a href="//commons.wikimedia.org/wiki/User:FunkMonk">FunkMonk</a>'
export function parseArtist(html: string): { author: string; authorUrl: string } {
    const href = html.match(/href="([^"]+)"/)?.[1] ?? '';
    const authorUrl = href.startsWith('//') ? `https:${href}` : href.startsWith('/wiki/') ? `https://commons.wikimedia.org${href}` : href;
    const author = cleanText(html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' '));
    return { author, authorUrl: cleanText(authorUrl) };
}

type Metadata = NonNullable<NonNullable<ApiFile['imageinfo']>[number]['extmetadata']>;

// Mesma regra da RESTasaurus: fora o domínio público, o nome completo da licença está em UsageTerms
export function parseLicense(metadata: Metadata): { license: string; licenseUrl: string } {
    const shortName = String(metadata.LicenseShortName?.value ?? '');
    const isPublicDomain = shortName === '' || shortName.toLowerCase() === 'public domain';
    return {
        license: isPublicDomain ? shortName : String(metadata.UsageTerms?.value ?? shortName),
        licenseUrl: isPublicDomain ? PUBLIC_DOMAIN_URL : String(metadata.LicenseUrl?.value ?? ''),
    };
}

// "File:Achelousaurus holotype (1).jpg" -> "Achelousaurus holotype (1)"
export function imageTitleFromFile(fileTitle: string): string {
    const name = fileTitle.replace(/^File:/, '');
    const dot = name.lastIndexOf('.');
    return dot > 0 ? name.slice(0, dot) : name;
}

export function toWikiImage(file: ApiFile): WikiImage | null {
    const info = file.imageinfo?.[0];
    if (!info) return null;
    const metadata = info.extmetadata ?? {};
    return {
        // A Wikimedia anexa "?utm_source=...&utm_campaign=imageinfo" na URL: sem tirar, o
        // arquivo parecia outro e a miniatura não era reconhecida (caía no original de vários MB)
        url: info.url.split('?')[0],
        title: imageTitleFromFile(file.title),
        ...parseArtist(String(metadata.Artist?.value ?? '')),
        ...parseLicense(metadata),
    };
}

// Aplica o que veio da Wikipédia. Sem página ou sem texto (artigo apagado, renomeado sem
// redirecionamento, falha pontual), o dinossauro fica como estava
// Também fica como estava quando o artigo não mudou: a citação traz a data de acesso
// ("Web. 30 Nov 2026."), e trocá-la toda semana faria o robô gravar os 1186 registros
// sem nenhuma edição na Wikipédia
export function refreshDinosaur(dino: Dinosaur, page: WikiPage | undefined, image: WikiImage | null | undefined, accessedAt: Date): Dinosaur {
    const description = page ? cleanDescription(page.extract) : '';
    if (!page || description === '') return dino;

    const citation = buildCitation(page.title, page.lastRevision, accessedAt);
    const withoutAccessDate = (text: string) => text.split(' Web. ')[0];
    const nextImage = image ?? dino.image;
    const unchanged = description === dino.description
        && nextImage.url === dino.image.url
        && page.url === dino.source.wikipediaUrl
        && withoutAccessDate(citation) === withoutAccessDate(dino.source.citation);
    if (unchanged) return dino;

    return {
        ...dino,
        description,
        image: nextImage,
        source: { ...dino.source, wikipediaUrl: page.url, citation },
    };
}

// Segue "normalized" (Mei_long -> Mei long) e "redirects" (nome antigo -> artigo novo)
function resolveTitle(title: string, maps: { from: string; to: string }[]): string {
    return maps.reduce((current, map) => (map.from === current ? map.to : current), title);
}

// ---------- Rede ----------

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// Um pedido por vez. maxlag=5: se os servidores estiverem atrasados, a API pede para
// esperar (erro "maxlag" ou 429/503) e a gente tenta de novo até 4 vezes
async function wikipediaGet(params: Record<string, string>): Promise<unknown> {
    const url = `${WIKIPEDIA_API}?${new URLSearchParams({ format: 'json', formatversion: '2', maxlag: '5', ...params })}`;
    for (let attempt = 1; ; attempt += 1) {
        const response = await fetch(url, { headers: { 'User-Agent': USER_AGENT } });
        const body: unknown = response.ok ? await response.json() : null;
        const lagged = typeof body === 'object' && body !== null && 'error' in body
            && JSON.stringify(body).includes('"maxlag"');
        if (response.ok && !lagged) return body;
        if (attempt >= 4 || (!lagged && ![429, 500, 502, 503, 504].includes(response.status))) {
            throw new Error(`Wikipédia respondeu ${response.status} em ${url}`);
        }
        await wait(5000 * attempt);
    }
}

// Resumo + data da última edição + link + imagem principal de até 20 artigos.
// O resumo pode vir em partes ("continue"): pede de novo até completar
async function fetchPageBatch(titles: string[]): Promise<{ requested: string; page: ApiPage }[]> {
    const base = {
        action: 'query',
        prop: 'extracts|revisions|pageimages|info',
        exintro: '1',
        explaintext: '1',
        exlimit: 'max',
        rvprop: 'timestamp',
        piprop: 'name',
        inprop: 'url',
        redirects: '1',
        titles: titles.join('|'),
    };

    const collect = async (continueParams: Record<string, string>, acc: Map<string, ApiPage>, maps: { from: string; to: string }[]): Promise<{ pages: Map<string, ApiPage>; maps: { from: string; to: string }[] }> => {
        const parsed = pagesResponseSchema.parse(await wikipediaGet({ ...base, ...continueParams }));
        const merged = new Map(acc);
        parsed.query.pages.forEach((page) => {
            const previous = merged.get(page.title);
            merged.set(page.title, { ...previous, ...page, extract: page.extract ?? previous?.extract });
        });
        const allMaps = maps.length > 0 ? maps : [...(parsed.query.normalized ?? []), ...(parsed.query.redirects ?? [])];
        if (!parsed.continue) return { pages: merged, maps: allMaps };
        const next = Object.fromEntries(Object.entries(parsed.continue).map(([key, value]) => [key, String(value)]));
        return collect(next, merged, allMaps);
    };

    const { pages, maps } = await collect({}, new Map(), []);
    return titles.flatMap((requested) => {
        const page = pages.get(resolveTitle(requested, maps));
        return page ? [{ requested, page }] : [];
    });
}

// Autor, licença e URL de até 50 imagens. A Wikipédia em inglês responde também pelos
// arquivos do Commons
async function fetchImageBatch(fileNames: string[]): Promise<{ fileName: string; image: WikiImage | null }[]> {
    const parsed = imagesResponseSchema.parse(await wikipediaGet({
        action: 'query',
        prop: 'imageinfo',
        iiprop: 'url|extmetadata',
        iiextmetadatafilter: 'Artist|LicenseShortName|LicenseUrl|UsageTerms',
        iiextmetadatalanguage: 'en',
        titles: fileNames.map((name) => `File:${name}`).join('|'),
    }));
    const maps = parsed.query.normalized ?? [];
    return fileNames.map((fileName) => {
        const file = parsed.query.pages.find((page) => page.title === resolveTitle(`File:${fileName}`, maps));
        return { fileName, image: file ? toWikiImage(file) : null };
    });
}

async function inSequence<T, R>(batches: T[][], run: (batch: T[]) => Promise<R[]>): Promise<R[]> {
    return batches.reduce<Promise<R[]>>(async (accPromise, batch) => [...(await accPromise), ...(await run(batch))], Promise.resolve([]));
}

export interface RefreshReport {
    data: Dinosaur[];
    changed: number; // dinossauros com qualquer mudança (0 = nada para gravar)
    textChanged: number;
    imageChanged: number;
    kept: string[]; // dinossauros sem página na Wikipédia, mantidos como estavam
}

export async function refreshFromWikipedia(dinosaurs: Dinosaur[], accessedAt = new Date()): Promise<RefreshReport> {
    const titles = dinosaurs.map((dino) => titleFromWikipediaUrl(dino.source.wikipediaUrl));
    const pageResults = await inSequence(chunk(titles, PAGES_PER_REQUEST), fetchPageBatch);
    const pages = new Map(pageResults.flatMap(({ requested, page }) => {
        if (page.missing || !page.extract || !page.revisions?.[0]) return [];
        const wikiPage: WikiPage = {
            title: page.title,
            url: page.fullurl ?? `https://en.wikipedia.org/wiki/${encodeURIComponent(page.title.replaceAll(' ', '_'))}`,
            extract: page.extract,
            lastRevision: page.revisions[0].timestamp,
            imageFile: page.pageimage ?? null,
        };
        return [[requested, wikiPage] as const];
    }));

    const fileNames = [...new Set([...pages.values()].flatMap((page) => (page.imageFile ? [page.imageFile] : [])))];
    const imageResults = await inSequence(chunk(fileNames, FILES_PER_REQUEST), fetchImageBatch);
    const images = new Map(imageResults.map(({ fileName, image }) => [fileName, image] as const));

    const data = dinosaurs.map((dino, index) => {
        const page = pages.get(titles[index]);
        const image = page?.imageFile ? images.get(page.imageFile) : undefined;
        return refreshDinosaur(dino, page, image, accessedAt);
    });

    return {
        data,
        changed: data.filter((dino, index) => dino !== dinosaurs[index]).length,
        textChanged: data.filter((dino, index) => dino.description !== dinosaurs[index].description).length,
        imageChanged: data.filter((dino, index) => dino.image.url !== dinosaurs[index].image.url).length,
        kept: dinosaurs.filter((_, index) => !pages.has(titles[index])).map((dino) => dino.name),
    };
}
