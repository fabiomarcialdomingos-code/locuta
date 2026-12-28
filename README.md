# Locuta

Como se fala em cada canto do Brasil: pergunta do dia, teste de sotaque, desafio, piada, votação,
mapa e dicionário de gírias. TanStack Start, Neon (Postgres) e Vercel.

## Conteúdo programado

- Os textos de 2027 ficam em `content/2027` e viram a agenda com `bun scripts/gerar-agenda.ts`.
- `node scripts/carregar-banco.mjs` cria as tabelas novas (`db/tabelas.sql`) e grava a agenda no
  banco indicado por `DATABASE_URL`. Só acrescenta e pode ser rodado de novo.
- O site lê a tabela `site_agenda` pela data de Brasília e troca tudo à meia-noite. Se o banco
  falhar, usa a cópia em `src/content/agenda-2027.json`. Depois de 2027, repete o calendário, mas
  datas móveis (Carnaval, Páscoa, Dia das Mães) precisam de uma agenda nova.

## Antes de publicar

Variáveis na Vercel: `DATABASE_URL`, `GROQ_API_KEY` e `VITE_GA_MEASUREMENT_ID`. Use `bun install`
para respeitar as versões do `bun.lock`.

## Conferir

- `bun test`, `npx tsc --noEmit`, `npm run lint`
- Versão de teste em um arquivo só: `npx vite build --config demo/vite.config.ts`
- Imagens dos links: `bun scripts/gerar-og.ts`
- `node scripts/conferir-site.mjs https://endereco` confere um endereço publicado (inclui `/saude`).
- `bun scripts/testar-tradutor.ts` testa a IA do tradutor (precisa de `GROQ_API_KEY`).

Mapa: `@svg-maps/brazil`, de Victor Cazanave (CC BY 4.0). Fontes: Unbounded e Figtree (OFL).
