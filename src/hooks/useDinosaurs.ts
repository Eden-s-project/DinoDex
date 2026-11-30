import { queryOptions, useQuery } from '@tanstack/react-query';
import { z } from 'zod';
import { fetchDinosaurSnapshot, snapshotSchema, type DinosaurSnapshot } from '../services/dinosaurs';

// Cópia dos dados publicada junto com o site (atualizada toda semana por `bun run sync-data`
// no GitHub Actions). BASE_URL: no GitHub Pages o site mora em /DinoDex/, não na raiz
const SNAPSHOT_URL = `${import.meta.env.BASE_URL}data/dinosaurs.json`;

// O cache do TanStack Query vive na memória e some no F5; guardado no navegador, recarregar
// a página não baixa de novo os ~300 KB. Passadas 24 h busca de novo, então uma atualização
// semanal dos dados chega a quem já visitou em no máximo 1 dia.
// Troque a versão quando o formato OU a limpeza dos dados mudar: senão o navegador
// fica até 24 h com a versão antiga. v3: guarda o arquivo inteiro (lista + data da atualização)
const CACHE_KEY = 'dinodex:dinosaurs:v3';
const CACHE_MAX_AGE = 1000 * 60 * 60 * 24; // 24 h

const cacheSchema = z.object({
    savedAt: z.number(),
    snapshot: snapshotSchema,
});

type DinosaurCache = z.infer<typeof cacheSchema>;

// Navegador sem localStorage (aba anônima com bloqueio, cota cheia) segue sem cache
function readCache(): DinosaurCache | undefined {
    try {
        const raw = localStorage.getItem(CACHE_KEY);
        if (!raw) return undefined;
        const parsed = cacheSchema.safeParse(JSON.parse(raw));
        return parsed.success ? parsed.data : undefined;
    } catch {
        return undefined;
    }
}

function writeCache(snapshot: DinosaurSnapshot): void {
    try {
        localStorage.setItem(CACHE_KEY, JSON.stringify({ savedAt: Date.now(), snapshot }));
    } catch {
        // Sem espaço ou sem permissão: a lista continua funcionando, só não sobrevive ao F5
    }
}

// Lido uma vez ao abrir o site: são ~1,8 MB e a lista, o detalhe e o rodapé usam o mesmo cache
const startupCache = readCache();

// Uma consulta só para o arquivo inteiro; cada tela pega a parte que precisa com `select`
const snapshotQuery = queryOptions({
    queryKey: ['dinosaurs-v3'],
    queryFn: async () => {
        const snapshot = await fetchDinosaurSnapshot(SNAPSHOT_URL);
        writeCache(snapshot);
        return snapshot;
    },
    initialData: startupCache?.snapshot,
    // O cache do navegador conta como "buscado em savedAt": passadas 24 h, busca de novo
    initialDataUpdatedAt: startupCache?.savedAt,
    staleTime: CACHE_MAX_AGE,
});

export function useDinosaurs() {
    return useQuery({ ...snapshotQuery, select: (snapshot) => snapshot.data });
}

// Quando o GitHub Actions rodou o sync-data pela última vez (ISO)
export function useDataUpdatedAt() {
    return useQuery({ ...snapshotQuery, select: (snapshot) => snapshot.generatedAt });
}
