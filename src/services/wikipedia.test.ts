import { describe, expect, test } from 'bun:test';
import type { Dinosaur } from './dinosaurs';
import {
    buildCitation,
    chunk,
    imageTitleFromFile,
    parseArtist,
    parseLicense,
    refreshDinosaur,
    titleFromWikipediaUrl,
    toWikiImage,
    type WikiPage,
} from './wikipedia';

const accessedAt = new Date('2026-11-30T12:00:00Z');

const dino: Dinosaur = {
    number: '#1083',
    name: 'Tyrannosaurus',
    temporalRange: 'Late Cretaceous, 68-66 Ma',
    diet: 'carnivore',
    locomotion: 'biped',
    description: 'Texto antigo.',
    clades: ['Dinosauria'],
    taxonomy: [{ rank: 'Genus', value: 'Tyrannosaurus' }],
    image: { url: 'https://upload.wikimedia.org/wikipedia/commons/a/aa/Old.jpg', title: 'Old', author: 'A', authorUrl: '', license: 'Public domain', licenseUrl: '' },
    source: {
        wikipediaUrl: 'https://en.wikipedia.org/wiki/Tyrannosaurus',
        license: 'Creative Commons Attribution-Share Alike 4.0',
        licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/deed.en',
        citation: 'citação antiga',
    },
};

const page: WikiPage = {
    title: 'Tyrannosaurus',
    url: 'https://en.wikipedia.org/wiki/Tyrannosaurus',
    extract: 'Tyrannosaurus (/tɪˌrænəˈsɔːrəs/) is a genus.[1]',
    lastRevision: '2026-11-29T10:00:00Z',
    imageFile: 'New.jpg',
};

describe('titleFromWikipediaUrl', () => {
    test('decodifica e troca _ por espaço', () => {
        expect(titleFromWikipediaUrl('https://en.wikipedia.org/wiki/Mei_long')).toBe('Mei long');
        expect(titleFromWikipediaUrl('https://en.wikipedia.org/wiki/Coelophysis%3F_kayentakatae')).toBe('Coelophysis? kayentakatae');
    });
});

describe('chunk', () => {
    test('divide em lotes do tamanho pedido, o último menor', () => {
        expect(chunk([1, 2, 3, 4, 5], 2)).toEqual([[1, 2], [3, 4], [5]]);
        expect(chunk([], 20)).toEqual([]);
    });
});

describe('buildCitation', () => {
    test('segue o formato da RESTasaurus', () => {
        expect(buildCitation('Zuul', '2023-11-28T15:28:47Z', new Date('2024-01-30T14:27:20Z'))).toBe(
            'Wikipedia contributors. "Zuul." Wikipedia, The Free Encyclopedia. Wikimedia Foundation, 28 Nov 2023. Web. 30 Jan 2024.',
        );
    });
});

describe('parseArtist', () => {
    test('separa nome e link, completando o https', () => {
        expect(parseArtist('<a href="//commons.wikimedia.org/wiki/User:FunkMonk" title="User:FunkMonk">FunkMonk</a>')).toEqual({
            author: 'FunkMonk',
            authorUrl: 'https://commons.wikimedia.org/wiki/User:FunkMonk',
        });
    });

    test('link relativo do Commons e texto com entidades', () => {
        expect(parseArtist('<a href="/wiki/User:Jo">Jo &amp; Ana</a>, <span>Museu</span>')).toEqual({
            author: 'Jo & Ana , Museu',
            authorUrl: 'https://commons.wikimedia.org/wiki/User:Jo',
        });
    });

    test('autor sem link', () => {
        expect(parseArtist('Ghedoghedo')).toEqual({ author: 'Ghedoghedo', authorUrl: '' });
    });
});

describe('parseLicense', () => {
    test('licença CC usa o nome completo e o link', () => {
        expect(parseLicense({
            LicenseShortName: { value: 'CC BY-SA 4.0' },
            UsageTerms: { value: 'Creative Commons Attribution-Share Alike 4.0' },
            LicenseUrl: { value: 'https://creativecommons.org/licenses/by-sa/4.0' },
        })).toEqual({ license: 'Creative Commons Attribution-Share Alike 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0' });
    });

    test('domínio público aponta para a página do domínio público', () => {
        expect(parseLicense({ LicenseShortName: { value: 'Public domain' } })).toEqual({
            license: 'Public domain',
            licenseUrl: 'https://creativecommons.org/public-domain/',
        });
    });
});

describe('imageTitleFromFile', () => {
    test('tira o prefixo e a extensão', () => {
        expect(imageTitleFromFile('File:Achelousaurus holotype (1).jpg')).toBe('Achelousaurus holotype (1)');
    });
});

describe('toWikiImage', () => {
    test('monta a imagem com URL, autor e licença', () => {
        expect(toWikiImage({
            title: 'File:New.jpg',
            imageinfo: [{
                url: 'https://upload.wikimedia.org/wikipedia/commons/b/bb/New.jpg?utm_source=en.wikipedia.org&utm_campaign=imageinfo',
                extmetadata: { Artist: { value: 'Fulano' }, LicenseShortName: { value: 'Public domain' } },
            }],
        })).toEqual({
            url: 'https://upload.wikimedia.org/wikipedia/commons/b/bb/New.jpg',
            title: 'New',
            author: 'Fulano',
            authorUrl: '',
            license: 'Public domain',
            licenseUrl: 'https://creativecommons.org/public-domain/',
        });
    });

    test('arquivo sem imageinfo devolve null', () => {
        expect(toWikiImage({ title: 'File:Sumiu.jpg' })).toBeNull();
    });
});

describe('refreshDinosaur', () => {
    const newImage = { ...dino.image, url: 'https://upload.wikimedia.org/wikipedia/commons/b/bb/New.jpg', title: 'New' };

    test('troca texto (já limpo), imagem e citação; mantém classificação e catálogo', () => {
        const result = refreshDinosaur(dino, page, newImage, accessedAt);
        expect(result.description).toBe('Tyrannosaurus is a genus.');
        expect(result.image).toEqual(newImage);
        expect(result.source.citation).toContain('29 Nov 2026. Web. 30 Nov 2026.');
        expect(result.number).toBe(dino.number);
        expect(result.taxonomy).toEqual(dino.taxonomy);
        expect(result.diet).toBe('carnivore');
    });

    test('sem imagem nova mantém a antiga', () => {
        expect(refreshDinosaur(dino, page, null, accessedAt).image).toEqual(dino.image);
    });

    test('artigo sem edição nova não muda, nem a data de acesso da citação', () => {
        const once = refreshDinosaur(dino, page, newImage, accessedAt);
        const nextWeek = refreshDinosaur(once, page, newImage, new Date('2026-12-07T12:00:00Z'));
        expect(nextWeek).toBe(once);
    });

    test('edição nova no artigo troca a citação, mesmo com o texto da introdução igual', () => {
        const once = refreshDinosaur(dino, page, newImage, accessedAt);
        const edited = refreshDinosaur(once, { ...page, lastRevision: '2026-12-05T10:00:00Z' }, newImage, new Date('2026-12-07T12:00:00Z'));
        expect(edited.source.citation).toContain('5 Dec 2026. Web. 7 Dec 2026.');
    });

    test('sem página ou com texto vazio, fica tudo como estava', () => {
        expect(refreshDinosaur(dino, undefined, newImage, accessedAt)).toBe(dino);
        expect(refreshDinosaur(dino, { ...page, extract: '  ' }, newImage, accessedAt)).toBe(dino);
    });
});
