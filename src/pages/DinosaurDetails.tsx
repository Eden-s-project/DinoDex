import { useEffect } from "react";
import { useParams } from "react-router-dom";
import { useDinosaurs } from "../hooks/useDinosaurs";
import { findDinosaur } from "../services/dinosaurs";
import { SkeletonDetails } from "../components/SkeletonDetails";
import { ErrorMessage } from "../components/ErrorMessage";
import { DetailsNavigation } from "../components/DetailsNavigation";
import { DinoProfileCard } from "../components/DinoProfileCard";
import { DinoDexEntry } from "../components/DinoDexEntry";
import { ClassificationCard } from "../components/ClassificationCard";
import { CreditsCard } from "../components/CreditsCard";

export function DinosaurDetails() {
  const { name = '' } = useParams<{ name: string }>();

  // O detalhe usa a MESMA lista da Home (já em cache): abrir um dinossauro não baixa nada.
  // Link direto carrega a lista uma vez
  const { data, isLoading, isError } = useDinosaurs();
  const dinosaur = data ? findDinosaur(data, name) : undefined;
  const position = dinosaur ? Number(dinosaur.number.replace('#', '')) : 0;
  const previous = data && position > 1 ? data[position - 2] : undefined;
  const next = data && position > 0 ? data[position] : undefined;

  // Trocar de dinossauro pelo Anterior/Próximo mantinha a página rolada lá embaixo
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [name]);

  return (
    <div className="min-h-screen bg-emerald-700 flex flex-col items-center pt-10 pb-20 px-4">
      <DetailsNavigation previous={previous} next={next} showNeighbors={dinosaur !== undefined} />

      {isLoading && <div className="w-full flex justify-center"><SkeletonDetails /></div>}
      {isError && <ErrorMessage />}
      {data && !dinosaur && (
        <ErrorMessage title="Dinossauro não encontrado" message={`Nenhum dinossauro com o nome ou número "${name}".`} />
      )}

      {/* key: Anterior/Próximo recria o detalhe do zero. Sem ela, com o tradutor do navegador
          ligado, o React mexia em textos que o tradutor já tinha trocado e a tela ficava em
          branco (NotFoundError: insertBefore) */}
      {dinosaur && (
        <div key={dinosaur.number} className="flex flex-col gap-8 max-w-5xl w-full">
          <div className="bg-slate-900 rounded-2xl shadow-[8px_8px_0_0_rgba(0,0,0,0.6)] overflow-hidden w-full flex flex-col lg:flex-row border-4 border-slate-900 relative">
            <DinoProfileCard dinosaur={dinosaur} />
            <DinoDexEntry dinosaur={dinosaur} />
          </div>
          <ClassificationCard dinosaur={dinosaur} />
          <CreditsCard dinosaur={dinosaur} />
        </div>
      )}
    </div>
  );
}
