import type { Dinosaur } from '../services/dinosaurs';
import { taxonRankLabels } from '../utils/constants';

interface ClassificationCardProps {
    dinosaur: Dinosaur;
}

const rankLabel = (rank: string) =>
    Object.hasOwn(taxonRankLabels, rank) ? taxonRankLabels[rank as keyof typeof taxonRankLabels] : rank;

export function ClassificationCard({ dinosaur }: ClassificationCardProps) {
    return (
        <div className="bg-white p-4 sm:p-6 md:p-10 rounded-xl shadow-[8px_8px_0_0_rgba(0,0,0,0.5)] border-4 border-slate-900 w-full">
            <h3 className="text-xl font-bold text-slate-800 mb-6 uppercase tracking-widest font-retro border-b-4 border-slate-900 pb-2 flex items-center gap-2">
                <span className="w-3 h-3 bg-emerald-500 border-2 border-slate-900 rounded-full"></span>
                Classificação científica
            </h3>

            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3">
                {dinosaur.taxonomy.map((taxon) => (
                    <div key={`${taxon.rank}-${taxon.value}`} className="flex justify-between gap-4 border-b-2 border-dashed border-slate-200 pb-2">
                        <dt className="text-slate-500 font-bold uppercase text-xs tracking-widest self-center">{rankLabel(taxon.rank)}</dt>
                        {/* translate="no": nomes científicos (Reptilia, Tyrannosauridae) são iguais em qualquer língua */}
                        <dd translate="no" className="text-slate-900 font-retro text-lg text-right italic">{taxon.value}</dd>
                    </div>
                ))}
            </dl>

            {/* Clados: os grupos evolutivos entre a Classe e a Família (Dinosauria > Saurischia > ...) */}
            {dinosaur.clades.length > 0 && (
                <div className="mt-8">
                    <h4 className="text-slate-500 font-bold uppercase text-xs tracking-widest mb-3">Clados, do mais amplo ao mais próximo</h4>
                    <ol className="flex flex-wrap items-center gap-2">
                        {dinosaur.clades.map((clade, index) => (
                            <li key={`${index}-${clade}`} className="flex items-center gap-2">
                                {index > 0 && <span aria-hidden="true" className="text-slate-400 font-bold">&rsaquo;</span>}
                                <span translate="no" className="bg-emerald-100 text-emerald-900 px-3 py-1 rounded-full text-sm font-bold border-2 border-slate-900">
                                    {clade}
                                </span>
                            </li>
                        ))}
                    </ol>
                </div>
            )}
        </div>
    );
}
