import type { Dinosaur } from '../services/dinosaurs';
import { commonsFilePage } from '../utils/wikimedia';

interface CreditsCardProps {
    dinosaur: Dinosaur;
}

const linkClass = 'text-emerald-800 underline decoration-2 underline-offset-2 hover:text-emerald-600 break-words';

// Crédito exigido pelos termos da RESTasaurus: título, autor, fonte e licença,
// tanto da imagem (Wikimedia Commons) quanto do texto (Wikipédia)
export function CreditsCard({ dinosaur }: CreditsCardProps) {
    const { image, source } = dinosaur;

    return (
        <div className="bg-white p-4 sm:p-6 md:p-10 rounded-xl shadow-[8px_8px_0_0_rgba(0,0,0,0.5)] border-4 border-slate-900 w-full">
            <h3 className="text-xl font-bold text-slate-800 mb-6 uppercase tracking-widest font-retro border-b-4 border-slate-900 pb-2 flex items-center gap-2">
                <span className="w-3 h-3 bg-yellow-400 border-2 border-slate-900 rounded-full"></span>
                Créditos
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-sm text-slate-700 leading-relaxed">
                <section>
                    <h4 className="text-slate-500 font-bold uppercase text-xs tracking-widest mb-2">Imagem</h4>
                    {/* translate="no" no título, no autor e na citação: o crédito exigido pela
                        licença tem que sair exatamente como o original */}
                    <p>
                        <a translate="no" className={linkClass} href={commonsFilePage(image.url)} target="_blank" rel="noreferrer">
                            {image.title || dinosaur.name}
                        </a>
                        {', por '}
                        <span translate="no">
                            {image.authorUrl
                                ? <a className={linkClass} href={image.authorUrl} target="_blank" rel="noreferrer">{image.author || 'autor desconhecido'}</a>
                                : image.author || 'autor desconhecido'}
                        </span>
                        {'. '}
                        {image.license && (image.licenseUrl
                            ? <a className={linkClass} href={image.licenseUrl} target="_blank" rel="noreferrer">{image.license}</a>
                            : image.license)}
                    </p>
                </section>

                <section>
                    <h4 className="text-slate-500 font-bold uppercase text-xs tracking-widest mb-2">Texto</h4>
                    <p lang="en" translate="no">{source.citation}</p>
                    <p className="mt-2">
                        <a className={linkClass} href={source.wikipediaUrl} target="_blank" rel="noreferrer">Artigo original</a>
                        {' · '}
                        <a className={linkClass} href={source.licenseUrl} target="_blank" rel="noreferrer">{source.license}</a>
                    </p>
                </section>
            </div>
        </div>
    );
}
