import Skeleton, { SkeletonTheme } from 'react-loading-skeleton';

// Mesma moldura e cores do card real (DinoProfileCard + DinoDexEntry),
// para a troca esqueleto -> conteúdo não piscar de branco para escuro
export function SkeletonDetails() {
  return (
    <div className="bg-slate-900 rounded-2xl shadow-[8px_8px_0_0_rgba(0,0,0,0.6)] overflow-hidden max-w-5xl w-full flex flex-col lg:flex-row border-4 border-slate-900">
      <SkeletonTheme baseColor="#334155" highlightColor="#475569">
        <div className="lg:w-1/2 p-8 lg:p-12 flex flex-col items-center bg-slate-800 border-b-4 lg:border-b-0 lg:border-r-4 border-slate-900">
          <div className="w-56 mb-2 mt-4"><Skeleton height={44} /></div>
          <div className="w-24 mb-8"><Skeleton height={32} /></div>

          <div className="bg-slate-200 rounded-xl p-3 mb-8 w-64 h-64 sm:w-72 sm:h-72 border-4 border-slate-900">
            <SkeletonTheme baseColor="#cbd5e1" highlightColor="#e2e8f0">
              <Skeleton width="100%" height="100%" borderRadius={6} />
            </SkeletonTheme>
          </div>

          <div className="flex gap-3 mt-auto">
            <div className="w-28"><Skeleton height={36} borderRadius={9999} /></div>
            <div className="w-28"><Skeleton height={36} borderRadius={9999} /></div>
          </div>
        </div>
      </SkeletonTheme>

      <div className="lg:w-1/2 p-6 sm:p-8 lg:p-12 flex flex-col justify-center bg-slate-100">
        <div className="mb-8 bg-[#8b9a70] p-5 border-4 border-slate-900 rounded-lg">
          <SkeletonTheme baseColor="#7a8962" highlightColor="#9aa982">
            <div className="w-40 mb-3"><Skeleton height={16} /></div>
            <Skeleton count={6} />
          </SkeletonTheme>
        </div>

        <SkeletonTheme baseColor="#334155" highlightColor="#475569">
          <div className="flex flex-col items-center gap-2 bg-slate-800 p-4 md:p-6 rounded-xl border-4 border-slate-900">
            <div className="w-16"><Skeleton height={12} /></div>
            <div className="w-56"><Skeleton height={24} /></div>
          </div>
        </SkeletonTheme>
      </div>
    </div>
  );
}
