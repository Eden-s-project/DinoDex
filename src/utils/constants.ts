// Cores das dietas, no papel dos "tipos" da Pokédex. Mesma paleta e mesmo contraste
// (WCAG AA, 4.5:1) das tipagens grass, fighting, fire e water de lá
export const dietStyles = {
    herbivore: { label: 'Herbívoro', className: 'bg-[#7AC74C] text-gray-900' },
    carnivore: { label: 'Carnívoro', className: 'bg-[#C22E28] text-white' },
    omnivore: { label: 'Onívoro', className: 'bg-[#EE8130] text-gray-900' },
    piscivore: { label: 'Piscívoro', className: 'bg-[#6390F0] text-gray-900' },
} as const;

export type Diet = keyof typeof dietStyles;

export const locomotionLabels = {
    biped: 'Bípede',
    quadruped: 'Quadrúpede',
    gliding: 'Planador',
    swimming: 'Nadador',
    flying: 'Voador',
} as const;

export type Locomotion = keyof typeof locomotionLabels;

export const isDiet = (value: string): value is Diet => Object.hasOwn(dietStyles, value);
export const isLocomotion = (value: string): value is Locomotion => Object.hasOwn(locomotionLabels, value);

// Níveis da classificação na ordem em que aparecem na tela (do mais amplo ao mais específico)
export const taxonRankLabels = {
    Kingdom: 'Reino',
    Phylum: 'Filo',
    Class: 'Classe',
    Superfamily: 'Superfamília',
    Family: 'Família',
    Subfamily: 'Subfamília',
    Tribe: 'Tribo',
    Genus: 'Gênero',
    Species: 'Espécie',
} as const;
