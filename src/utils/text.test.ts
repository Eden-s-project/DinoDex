import { describe, expect, test } from 'bun:test';
import { cleanDescription, cleanText, formatNumber, hyphenateName, SOFT_HYPHEN, ZERO_WIDTH_SPACE } from './text';

describe('cleanText', () => {
    test('troca entidades HTML e tira espaço invisível', () => {
        expect(cleanText(`Poropat, Bell, &amp; Kear${ZERO_WIDTH_SPACE} `)).toBe('Poropat, Bell, & Kear');
    });

    test('decodifica entidade numérica e troca espaço fixo por espaço comum', () => {
        expect(cleanText('O&#8217;Brien&#160;Lab')).toBe('O’Brien Lab');
    });

    test('entidade desconhecida fica como está', () => {
        expect(cleanText('a &nbsp; b')).toBe('a &nbsp; b');
    });
});

describe('cleanDescription', () => {
    test('remove o parêntese que sobra da pronúncia', () => {
        expect(cleanDescription('Achelousaurus ( ) is a genus')).toBe('Achelousaurus is a genus');
        expect(cleanDescription('Beg ( ; ) is a genus')).toBe('Beg is a genus');
    });

    test('tira a pronúncia e mantém o significado do nome', () => {
        expect(cleanDescription('Andesaurus (/ˌændəˈsɔːrəs/ AN-də-SOR-əs; "Andes lizard") is'))
            .toBe('Andesaurus ("Andes lizard") is');
        expect(cleanDescription('Anabisetia (/ˌɑːnəbiːˈsɛtiə/ AH-nə-bee-SET-ee-ə) is')).toBe('Anabisetia is');
    });

    test('tira notas de rodapé, inclusive dentro da pronúncia', () => {
        expect(cleanDescription('Alamosaurus (/ˌæləmoʊˈsɔːrəs/;[3] meaning "lizard") lived.[1][a][nb 1]'))
            .toBe('Alamosaurus (meaning "lizard") lived.');
    });

    test('tira a pronúncia "respelling" do resumo atual da Wikipédia', () => {
        expect(cleanDescription('Allosaurus ( AL-o-SAWR-us) is a genus')).toBe('Allosaurus is a genus');
        expect(cleanDescription('Achillobator ( ə-KIL-ə-BAY-tor; meaning "Achilles hero") is'))
            .toBe('Achillobator (meaning "Achilles hero") is');
        expect(cleanDescription("Amazonsaurus ( AM-ə-zən-SOR-əs, 'Amazon lizard') is"))
            .toBe("Amazonsaurus ('Amazon lizard') is");
        expect(cleanDescription("Animantarx ( ann-i-MAN-tarks; meaning 'living citadel') is"))
            .toBe("Animantarx (meaning 'living citadel') is");
    });

    test('arruma parêntese que começa com separador ou espaço, sem apagar conteúdo', () => {
        expect(cleanDescription("Archaeopteryx ( ; lit. 'ancient wing') is")).toBe("Archaeopteryx (lit. 'ancient wing') is");
        expect(cleanDescription('lived ( Barremian to Aptian stage, 124 Ma) in')).toBe('lived (Barremian to Aptian stage, 124 Ma) in');
        expect(cleanDescription('from the Hell Creek Formation (USA-Canada border) area')).toBe('from the Hell Creek Formation (USA-Canada border) area');
    });

    test('junta parágrafos e espaços repetidos', () => {
        expect(cleanDescription('Primeiro.\nSegundo.  Terceiro.\n')).toBe('Primeiro. Segundo. Terceiro.');
    });

    test('não mexe em parêntese com conteúdo', () => {
        expect(cleanDescription('lived (about 77 Ma) in')).toBe('lived (about 77 Ma) in');
    });
});

describe('hyphenateName', () => {
    test('marca o ponto de quebra antes do sufixo', () => {
        expect(hyphenateName('Carcharodontosaurus')).toBe(`Carcharodonto${SOFT_HYPHEN}saurus`);
        expect(hyphenateName('Velociraptor')).toBe(`Veloci${SOFT_HYPHEN}raptor`);
    });

    test('trata cada palavra de nome composto', () => {
        expect(hyphenateName('Qianlong shouhu')).toBe('Qianlong shouhu');
        expect(hyphenateName('Balaur bondoc')).toBe('Balaur bondoc');
    });

    test('não quebra quando sobra pouco antes do sufixo', () => {
        expect(hyphenateName('Titan')).toBe('Titan');
        expect(hyphenateName('Zuul')).toBe('Zuul');
    });
});

describe('formatNumber', () => {
    test('completa com zeros até 4 dígitos', () => {
        expect(formatNumber(7)).toBe('#0007');
        expect(formatNumber(1186)).toBe('#1186');
    });
});
