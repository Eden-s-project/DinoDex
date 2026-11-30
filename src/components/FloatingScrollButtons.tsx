// Cor do tema, como os vermelhos da Pokédex (verde mais escuro para aparecer sobre o fundo)
const buttonClass = 'bg-emerald-900 text-white p-3 rounded-full shadow-lg hover:bg-emerald-950 transition flex justify-center items-center font-bold text-xl h-12 w-12';

export function FloatingScrollButtons() {
    return (
        <div className="fixed bottom-6 right-6 flex flex-col gap-2 z-50">
            <button
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className={buttonClass}
                aria-label="Voltar ao topo"
            >
                &uarr;
            </button>
            <button
                onClick={() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' })}
                className={buttonClass}
                aria-label="Ir para o fim"
            >
                &darr;
            </button>
        </div>
    );
}
