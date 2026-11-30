import { describe, expect, test } from 'bun:test';
import { readListFilters, SHOW_ALL, writeListFilters } from './listFilters';

const read = (query: string) => readListFilters(new URLSearchParams(query));

describe('readListFilters', () => {
    test('URL vazia cai nos padrões', () => {
        expect(read('')).toEqual({ search: '', diet: '', locomotion: '', page: 1, perPage: 20 });
    });

    test('lê busca, dieta, locomoção, página e itens por página', () => {
        expect(read('q=rex&dieta=carnivore&loco=biped&pag=3&por=50')).toEqual({
            search: 'rex', diet: 'carnivore', locomotion: 'biped', page: 3, perPage: 50,
        });
    });

    test('valor inválido editado à mão volta ao padrão', () => {
        expect(read('dieta=vegano&loco=voando&pag=-2&por=7')).toEqual({
            search: '', diet: '', locomotion: '', page: 1, perPage: 20,
        });
    });

    test('por=todos mostra tudo', () => {
        expect(read('por=todos').perPage).toBe(SHOW_ALL);
    });
});

describe('writeListFilters', () => {
    test('só grava o que difere do padrão', () => {
        expect(writeListFilters(read('')).toString()).toBe('');
        expect(writeListFilters({ search: 'rex', diet: 'carnivore', locomotion: '', page: 2, perPage: SHOW_ALL }).toString())
            .toBe('q=rex&dieta=carnivore&pag=2&por=todos');
    });

    test('ida e volta pela URL preserva os filtros', () => {
        const filters = read('q=mei&dieta=omnivore&loco=gliding&pag=2&por=100');
        expect(readListFilters(writeListFilters(filters))).toEqual(filters);
    });
});
