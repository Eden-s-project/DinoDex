import { dietStyles, isDiet, isLocomotion, locomotionLabels } from '../utils/constants';

interface DinoBadgesProps {
    diet: string;
    locomotion: string;
    size?: 'sm' | 'lg';
}

const sizeClasses = {
    // Pílula compacta no celular: em 360px o miolo do card tem ~112px
    sm: 'px-2 sm:px-3 py-1 text-xs tracking-normal sm:tracking-wide',
    lg: 'px-6 py-2 text-sm tracking-widest shadow-[2px_2px_0_0_rgba(0,0,0,1)]',
};

// Dieta colorida (o "tipo" do dinossauro) + locomoção neutra. Valor vazio na API
// (9 sem dieta, 63 sem locomoção) não vira pílula
interface Badge {
    key: string;
    label: string;
    className: string;
}

export function DinoBadges({ diet, locomotion, size = 'sm' }: DinoBadgesProps) {
    const badges: Badge[] = [
        ...(isDiet(diet) ? [{ key: 'diet', ...dietStyles[diet] }] : []),
        ...(isLocomotion(locomotion) ? [{ key: 'locomotion', label: locomotionLabels[locomotion], className: 'bg-slate-200 text-slate-900' }] : []),
    ];

    if (badges.length === 0) return null;

    return (
        <div className={`flex flex-wrap justify-center ${size === 'lg' ? 'gap-3' : 'gap-1 sm:gap-2'}`}>
            {badges.map((badge) => (
                <span
                    key={badge.key}
                    className={`${badge.className} ${sizeClasses[size]} rounded-full font-bold uppercase border-2 border-slate-900`}
                >
                    {badge.label}
                </span>
            ))}
        </div>
    );
}
