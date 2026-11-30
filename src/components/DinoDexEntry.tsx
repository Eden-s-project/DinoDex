import type { Dinosaur } from "../services/dinosaurs";

interface DinoDexEntryProps {
  dinosaur: Dinosaur;
}

export function DinoDexEntry({ dinosaur }: DinoDexEntryProps) {
  return (
    <div className="lg:w-1/2 p-6 sm:p-8 lg:p-12 flex flex-col justify-center bg-slate-100">
      <div className="mb-8 relative">
        <div className="bg-[#8b9a70] p-5 border-4 border-slate-900 rounded-lg relative shadow-[inset_2px_2px_5px_rgba(0,0,0,0.3)] overflow-hidden">
          <div className="absolute inset-0 pointer-events-none opacity-20 bg-[repeating-linear-gradient(transparent,transparent_2px,#000_2px,#000_4px)]"></div>
          <h3 className="text-sm font-bold text-[#2e3b1f] mb-2 uppercase tracking-widest font-retro z-10 relative">
            DADOS DA DINODEX
          </h3>
          {/* Sem uppercase (como na Pokédex): o texto da Wikipédia tem até ~1600 letras e,
              todo em maiúsculas, fica cansativo de ler */}
          <p lang="en" className="text-[#1a2410] leading-relaxed text-base font-retro z-10 relative">
            "{dinosaur.description}"
          </p>
        </div>
      </div>

      <div className="flex flex-col items-center justify-center text-center bg-slate-800 p-4 md:p-6 rounded-xl border-4 border-slate-900 shadow-[inset_2px_2px_5px_rgba(0,0,0,0.5)]">
        <span className="text-slate-400 font-bold text-xs uppercase tracking-widest mb-1">VIVEU EM</span>
        <span lang="en" className="text-lg md:text-xl font-bold text-white font-retro tracking-wide">
          {dinosaur.temporalRange || 'Período desconhecido'}
        </span>
        {/* "Ma" é a sigla de mega-annum, usada pela paleontologia */}
        {dinosaur.temporalRange.includes('Ma') && (
          <span className="text-slate-400 text-xs mt-2">Ma = milhões de anos atrás</span>
        )}
      </div>

      <a
        href={dinosaur.source.wikipediaUrl}
        target="_blank"
        rel="noreferrer"
        className="mt-8 self-center whitespace-nowrap font-bold uppercase tracking-wider text-sm text-slate-900 bg-white border-4 border-slate-900 rounded-full px-6 py-2 shadow-[4px_4px_0_0_rgba(15,23,42,1)] hover:translate-y-[2px] hover:translate-x-[2px] hover:shadow-[2px_2px_0_0_rgba(15,23,42,1)] transition-all"
      >
        Ler artigo na Wikipédia &rarr;
      </a>
    </div>
  );
}
