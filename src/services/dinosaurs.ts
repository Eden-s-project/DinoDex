import { z } from 'zod';
import { taxonRankLabels } from '../utils/constants';
import { cleanDescription, cleanText, formatNumber } from '../utils/text';

const RESTASAURUS_URL = 'https://restasaurus.onrender.com/api/v1';

// A API deixa 20 requisições por hora por IP e responde 429 depois disso
export const RATE_LIMITED = 'RATE_LIMITED';

// ---------- Resposta crua da API ----------

const apiDinosaurSchema = z.object({
    name: z.string(),
    temporalRange: z.string(),
    diet: z.string(),
    locomotionType: z.string(),
    description: z.string(),
    classificationInfo: z.object({
        kingdom: z.string(),
        phylum: z.string(),
        clade: z.array(z.string()),
        // Cada nível vem numa lista própria e com o nome do campo trocado ("classType", "familyType"...)
        classInfo: z.array(z.object({ classType: z.string(), value: z.string() })),
        familyInfo: z.array(z.object({ familyType: z.string(), value: z.string() })),
        tribeInfo: z.array(z.object({ tribeType: z.string(), value: z.string() })),
        genusInfo: z.array(z.object({ genusType: z.string(), value: z.string() })),
        speciesInfo: z.array(z.object({ speciesType: z.string(), value: z.string() })),
    }),
    image: z.object({
        title: z.string(),
        author: z.string(),
        authorURL: z.string(),
        imageURL: z.string(),
        license: z.string(),
        licenseURL: z.string(),
    }),
    source: z.object({
        wikipediaURL: z.string(),
        license: z.string(),
        licenseURL: z.string(),
        citation: z.string(),
    }),
});

const apiSearchSchema = z.object({
    count: z.number(),
    data: z.array(apiDinosaurSchema),
});

type ApiDinosaur = z.infer<typeof apiDinosaurSchema>;

// ---------- Formato usado pelas telas ----------

const taxonSchema = z.object({ rank: z.string(), value: z.string() });

// Também valida o que volta do localStorage (hooks/useDinosaurs.ts)
export const dinosaurSchema = z.object({
    number: z.string(),
    name: z.string(),
    temporalRange: z.string(),
    diet: z.string(),
    locomotion: z.string(),
    description: z.string(),
    clades: z.array(z.string()),
    taxonomy: z.array(taxonSchema),
    image: z.object({
        url: z.string(),
        title: z.string(),
        author: z.string(),
        authorUrl: z.string(),
        license: z.string(),
        licenseUrl: z.string(),
    }),
    source: z.object({
        wikipediaUrl: z.string(),
        license: z.string(),
        licenseUrl: z.string(),
        citation: z.string(),
    }),
});

export type Dinosaur = z.infer<typeof dinosaurSchema>;
export type Taxon = z.infer<typeof taxonSchema>;

const rankOrder: readonly string[] = Object.keys(taxonRankLabels);
const rankPosition = (rank: string) => {
    const position = rankOrder.indexOf(rank);
    return position === -1 ? rankOrder.length : position;
};

// Junta as listas soltas da API (classInfo, familyInfo...) numa só, do Reino à Espécie.
// A família pode vir como "Family, Superfamily": ordena pelo nível, não pela ordem da API
export function buildTaxonomy(info: ApiDinosaur['classificationInfo']): Taxon[] {
    const ranks: Taxon[] = [
        { rank: 'Kingdom', value: info.kingdom },
        { rank: 'Phylum', value: info.phylum },
        ...info.classInfo.map((item) => ({ rank: item.classType, value: item.value })),
        ...info.familyInfo.map((item) => ({ rank: item.familyType, value: item.value })),
        ...info.tribeInfo.map((item) => ({ rank: item.tribeType, value: item.value })),
        ...info.genusInfo.map((item) => ({ rank: item.genusType, value: item.value })),
        ...info.speciesInfo.map((item) => ({ rank: item.speciesType, value: item.value })),
    ];
    return ranks
        .filter((taxon) => taxon.value.trim() !== '')
        .map((taxon) => ({ ...taxon, value: cleanText(taxon.value) }))
        .toSorted((a, b) => rankPosition(a.rank) - rankPosition(b.rank));
}

