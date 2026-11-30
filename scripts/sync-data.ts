// Atualiza o catálogo com o texto, a imagem e a citação atuais de cada artigo da Wikipédia.
// Uso: bun run sync-data  (o GitHub Actions roda toda semana: .github/workflows/atualiza-dados.yml)
// Parte do public/data/dinosaurs.json atual: a lista de dinossauros, a classificação, a dieta,
// a locomoção e o período continuam os da RESTasaurus (ver src/services/wikipedia.ts).
// ~60 pedidos de resumo + ~25 de imagem, um por vez: cerca de 1 a 2 minutos.
import { snapshotSchema, type DinosaurSnapshot } from '../src/services/dinosaurs';
import { refreshFromWikipedia } from '../src/services/wikipedia';

const DATA_PATH = new URL('../public/data/dinosaurs.json', import.meta.url);

try {
    const current = snapshotSchema.parse(await Bun.file(DATA_PATH).json());
    const report = await refreshFromWikipedia(current.data);

    if (report.changed === 0) {
        // Sem gravar: o arquivo e a data "Dados atualizados em" continuam os da última mudança
        console.log('Nenhum artigo mudou desde a última atualização. Arquivo mantido.');
    } else {
        // Valida antes de gravar: se a Wikipédia devolver algo estranho, o arquivo não muda
        const snapshot: DinosaurSnapshot = snapshotSchema.parse({ generatedAt: new Date().toISOString(), data: report.data });
        await Bun.write(DATA_PATH, JSON.stringify(snapshot));
        console.log(`${report.changed} de ${snapshot.data.length} dinossauros mudaram: ${report.textChanged} textos e ${report.imageChanged} imagens.`);
    }
    if (report.kept.length > 0) {
        console.log(`${report.kept.length} sem artigo na Wikipédia, mantidos como estavam: ${report.kept.join(', ')}`);
    }
} catch (error) {
    console.error(`Falhou, o arquivo de dados não foi alterado: ${error instanceof Error ? error.message : String(error)}`);
    process.exit(1);
}
