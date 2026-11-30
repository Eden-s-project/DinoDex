import { useDataUpdatedAt } from '../hooks/useDinosaurs';

const dateFormat = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });

// Os termos de uso da RESTasaurus e as licenças da Wikipédia pedem crédito aos textos
// (Wikipédia) e às imagens (Wikimedia Commons). O crédito de cada imagem fica no detalhe (CreditsCard)
export function ApiCredits() {
    const { data: updatedAt } = useDataUpdatedAt();
    const linkClass = 'underline decoration-2 underline-offset-2 hover:text-white';

    return (
        <footer className="mt-12 max-w-2xl text-center text-emerald-100 text-sm leading-relaxed">
            {/* key: com o tradutor do navegador ligado, o React recria o texto em vez de mexer
                num nó que o tradutor já trocou */}
            {updatedAt && (
                <p key={updatedAt} className="font-retro text-emerald-50 mb-2">
                    {`Dados atualizados em ${dateFormat.format(new Date(updatedAt))}`}
                </p>
            )}
            Catálogo inicial da <a className={linkClass} href="https://github.com/vikiru/restasaurus" target="_blank" rel="noreferrer">RESTasaurus API</a>;
            textos e imagens atualizados toda semana direto da <a className={linkClass} href="https://en.wikipedia.org/" target="_blank" rel="noreferrer">Wikipédia</a> (em inglês),
            sob <a className={linkClass} href="https://creativecommons.org/licenses/by-sa/4.0/deed.pt-br" target="_blank" rel="noreferrer">CC BY-SA 4.0</a>.
            Imagens do <a className={linkClass} href="https://commons.wikimedia.org/" target="_blank" rel="noreferrer">Wikimedia Commons</a>, cada
            uma com o autor e a licença na página do dinossauro.
        </footer>
    );
}
