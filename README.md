# DinoDex

Catálogo de dinossauros em React, no mesmo padrão da Pokédex, com os ~1200 dinossauros da
[RESTasaurus API](https://github.com/vikiru/restasaurus). Textos e imagens são atualizados toda
semana direto da Wikipédia (em inglês) e do Wikimedia Commons.

- **Lista:** busca por nome ou número, filtro por dieta e por locomoção e paginação. Os filtros
  ficam na URL (`/DinoDex/?q=rex&dieta=carnivore&loco=biped&pag=2`), então o link pode ser
  compartilhado e o "voltar" do detalhe devolve a lista como estava.
- **Detalhe:** imagem, descrição (em inglês, da Wikipédia), período em que viveu, classificação
  científica (do Reino à Espécie, mais os clados) e os créditos da imagem e do texto.

## De onde vêm os dados

O site não chama nenhuma API: ele lê `public/data/dinosaurs.json`, publicado junto com o site
(1,8 MB, ~306 KB comprimido). Esse arquivo tem duas origens:

| Dado | Origem | Comando |
| --- | --- | --- |
| Lista de dinossauros, classificação, dieta, locomoção, período | RESTasaurus (coleta de 06/12/2025) | `bun run import-restasaurus` |
| Texto, imagem principal (com autor e licença) e citação | Wikipédia, toda semana | `bun run sync-data` |

- **Por que não chamar a RESTasaurus no site:** ela aceita só 20 requisições por hora por IP
  (todo mundo numa mesma rede divide essa cota), dorme no servidor gratuito e não se atualiza
  sozinha (o autor coleta a Wikipédia à mão).
- **`sync-data`:** parte do JSON atual e busca na API da Wikipédia, em lotes e um pedido por vez,
  o resumo, a data da última edição e a imagem principal de cada artigo (~85 pedidos, 1 a 2 min).
  Dinossauro sem edição nova fica igual; se nada mudou, o arquivo não é regravado. Artigo que
  sumiu da Wikipédia mantém os dados antigos.
- **`import-restasaurus`:** recria o catálogo do zero pela RESTasaurus. Só para recomeçar ou,
  na fase 2, trazer dinossauros novos.
- O detalhe usa a mesma lista já carregada, guardada no `localStorage` por 24 h
  (chave `dinodex:dinosaurs:v3`).

O número de cada dinossauro (`#0001`) é a posição em ordem alfabética.

## Atualização automática e publicação

O workflow `.github/workflows/atualiza-dados.yml` roda:

- **toda segunda às 06:00 (Brasília)** ou à mão em *Actions > Atualiza dados e publica > Run
  workflow*: roda o `sync-data`, os testes e o lint, grava o JSON na `main` se algo mudou e
  publica o site;
- **a cada push na `main`:** só testa e publica.

A publicação segue o esquema da Pokédex: o pacote `gh-pages` envia o `dist/` para a branch
`gh-pages`, e o GitHub Pages serve essa branch. Se a Wikipédia falhar ou o teste do schema
reprovar os dados, nada é gravado nem publicado.

## Stack

React 19 + TypeScript + Vite 8 (com React Compiler), Tailwind CSS 3, TanStack Query,
React Router 7 e Zod. Os dados são validados com Zod na coleta e de novo no navegador. As imagens
são pedidas como miniatura direta da Wikimedia (`/thumb/.../330px-...`), com o `Special:FilePath`
e o original como reserva, para não baixar arquivos de vários MB e para os formatos que o
navegador não mostra (`.tif`, `.stl`) virem convertidos.

## Comandos

Usa [Bun](https://bun.sh/).

| Comando | O que faz |
| --- | --- |
| `bun install` | Instala as dependências |
| `bun run dev` | Servidor local em http://localhost:5173/DinoDex/ |
| `bun run sync-data` | Atualiza textos, imagens e citações com a Wikipédia |
| `bun run import-restasaurus` | Recria o catálogo do zero pela RESTasaurus (gasta 1 das 20 requisições/hora) |
| `bun test` | Testes (`src/**/*.test.ts`) |
| `bun run lint` | ESLint |
| `bun run build` | Checa os tipos (`tsc -b`, inclusive testes e scripts) e gera o `dist/` |
| `bun run deploy` | Build e publicação manual no GitHub Pages (branch `gh-pages`) |

O `base` do `vite.config.ts` é `/DinoDex/`: no GitHub Pages ele tem que ser o nome do repositório.

## Estrutura

```
src/
  pages/        Home (lista) e DinosaurDetails (detalhe)
  components/   cartões, filtros, paginação, créditos, esqueletos de carregamento
  services/     dinosaurs.ts (formato dos dados, RESTasaurus, leitura do JSON)
                wikipedia.ts (coleta semanal: resumo, imagem, citação)
  hooks/        useDinosaurs e useDataUpdatedAt (TanStack Query + cache no localStorage)
  utils/        rótulos em português, filtros da URL, miniaturas da Wikimedia, limpeza de texto
scripts/        sync-data.ts e import-restasaurus.ts
public/data/    dinosaurs.json, os dados que o site lê
```

As regras puras (transformação dos dados, coleta da Wikipédia, classificação, filtros da URL,
miniaturas) têm testes em `*.test.ts` ao lado do código. Um teste também valida o
`dinosaurs.json` publicado contra o schema.

## Créditos

Os textos são da Wikipédia ([CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)) e
cada imagem tem autor e licença próprios, mostrados na página do dinossauro. O catálogo inicial
vem da [RESTasaurus](https://github.com/vikiru/restasaurus) (MIT).
