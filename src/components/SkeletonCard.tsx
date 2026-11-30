import Skeleton from 'react-loading-skeleton';

// Mesmas medidas do DinoCard, para a grade não pular quando os dados chegam
export function SkeletonCard() {
    return (
        <div className="flex flex-col items-center bg-white border-4 border-slate-900 rounded-xl p-3 sm:p-4 shadow-[4px_4px_0_0_rgba(15,23,42,1)]">
            <div className="self-start mb-2 w-14">
                <Skeleton height={18} />
            </div>
            <div className="w-full aspect-square">
                <Skeleton width="100%" height="100%" borderRadius={8} />
            </div>
            <div className="w-24 mt-3 mb-2">
                <Skeleton height={20} />
            </div>
            <div className="flex gap-2 mt-1">
                <div className="w-16"><Skeleton height={24} borderRadius={9999} /></div>
                <div className="w-16"><Skeleton height={24} borderRadius={9999} /></div>
            </div>
        </div>
    )
}
