import { useState } from 'react';
import { wikimediaImageSources } from '../utils/wikimedia';

interface DinoImageProps {
    imageUrl: string;
    alt: string;
    width: number;
    className: string;
    lazy?: boolean;
}

// Imagem da Wikimedia com plano B: se um endereço falha, tenta o próximo da lista
// (miniatura direta -> Special:FilePath -> original). Se todos falham, mostra
// "sem imagem" no lugar do ícone de imagem quebrada.
// Quem usa passa key={imageUrl}: ao trocar de dinossauro a tentativa volta ao início
export function DinoImage({ imageUrl, alt, width, className, lazy = false }: DinoImageProps) {
    const sources = wikimediaImageSources(imageUrl, width);
    const [attempt, setAttempt] = useState(0);
    const [loaded, setLoaded] = useState(false);

    if (attempt >= sources.length) {
        return (
            <div role="img" aria-label={`${alt} (imagem indisponível)`} className={`${className} flex flex-col items-center justify-center text-slate-500 font-retro text-sm`}>
                <span aria-hidden="true" className="text-4xl">🦴</span>
                sem imagem
            </div>
        );
    }

    return (
        <img
            src={sources[attempt]}
            alt={alt}
            loading={lazy ? 'lazy' : 'eager'}
            decoding="async"
            onLoad={() => setLoaded(true)}
            onError={() => setAttempt((current) => current + 1)}
            // Pulsa enquanto baixa, como o esqueleto da Pokédex: quadro cinza parado parecia quebrado
            className={`${className} ${loaded ? '' : 'animate-pulse bg-slate-300'}`}
        />
    );
}
