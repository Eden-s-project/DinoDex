import { describe, expect, test } from 'bun:test';
import { commonsFilePage, wikimediaImageSources } from './wikimedia';

const original = 'https://upload.wikimedia.org/wikipedia/commons/3/30/Achelousaurus_holotype_%281%29.jpg';

describe('wikimediaImageSources', () => {
    test('miniatura direta primeiro, depois Special:FilePath, depois o original', () => {
        expect(wikimediaImageSources(original, 330)).toEqual([
            'https://upload.wikimedia.org/wikipedia/commons/thumb/3/30/Achelousaurus_holotype_%281%29.jpg/330px-Achelousaurus_holotype_%281%29.jpg',
            'https://commons.wikimedia.org/wiki/Special:FilePath/Achelousaurus_holotype_%281%29.jpg?width=330',
            original,
        ]);
    });

    test('ignora a query de rastreamento que a Wikimedia anexa', () => {
        expect(wikimediaImageSources(`${original}?utm_source=en.wikipedia.org&utm_campaign=imageinfo`, 330)[0]).toBe(
            'https://upload.wikimedia.org/wikipedia/commons/thumb/3/30/Achelousaurus_holotype_%281%29.jpg/330px-Achelousaurus_holotype_%281%29.jpg',
        );
    });

    test('tif vira jpg da primeira página', () => {
        expect(wikimediaImageSources('https://upload.wikimedia.org/wikipedia/commons/8/8d/Anodontosaurus.tif', 960)[0]).toBe(
            'https://upload.wikimedia.org/wikipedia/commons/thumb/8/8d/Anodontosaurus.tif/lossy-page1-960px-Anodontosaurus.tif.jpg',
        );
    });

    test('svg e stl viram png', () => {
        expect(wikimediaImageSources('https://upload.wikimedia.org/wikipedia/commons/2/25/Adratiklit_Skeletal.svg', 330)[0]).toBe(
            'https://upload.wikimedia.org/wikipedia/commons/thumb/2/25/Adratiklit_Skeletal.svg/330px-Adratiklit_Skeletal.svg.png',
        );
        expect(wikimediaImageSources('https://upload.wikimedia.org/wikipedia/commons/6/6c/Modelo.STL', 330)[0]).toBe(
            'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6c/Modelo.STL/330px-Modelo.STL.png',
        );
    });

    test('arquivo hospedado na própria Wikipédia em inglês usa o site dela', () => {
        expect(wikimediaImageSources('https://upload.wikimedia.org/wikipedia/en/a/ab/Dino.jpg', 330)).toEqual([
            'https://upload.wikimedia.org/wikipedia/en/thumb/a/ab/Dino.jpg/330px-Dino.jpg',
            'https://en.wikipedia.org/wiki/Special:FilePath/Dino.jpg?width=330',
            'https://upload.wikimedia.org/wikipedia/en/a/ab/Dino.jpg',
        ]);
        expect(commonsFilePage('https://upload.wikimedia.org/wikipedia/en/a/ab/Dino.jpg')).toBe('https://en.wikipedia.org/wiki/File:Dino.jpg');
    });

    test('URL fora do Commons vira uma lista só com ela', () => {
        expect(wikimediaImageSources('https://example.com/dino.png', 330)).toEqual(['https://example.com/dino.png']);
    });
});

describe('commonsFilePage', () => {
    test('aponta para a página do arquivo, com autor e licença', () => {
        expect(commonsFilePage(original)).toBe('https://commons.wikimedia.org/wiki/File:Achelousaurus_holotype_%281%29.jpg');
    });
});
