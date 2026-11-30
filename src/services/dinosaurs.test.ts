import { describe, expect, test } from 'bun:test';
import { ZERO_WIDTH_SPACE } from '../utils/text';
import { buildTaxonomy, dinosaurPath, findDinosaur, snapshotSchema, toDinosaurs } from './dinosaurs';

type ApiDinosaur = Parameters<typeof toDinosaurs>[0][number];

// Formato cru da rota /search, com os campos que o serviço lê
const apiDino = (name: string, patch: Partial<ApiDinosaur> = {}): ApiDinosaur => ({
    name,
    temporalRange: 'Late Cretaceous, 77-74.8 Ma',
    diet: 'herbivore',
    locomotionType: 'quadruped',
    description: `${name} ( ) is a genus of dinosaur.`,
    classificationInfo: {
        kingdom: 'Animalia',
        phylum: 'Chordata',
        clade: ['Dinosauria', 'Ornithischia'],
        classInfo: [{ classType: 'Class', value: 'Reptilia' }],
        familyInfo: [],
        tribeInfo: [],
        genusInfo: [{ genusType: 'Genus', value: name }],
        speciesInfo: [],
    },
    image: {
        title: 'Skull',
        author: `Kear &amp; Salisbury${ZERO_WIDTH_SPACE}`,
        authorURL: '',
        imageURL: 'https://upload.wikimedia.org/wikipedia/commons/3/30/Skull.jpg',
        license: 'Public domain',
        licenseURL: '',
    },
    source: {
        wikipediaURL: `https://en.wikipedia.org/wiki/${name}`,
        license: 'Creative Commons Attribution-Share Alike 4.0',
        licenseURL: 'https://creativecommons.org/licenses/by-sa/4.0/deed.en',
        citation: `Wikipedia contributors. "${name}."`,
    },
    ...patch,
});

describe('toDinosaurs', () => {
    test('ordena por nome e numera a partir de #0001', () => {
        const list = toDinosaurs([apiDino('Zuul'), apiDino('Aardonyx'), apiDino('Mei long')]);
        expect(list.map((dino) => `${dino.number} ${dino.name}`)).toEqual([
            '#0001 Aardonyx',
            '#0002 Mei long',
            '#0003 Zuul',
        ]);
    });

    test('limpa parêntese vazio da descrição e entidades HTML do autor', () => {
        const [dino] = toDinosaurs([apiDino('Achelousaurus')]);
        expect(dino.description).toBe('Achelousaurus is a genus of dinosaur.');
        expect(dino.image.author).toBe('Kear & Salisbury');
    });

    test('desfaz &amp; na URL do autor', () => {
        const [dino] = toDinosaurs([apiDino('Zuul', {
            image: { ...apiDino('Zuul').image, authorURL: 'https://commons.wikimedia.org/w/index.php?title=User:Fulano&amp;action=edit' },
        })]);
        expect(dino.image.authorUrl).toBe('https://commons.wikimedia.org/w/index.php?title=User:Fulano&action=edit');
    });

    test('renomeia locomotionType e mantém dieta vazia como vazia', () => {
        const [dino] = toDinosaurs([apiDino('Halszkaraptor', { diet: '', locomotionType: 'swimming' })]);
        expect(dino.diet).toBe('');
        expect(dino.locomotion).toBe('swimming');
    });
});

describe('buildTaxonomy', () => {
    test('vai do Reino à Espécie e põe Superfamília antes de Família, mesmo fora de ordem na API', () => {
        const info = {
            ...apiDino('Albertosaurus').classificationInfo,
            familyInfo: [
                { familyType: 'Family', value: 'Tyrannosauridae' },
                { familyType: 'Subfamily', value: 'Albertosaurinae' },
                { familyType: 'Superfamily', value: 'Tyrannosauroidea' },
            ],
            speciesInfo: [{ speciesType: 'Species', value: 'A. sarcophagus' }],
        };
        expect(buildTaxonomy(info).map((taxon) => taxon.rank)).toEqual([
            'Kingdom', 'Phylum', 'Class', 'Superfamily', 'Family', 'Subfamily', 'Genus', 'Species',
        ]);
    });

    test('descarta nível com valor vazio', () => {
        const info = { ...apiDino('Zuul').classificationInfo, phylum: '' };
        expect(buildTaxonomy(info).some((taxon) => taxon.rank === 'Phylum')).toBe(false);
    });
});

describe('findDinosaur', () => {
    const list = toDinosaurs([apiDino('Zuul'), apiDino('Aardonyx'), apiDino('Coelophysis? kayentakatae')]);

    test('acha pelo nome sem diferenciar maiúsculas', () => {
        expect(findDinosaur(list, 'ZUUL')?.name).toBe('Zuul');
        expect(findDinosaur(list, 'coelophysis? kayentakatae')?.number).toBe('#0002');
    });

    test('acha pelo número, com ou sem zeros à esquerda', () => {
        expect(findDinosaur(list, '1')?.name).toBe('Aardonyx');
        expect(findDinosaur(list, '0003')?.name).toBe('Zuul');
    });

    test('nome ou número inexistente devolve undefined', () => {
        expect(findDinosaur(list, 'pikachu')).toBeUndefined();
        expect(findDinosaur(list, '99')).toBeUndefined();
        expect(findDinosaur(list, '0')).toBeUndefined();
    });
});

describe('public/data/dinosaurs.json', () => {
    // Se o formato de Dinosaur mudar e ninguém rodar `bun run sync-data`, o site quebraria
    // em produção: este teste acusa antes
    test('o arquivo publicado bate com o schema e está em ordem', async () => {
        const raw: unknown = await Bun.file(new URL('../../public/data/dinosaurs.json', import.meta.url)).json();
        const { data } = snapshotSchema.parse(raw);
        expect(data.length).toBeGreaterThan(1000);
        expect(data[0].number).toBe('#0001');
        expect(data.every((dino, index) => index === 0 || data[index - 1].name.localeCompare(dino.name, 'en') <= 0)).toBe(true);
    });
});

describe('dinosaurPath', () => {
    test('codifica espaço e "?" para o nome não virar query string', () => {
        expect(dinosaurPath({ name: 'Coelophysis? kayentakatae' })).toBe('/dino/coelophysis%3F%20kayentakatae');
    });
});
