// Larguras padrão de miniatura da Wikimedia (pedir outra largura gera a imagem do zero e é mais lento)
export const CARD_IMAGE_WIDTH = 330;
export const DETAIL_IMAGE_WIDTH = 960;

const UPLOAD_PREFIX = 'https://upload.wikimedia.org/wikipedia/';

// Onde o arquivo mora: quase tudo no Commons, mas a Wikipédia em inglês também
// hospeda alguns arquivos dela mesma (/wikipedia/en/...)
const projectSites = {
    commons: 'https://commons.wikimedia.org',
    en: 'https://en.wikipedia.org',
} as const;

interface WikimediaFile {
    project: keyof typeof projectSites;
    hashPath: string; // "3/30"
    fileName: string; // já codificado: "Achelousaurus_holotype_%281%29.jpg"
}

// ".../wikipedia/commons/3/30/Arquivo.jpg" -> { project: "commons", hashPath: "3/30", fileName: "Arquivo.jpg" }
function parseCommonsUrl(imageUrl: string): WikimediaFile | null {
    if (!imageUrl.startsWith(UPLOAD_PREFIX)) return null;
    // Ignora query string (a Wikimedia passou a anexar "?utm_source=...")
    const path = imageUrl.slice(UPLOAD_PREFIX.length).split('?')[0];
    const match = path.match(/^(commons|en)\/([0-9a-f]\/[0-9a-f]{2})\/([^/]+)$/);
    if (!match) return null;
    const project = match[1] === 'en' ? 'en' : 'commons';
    return { project, hashPath: match[2], fileName: match[3] };
}

// Nome da miniatura por formato: o Commons converte o que o navegador não mostra
// (tif -> jpg da 1ª página, svg e stl -> png)
function thumbName(fileName: string, width: number): string {
    const extension = fileName.split('.').pop()?.toLowerCase() ?? '';
    if (extension === 'tif' || extension === 'tiff') return `lossy-page1-${width}px-${fileName}.jpg`;
    if (extension === 'svg' || extension === 'stl') return `${width}px-${fileName}.png`;
    return `${width}px-${fileName}`;
}

// Endereços para tentar em ordem até um carregar (DinoImage passa ao próximo no onError):
// 1. miniatura direta: leve e guardada em cache pelo navegador;
// 2. Special:FilePath?width: acerta o nome sozinho, mas o redirecionamento dele vem com
//    max-age=0 e custa 2 saltos a cada visita (deixava as imagens 5 a 40 s em branco);
// 3. o arquivo original, de vários MB (e que não abre se for .tif ou .stl)
export function wikimediaImageSources(imageUrl: string, width: number): string[] {
    const file = parseCommonsUrl(imageUrl);
    if (!file) return [imageUrl];
    return [
        `${UPLOAD_PREFIX}${file.project}/thumb/${file.hashPath}/${file.fileName}/${thumbName(file.fileName, width)}`,
        `${projectSites[file.project]}/wiki/Special:FilePath/${file.fileName}?width=${width}`,
        imageUrl,
    ];
}

// Página do arquivo (no Commons ou na Wikipédia), com autor e licença: é o link de
// "fonte" do crédito da imagem
export function commonsFilePage(imageUrl: string): string {
    const file = parseCommonsUrl(imageUrl);
    return file ? `${projectSites[file.project]}/wiki/File:${file.fileName}` : imageUrl;
}
