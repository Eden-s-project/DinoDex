// Recria o catálogo do zero a partir da RESTasaurus (o ponto de partida dos dados).
// Uso: bun run import-restasaurus
// Gasta 1 das 20 requisições por hora da API. No dia a dia use `bun run sync-data`, que
// atualiza textos e imagens direto da Wikipédia; este aqui só é preciso para recomeçar.
import { fetchFromRestasaurus, RATE_LIMITED, type DinosaurSnapshot } from '../src/services/dinosaurs';

const OUTPUT_PATH = new URL('../public/data/dinosaurs.json', import.meta.url);

try {
    const data = await fetchFromRestasaurus();
    const snapshot: DinosaurSnapshot = { generatedAt: new Date().toISOString(), data };
    await Bun.write(OUTPUT_PATH, JSON.stringify(snapshot));
    console.log(`${data.length} dinossauros gravados em public/data/dinosaurs.json`);
} catch (error) {
    const message = error instanceof Error && error.message === RATE_LIMITED
        ? 'A RESTasaurus recusou (limite de 20 requisições por hora). Tente de novo mais tarde.'
        : `Falhou: ${error instanceof Error ? error.message : String(error)}`;
    console.error(message);
    process.exit(1);
}
