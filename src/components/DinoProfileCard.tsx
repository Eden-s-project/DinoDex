import type { Dinosaur } from "../services/dinosaurs";
import { hyphenateName } from "../utils/text";
import { DETAIL_IMAGE_WIDTH } from "../utils/wikimedia";
import { DinoBadges } from "./DinoBadges";
import { DinoImage } from "./DinoImage";

interface DinoProfileCardProps {
  dinosaur: Dinosaur;
}

export function DinoProfileCard({ dinosaur }: DinoProfileCardProps) {
  return (
    // Duas colunas só a partir de lg: em 768px a coluna do texto ficava com ~265px e a
    // descrição longa da Wikipédia virava uma faixa de ~1000px de altura
    <div className="lg:w-1/2 p-8 lg:p-12 flex flex-col items-center bg-slate-800 border-b-4 lg:border-b-0 lg:border-r-4 border-slate-900 relative">
      <div className="absolute top-4 left-4 w-4 h-4 bg-red-500 rounded-full shadow-[inset_-1px_-1px_0_rgba(0,0,0,0.5)] border-2 border-slate-900"></div>
      <div className="absolute top-4 left-10 w-4 h-4 bg-yellow-400 rounded-full shadow-[inset_-1px_-1px_0_rgba(0,0,0,0.5)] border-2 border-slate-900"></div>
      <div className="absolute top-4 left-16 w-4 h-4 bg-green-500 rounded-full shadow-[inset_-1px_-1px_0_rgba(0,0,0,0.5)] border-2 border-slate-900"></div>

      {/* Nome longo quebra antes do sufixo ("Tyranno-saurus"), não no meio da palavra
          ("Tyrannos / aurus"); break-words é o último recurso */}
      {/* translate="no": nome científico não se traduz */}
      <h1 lang="en" translate="no" className="text-3xl sm:text-4xl lg:text-5xl font-black text-white mb-2 text-center tracking-wider drop-shadow-[2px_2px_0_rgba(0,0,0,1)] mt-4 hyphens-auto break-words max-w-full">
        {hyphenateName(dinosaur.name)}
      </h1>
      <p translate="no" className="text-slate-400 font-bold font-retro text-3xl mb-8">{dinosaur.number}</p>

      {/* Fotos de fósseis e desenhos têm proporções variadas: object-contain mostra a imagem inteira */}
      <div className="bg-slate-200 rounded-xl p-3 mb-8 w-64 h-64 sm:w-72 sm:h-72 flex justify-center items-center shadow-[inset_4px_4px_10px_rgba(0,0,0,0.2)] border-4 border-slate-900 relative">
        {/* z-10: sem ele, o fundo cinza da imagem carregando cobria o ponto */}
        <div className="absolute top-2 right-2 z-10 w-3 h-3 bg-red-500 rounded-full shadow-[inset_-1px_-1px_0_rgba(0,0,0,0.3)]"></div>
        <DinoImage
          key={dinosaur.image.url}
          imageUrl={dinosaur.image.url}
          alt={dinosaur.image.title || dinosaur.name}
          width={DETAIL_IMAGE_WIDTH}
          className="w-full h-full object-contain rounded-md"
        />
      </div>

      <div className="mt-auto">
        <DinoBadges diet={dinosaur.diet} locomotion={dinosaur.locomotion} size="lg" />
      </div>
    </div>
  );
}
