interface FilterOption<T extends string> {
    value: T;
    label: string;
    className?: string; // cor própria da opção (as dietas); sem ela, pílula branca
}

interface FilterChipsProps<T extends string> {
    label: string;
    allLabel: string;
    options: FilterOption<T>[];
    selected: T | '';
    onSelect: (value: T | '') => void;
}

// Faixa de pílulas da lista (dieta, locomoção). No celular rola de lado em vez de quebrar linha
export function FilterChips<T extends string>({ label, allLabel, options, selected, onSelect }: FilterChipsProps<T>) {
    const chipBase = 'px-4 py-2 rounded-full font-bold uppercase tracking-wide text-sm whitespace-nowrap transition-all active:scale-95 snap-center border-2';

    return (
        <div role="group" aria-label={label} className="flex items-center gap-2 overflow-x-auto w-full pb-2 no-scrollbar px-2 snap-x">
            <span className="text-white font-retro uppercase tracking-widest text-sm shrink-0 mr-1">{label}:</span>
            <button
                onClick={() => onSelect('')}
                aria-pressed={selected === ''}
                className={`${chipBase} ${
                    selected === ''
                        ? 'bg-slate-900 text-white shadow-[0_4px_0_0_rgba(0,0,0,0.3)] border-slate-900'
                        : 'bg-white text-slate-700 border-slate-300 hover:border-slate-500'
                }`}
            >
                {allLabel}
            </button>
            {options.map((option) => {
                const isSelected = selected === option.value;
                return (
                    <button
                        key={option.value}
                        onClick={() => onSelect(option.value)}
                        aria-pressed={isSelected}
                        className={`${chipBase} border-slate-900 ${option.className ?? 'bg-white text-slate-900'} ${
                            isSelected
                                ? 'scale-105 shadow-[0_4px_0_0_rgba(0,0,0,0.5)] ring-2 ring-white ring-offset-2 ring-offset-emerald-700'
                                : 'opacity-90 hover:opacity-100 hover:shadow-[0_2px_0_0_rgba(0,0,0,0.5)]'
                        }`}
                    >
                        {option.label}
                    </button>
                );
            })}
        </div>
    );
}
