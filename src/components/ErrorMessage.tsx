interface ErrorMessageProps {
    title?: string;
    message?: string;
}

export function ErrorMessage({
    title = 'Erro ao carregar os dinossauros',
    message = 'Não foi possível carregar os dados. Recarregue a página para tentar de novo.',
}: ErrorMessageProps) {
    return (
        <div role="alert" className="flex items-center gap-3 p-4 bg-red-50 border-4 border-slate-900 rounded-xl w-full max-w-2xl shadow-[4px_4px_0_0_rgba(0,0,0,0.3)]">
            <div className="bg-red-100 p-2 rounded-lg">
                <span className="text-red-600 font-bold">⚠</span>
            </div>
            <div>
                <h3 className="text-red-800 font-semibold">{title}</h3>
                <p className="text-red-700 text-sm">{message}</p>
            </div>
        </div>
    )
}
