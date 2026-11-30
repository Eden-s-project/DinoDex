import { itemsPerPageOptions, SHOW_ALL } from '../utils/listFilters';

// No celular os botões mostram só a seta; com "Anterior"/"Próximo" a linha passava da tela
const pageButtonClass = 'px-4 sm:px-6 py-2 bg-slate-900 text-white font-bold uppercase tracking-widest border-4 border-slate-900 rounded-md disabled:bg-slate-400 disabled:border-slate-400 disabled:cursor-not-allowed hover:bg-slate-800 transition shadow-[4px_4px_0_0_rgba(255,255,255,1)] active:translate-y-[2px] active:translate-x-[2px] active:shadow-[2px_2px_0_0_rgba(255,255,255,1)]';

interface PaginationProps {
    currentPage: number;
    totalPages: number;
    itemsPerPage: number;
    totalItems: number;
    onPageChange: (page: number) => void;
    onItemsPerPageChange: (items: number) => void;
}

export function Pagination({
    currentPage,
    totalPages,
    itemsPerPage,
    totalItems,
    onPageChange,
    onItemsPerPageChange,
}: PaginationProps) {
    return (
        <div className="flex flex-col items-center mt-10 gap-4">
            <div className="flex justify-center items-center gap-3 sm:gap-6">
                <button
                    onClick={() => onPageChange(Math.max(currentPage - 1, 1))}
                    disabled={currentPage === 1}
                    aria-label="Página anterior"
                    className={pageButtonClass}
                >
                    <span aria-hidden="true" className="sm:hidden">&larr;</span>
                    <span className="hidden sm:inline">Anterior</span>
                </button>

                <span className="whitespace-nowrap text-white font-bold font-retro text-lg sm:text-xl bg-slate-900 px-3 sm:px-4 py-1 border-2 border-white rounded-md shadow-[2px_2px_0_0_rgba(0,0,0,0.5)]">
                    {/* key: com o tradutor do navegador ligado, o número da página ficava velho */}
                    <span key={`${currentPage}/${totalPages}`}>{`Pág ${currentPage} de ${totalPages}`}</span>
                </span>

                <button
                    onClick={() => onPageChange(Math.min(currentPage + 1, totalPages))}
                    disabled={currentPage === totalPages}
                    aria-label="Próxima página"
                    className={pageButtonClass}
                >
                    <span aria-hidden="true" className="sm:hidden">&rarr;</span>
                    <span className="hidden sm:inline">Próximo</span>
                </button>
            </div>

            <div className="flex items-center gap-2 text-white font-bold text-sm mt-4 bg-slate-900 px-4 py-2 rounded-lg border-2 border-slate-900 shadow-[4px_4px_0_0_rgba(0,0,0,0.3)]">
                <label htmlFor="itemsPerPage" className="uppercase tracking-wide">Mostrar:</label>
                <select
                    id="itemsPerPage"
                    value={itemsPerPage}
                    onChange={(e) => onItemsPerPageChange(Number(e.target.value))}
                    className="border-2 border-slate-700 rounded-md p-1 focus:outline-none focus:border-white bg-slate-800 text-white font-retro text-lg"
                >
                    {itemsPerPageOptions.map((option) => (
                        <option key={option} value={option}>{option}</option>
                    ))}
                    <option value={SHOW_ALL}>Todos ({totalItems})</option>
                </select>
            </div>
        </div>
    );
}
