import { Link } from 'react-router-dom';
import { dinosaurPath, type Dinosaur } from '../services/dinosaurs';
import { hyphenateName } from '../utils/text';
import { CARD_IMAGE_WIDTH } from '../utils/wikimedia';
import { DinoBadges } from './DinoBadges';
import { DinoImage } from './DinoImage';

interface DinoCardProps {
    dinosaur: Dinosaur;
}

export function DinoCard({ dinosaur }: DinoCardProps) {
    return (
        <Link
            to={dinosaurPath(dinosaur)}
            className="group flex flex-col items-center bg-white border-4 border-slate-900 rounded-xl p-3 sm:p-4 shadow-[4px_4px_0_0_rgba(15,23,42,1)] hover:translate-y-[2px] hover:translate-x-[2px] hover:shadow-[2px_2px_0_0_rgba(15,23,42,1)] transition-all duration-200"
        >
            {/* translate="no": o tradutor do navegador não mexe em número nem em nome científico
                ("Mei long" virava "Mei longo") */}
            <p translate="no" className="text-slate-500 font-retro text-lg self-start">{dinosaur.number}</p>
            {/* As imagens são fotos e desenhos de proporções variadas: o quadro fixo + object-cover
                deixa a grade alinhada. lazy: com "Mostrar: Todos" são ~1200 imagens */}
            <div className="w-full aspect-square overflow-hidden rounded-lg border-2 border-slate-900 bg-slate-200">
                <DinoImage
                    key={dinosaur.image.url}
                    imageUrl={dinosaur.image.url}
                    alt={dinosaur.name}
                    width={CARD_IMAGE_WIDTH}
                    lazy
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                />
            </div>
            {/* Nome longo quebra antes do sufixo ("Carcharodonto-saurus", via hyphenateName);
                hyphens-auto ajuda nos navegadores com dicionário e break-words é o último
                recurso, para nada vazar do card */}
            <h2 lang="en" translate="no" className="text-sm sm:text-base lg:text-lg font-bold text-slate-900 mt-2 text-center hyphens-auto break-words w-full">{hyphenateName(dinosaur.name)}</h2>
            <div className="mt-2">
                <DinoBadges diet={dinosaur.diet} locomotion={dinosaur.locomotion} />
            </div>
        </Link>
    )
}