// Esta rota da API não traz id: o número é a posição em ordem alfabética, como um catálogo
export function toDinosaurs(apiDinosaurs: ApiDinosaur[]): Dinosaur[] {
    return apiDinosaurs
        .toSorted((a, b) => a.name.localeCompare(b.name, 'en'))
        .map((dino, index) => ({
            number: formatNumber(index + 1),
            name: dino.name,
            temporalRange: cleanText(dino.temporalRange),
            diet: dino.diet,
            locomotion: dino.locomotionType,
            description: cleanDescription(dino.description),
            clades: dino.classificationInfo.clade,
            taxonomy: buildTaxonomy(dino.classificationInfo),
            image: {
                url: dino.image.imageURL,
                title: cleanText(dino.image.title),
                author: cleanText(dino.image.author),
                // As URLs também vêm escapadas: "...User:Fulano&amp;action=edit" quebrava o link
                authorUrl: cleanText(dino.image.authorURL),
                license: dino.image.license,
                licenseUrl: cleanText(dino.image.licenseURL),
            },
            source: {
                wikipediaUrl: dino.source.wikipediaURL,
                license: dino.source.license,
                licenseUrl: dino.source.licenseURL,
                citation: cleanText(dino.source.citation),
            },
        }));
}

// Usado SÓ pelo script `bun run sync-data`, nunca pelo site.
// /search sem filtro nenhum devolve TODOS os ~1200 dinossauros numa requisição só
// (o filtro do MongoDB fica vazio). Paginar por /dinosaurs?page=N gastaria 24 das 20
// requisições por hora que a API permite
export async function fetchFromRestasaurus(): Promise<Dinosaur[]> {
    const response = await fetch(`${RESTASAURUS_URL}/search`);
    if (response.status === 429) throw new Error(RATE_LIMITED);
    if (!response.ok) throw new Error(`RESTasaurus respondeu ${response.status}`);

    const parsed = apiSearchSchema.parse(await response.json());
    return toDinosaurs(parsed.data);
}

// ---------- Arquivo estático publicado com o site (public/data/dinosaurs.json) ----------

// O site não chama a RESTasaurus nem a Wikipédia: lê uma cópia gerada pelos scripts.
// A lista e a classificação vieram da RESTasaurus (`import-restasaurus`); texto, imagem e
// citação são atualizados toda semana direto da Wikipédia (`sync-data`, no GitHub Actions)
export const snapshotSchema = z.object({
    generatedAt: z.string(), // quando o script rodou (ISO)
    data: z.array(dinosaurSchema),
});

export type DinosaurSnapshot = z.infer<typeof snapshotSchema>;

export async function fetchDinosaurSnapshot(url: string): Promise<DinosaurSnapshot> {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`Arquivo de dados respondeu ${response.status}`);
    return snapshotSchema.parse(await response.json());
}

// Aceita o nome (sem diferenciar maiúsculas) ou o número do catálogo ("12" ou "0012")
export function findDinosaur(dinosaurs: Dinosaur[], nameOrNumber: string): Dinosaur | undefined {
    const wanted = nameOrNumber.trim().toLowerCase();
    if (/^\d+$/.test(wanted)) return dinosaurs[Number(wanted) - 1];
    return dinosaurs.find((dino) => dino.name.toLowerCase() === wanted);
}

// Caminho do detalhe. encodeURIComponent: há nomes com espaço e até "?" ("Coelophysis? kayentakatae")
export function dinosaurPath(dino: Pick<Dinosaur, 'name'>): string {
    return `/dino/${encodeURIComponent(dino.name.toLowerCase())}`;
}
