import { isDiet, isLocomotion, type Diet, type Locomotion } from './constants';

export const itemsPerPageOptions = [10, 20, 50, 100] as const;
// "Mostrar: Todos". Fica como 0 para não depender do total, que vem da API
export const SHOW_ALL = 0;
const defaultItemsPerPage = 20;

export interface ListFilters {
    search: string;
    diet: Diet | ''; // '' = todas as dietas
    locomotion: Locomotion | ''; // '' = todas as locomoções
    page: number;
    perPage: number; // SHOW_ALL = todos numa página só
}

// Filtros da lista na URL: ?q=rex&dieta=carnivore&loco=biped&pag=2&por=50
// Valor ausente ou inválido cai no padrão, para um link editado à mão não quebrar a tela
export function readListFilters(params: URLSearchParams): ListFilters {
    const diet = params.get('dieta') ?? '';
    const locomotion = params.get('loco') ?? '';
    const page = Number(params.get('pag'));
    const perPageParam = params.get('por');
    const perPage = Number(perPageParam);

    return {
        search: params.get('q') ?? '',
        diet: isDiet(diet) ? diet : '',
        locomotion: isLocomotion(locomotion) ? locomotion : '',
        page: Number.isInteger(page) && page >= 1 ? page : 1,
        perPage: perPageParam === 'todos'
            ? SHOW_ALL
            : itemsPerPageOptions.some((option) => option === perPage) ? perPage : defaultItemsPerPage,
    };
}

// Grava só o que difere do padrão, para a lista sem filtro continuar com a URL limpa
export function writeListFilters(filters: ListFilters): URLSearchParams {
    const params = new URLSearchParams();
    if (filters.search) params.set('q', filters.search);
    if (filters.diet) params.set('dieta', filters.diet);
    if (filters.locomotion) params.set('loco', filters.locomotion);
    if (filters.page > 1) params.set('pag', String(filters.page));
    if (filters.perPage === SHOW_ALL) params.set('por', 'todos');
    else if (filters.perPage !== defaultItemsPerPage) params.set('por', String(filters.perPage));
    return params;
}
