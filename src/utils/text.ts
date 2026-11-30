// Escrito pelo código do caractere: colado direto no arquivo ele fica invisível
export const ZERO_WIDTH_SPACE = String.fromCharCode(0x200b);
const NO_BREAK_SPACE = String.fromCharCode(0xa0);

const htmlEntities: Record<string, string> = {
    '&amp;': '&',
    '&quot;': '"',
    '&#39;': "'",
    '&lt;': '<',
    '&gt;': '>',
};

// Os créditos das imagens vêm da Wikimedia com entidades HTML ("Kear &amp; Salisbury")
// e espaços invisíveis (U+200B) colados nos nomes
export function cleanText(text: string): string {
    return text
        .replace(/&(amp|quot|#39|lt|gt);/g, (entity) => htmlEntities[entity] ?? entity)
        // Numéricas, comuns nos créditos da Wikimedia: "&#160;" (espaço fixo), "&#8217;" (’)
        .replace(/&#(\d{1,6});/g, (entity, code: string) => {
            const codePoint = Number(code);
            return codePoint <= 0x10ffff ? String.fromCodePoint(codePoint) : entity;
        })
        .replaceAll(NO_BREAK_SPACE, ' ')
        .replaceAll(ZERO_WIDTH_SPACE, '')
        .trim();
}

// Sobras do primeiro parágrafo da Wikipédia que não fazem sentido fora dela:
// - notas de rodapé: "[3]", "[a]", "[nb 1]" (377 descrições);
// - pronúncia em IPA, às vezes junto do significado do nome (109 descrições):
//   "(/ˌændəˈsɔːrəs/ AN-də-SOR-əs; "Andes lizard")" -> "("Andes lizard")";
// - pronúncia "respelling" (o resumo atual da Wikipédia já vem sem o IPA, 81 descrições):
//   "( AL-o-SAWR-us)" some; "( AN-də-SOR-əs; "Andes lizard")" -> "("Andes lizard")".
//   Só sai a 1ª palavra do parêntese que tem hífen E sílaba em maiúsculas: "( Barremian…)" fica;
// - parêntese que já vem vazio ou começando com separador: "( )", "( ; lit. 'x')";
// - quebras de linha entre parágrafos: a tela mostra um parágrafo só, e sem normalizar
//   uma quebra a mais contava como "texto mudou" na atualização
const RESPELLING = String.raw`(?=[^\s;,)]*-)[^\s;,)]*[A-Z]{2,}[^\s;,)]*`;

export function cleanDescription(text: string): string {
    return cleanText(text)
        .replace(/\[(?:\d+|[a-z]|nb \d+)\]/g, '')
        .replace(/\(\s*\/[^;)]*;\s*/g, '(')
        .replace(/\s*\(\s*\/[^)]*\)/g, '')
        .replace(new RegExp(String.raw`\s*\(\s*${RESPELLING}\s*\)`, 'g'), '')
        .replace(new RegExp(String.raw`\(\s*${RESPELLING}\s*[;,]\s*`, 'g'), '(')
        .replace(/\s*\(\s*[;,]?\s*\)/g, '')
        .replace(/\(\s*[;,]\s*/g, '(')
        .replace(/\(\s+/g, '(')
        .replace(/\s+/g, ' ')
        .trim();
}

// Hífen opcional (&shy;): invisível, só aparece se a palavra precisar quebrar naquele ponto
export const SOFT_HYPHEN = String.fromCharCode(0xad);

// Sufixos gregos/latinos comuns nos nomes. O hyphens:auto do CSS depende do dicionário do
// navegador (o Chromium do teste não tem) e "Carcharodontosaurus" vazava do card no celular
const nameSuffixes = /(saurus|raptor|ceratops|titan|venator|mimus|suchus|pteryx|nykus|dromeus|cephalus|cephale|draco|dracon)$/i;

// "Carcharodontosaurus" -> "Carcharodonto" + SOFT_HYPHEN + "saurus" (quebra como "Carcharodonto-saurus").
// Só para exibir: busca, link e alt usam o nome original
export function hyphenateName(name: string): string {
    return name
        .split(' ')
        .map((word) => {
            const match = word.match(nameSuffixes);
            // Exige 3+ letras antes do sufixo: "Titan" sozinho não vira "-titan"
            return match?.index !== undefined && match.index >= 3
                ? `${word.slice(0, match.index)}${SOFT_HYPHEN}${word.slice(match.index)}`
                : word;
        })
        .join(' ');
}

// Número de catálogo no estilo da Pokédex: 7 -> "#0007"
export function formatNumber(position: number): string {
    return `#${String(position).padStart(4, '0')}`;
}
