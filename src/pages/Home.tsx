import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { SearchBar } from "../components/SearchBar";
import { DinoCard } from "../components/DinoCard";
import { SkeletonCard } from "../components/SkeletonCard";
import { ErrorMessage } from "../components/ErrorMessage";
import { Pagination } from "../components/Pagination";
import { FilterChips } from "../components/FilterChips";
import { FloatingScrollButtons } from "../components/FloatingScrollButtons";
import { ApiCredits } from "../components/ApiCredits";
import { useDinosaurs } from "../hooks/useDinosaurs";
import { dietStyles, locomotionLabels, type Diet, type Locomotion } from "../utils/constants";
import { readListFilters, SHOW_ALL, writeListFilters, type ListFilters } from "../utils/listFilters";

const dietOptions = (Object.keys(dietStyles) as Diet[]).map((diet) => ({
  value: diet,
  label: dietStyles[diet].label,
  className: dietStyles[diet].className,
}));

const locomotionOptions = (Object.keys(locomotionLabels) as Locomotion[]).map((locomotion) => ({
  value: locomotion,
  label: locomotionLabels[locomotion],
}));

export function Home() {
  // Busca, filtros e página moram na URL: ao voltar do detalhe a lista volta como estava
  const [searchParams, setSearchParams] = useSearchParams();
  const filters = readListFilters(searchParams);

  // replace: digitar e paginar não empilham entradas no histórico do navegador.
  // Parte da URL atual (prev), não do render, para teclas seguidas não usarem filtros velhos
  const updateFilters = (patch: Partial<ListFilters>) =>
    setSearchParams((prev) => writeListFilters({ ...readListFilters(prev), ...patch }), { replace: true });

  // O campo de busca tem estado próprio: a URL só atualiza dentro de uma transição do
  // React Router e, lido direto dela, o campo perdia letras digitadas muito rápido
  const [searchInput, setSearchInput] = useState(filters.search);

  const { data, isLoading, isError } = useDinosaurs();

  const searchLower = filters.search.trim().toLowerCase();
  const filteredDinosaurs = data?.filter((dino) =>
    (dino.name.toLowerCase().includes(searchLower) || dino.number.includes(searchLower)) &&
    (filters.diet === '' || dino.diet === filters.diet) &&
    (filters.locomotion === '' || dino.locomotion === filters.locomotion)
  );

  const pageSize = filters.perPage === SHOW_ALL ? Math.max(filteredDinosaurs?.length ?? 1, 1) : filters.perPage;
  const totalPages = filteredDinosaurs ? Math.ceil(filteredDinosaurs.length / pageSize) : 0;
  // Um link com ?pag=99 mostra a última página em vez de uma lista vazia
  const currentPage = Math.min(filters.page, Math.max(totalPages, 1));

  const currentDinosaurs = filteredDinosaurs?.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const hasResults = filteredDinosaurs !== undefined && filteredDinosaurs.length > 0;

  return (
    // pb-36 no celular: os botões flutuantes ↑/↓ ocupam os últimos 128px da tela
    <div className="min-h-screen bg-emerald-700 flex flex-col items-center pt-10 pb-36 sm:pb-20 px-4">
      <h1 className="text-5xl sm:text-6xl font-black text-white mb-2 font-retro tracking-widest drop-shadow-[4px_4px_0_rgba(0,0,0,0.3)]">DINODEX</h1>
      {/* key no texto que muda: com o tradutor do navegador ligado, o React recria o <span>
          em vez de atualizar um texto que o tradutor já trocou (ficava velho ou quebrava a tela) */}
      <p className="text-emerald-100 font-retro text-center mb-4">
        {data
          ? <span key="total">{`${data.length} dinossauros catalogados`}</span>
          : <span key="loading">Catálogo de dinossauros</span>}
      </p>

      <div className="flex flex-col items-center justify-center gap-3 w-full max-w-4xl">
        <SearchBar
          placeholder="Procure por nome ou número..."
          value={searchInput}
          onChange={(e) => {
            setSearchInput(e.target.value);
            updateFilters({ search: e.target.value, page: 1 });
          }}
        />

        <FilterChips
          label="Dieta"
          allLabel="Todas"
          options={dietOptions}
          selected={filters.diet}
          onSelect={(diet) => updateFilters({ diet, page: 1 })}
        />
        <FilterChips
          label="Locomoção"
          allLabel="Todas"
          options={locomotionOptions}
          selected={filters.locomotion}
          onSelect={(locomotion) => updateFilters({ locomotion, page: 1 })}
        />
      </div>

      <div className="mt-8 w-full max-w-6xl">
        {isError && <div className="flex justify-center"><ErrorMessage /></div>}

        {isLoading && (
          <p role="status" className="text-center text-emerald-50 font-retro mb-6">
            Desenterrando os fósseis...
          </p>
        )}

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-6">
          {isLoading && Array.from({ length: filters.perPage === SHOW_ALL ? 20 : filters.perPage }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}

          {currentDinosaurs?.map((dino) => (
            <DinoCard key={dino.number} dinosaur={dino} />
          ))}

          {filteredDinosaurs && filteredDinosaurs.length === 0 && (
            <div className="col-span-full flex flex-col items-center justify-center py-16 bg-emerald-800/50 rounded-2xl border-4 border-dashed border-emerald-900">
              <p className="text-xl text-emerald-50 font-bold mb-2">Nenhum dinossauro encontrado!</p>
              <p className="text-emerald-100 text-sm">Tente limpar a busca ou os filtros.</p>
            </div>
          )}
        </div>
      </div>

      {hasResults && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          itemsPerPage={filters.perPage}
          totalItems={data?.length ?? 0}
          onPageChange={(page) => updateFilters({ page })}
          onItemsPerPageChange={(perPage) => updateFilters({ perPage, page: 1 })}
        />
      )}

      <ApiCredits />
      <FloatingScrollButtons />
    </div>
  )
}
