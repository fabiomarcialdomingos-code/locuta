# Plano — Redesign em 2 páginas + 26 melhorias

## Nova arquitetura de rotas

Hoje tudo vive em `/` alternando abas. Vou dividir conforme a imagem:

- **`/` — Home / Feed** (Piadas do dia, Votação, Complete a frase, Quiz rápido, Ranking, Compartilhe, Traduções recentes, Sugestões da galera)
- **`/ferramentas` — Ferramentas** (Tradutor + Dicionário + Sugestões da Galera + "Tem uma gíria que não está aqui?")

Header vira barra de navegação real com `<Link>` (Home / Tradutor / Dicionário / Sugestões) apontando para as duas páginas + âncoras dentro de `/ferramentas`. Header e footer ficam **estáticos** (sem re-render que "pula") — item **15**.

## Grupo A — Backend / dados novos (migração Cloud)

Preciso criar tabelas novas para suportar os itens de conteúdo dinâmico:

1. **`dictionary_words`** — `word`, `region`, `state_uf`, `meaning`, `example`, `likes_count`. Migro as 4 hardcoded + seed inicial (~40 gírias populares).
2. **`dictionary_likes`** — `word_id`, `anon_id` (único por par). Alimenta o contador → item **17**.
3. **`translations`** — `phrase_normalized`, `accent_id`, `translated`. Cache/base do tradutor → itens **20, 21**. Seed com ~30 frases comuns × 6 sotaques.
4. **`translation_usage`** — `anon_id`, `day`, `count`. Rate-limit diário (ex.: 20 traduções/dia por anon) → item **24**.
5. **`suggestions`** ganha colunas `city`, `state_uf` (substituindo `region` na UI) → itens **10, 11**.

## Grupo B — Dicionário de Gírias (itens 1, 2, 17, 18)

- Busca passa a consultar `dictionary_words` no Supabase (React Query).
- Card do resultado mostra **"Mermão (Carioca — RJ)"** com significado + exemplo (item **1**).
- Chips "Gírias em alta" — garantir que **toda** gíria clicada exista no banco (item **18**); se não existir no seed, remover do array de destaques.
- Like grava em `dictionary_likes` (idempotente por `anon_id`) e atualiza `likes_count` via trigger; UI mostra total real (item **17**).
- Layout ajustado para ocupar a altura útil da tela sem scroll excessivo (item **2**).

## Grupo C — Tradutor de Frases (itens 5, 6, 7, 8, 9, 19, 20, 21, 22, 25, 26)

- **Sotaques**: renomear labels para "Baianês (BA)", "Mineirês (MG)", "Carioquês (RJ)", "Paulistês (SP)", "Nordestês (NE)", "Gauchês (RS)" (itens **19, 25**).
- **Fluxo de tradução** (item **20, 21**):
  1. Normaliza a frase (lowercase, sem pontuação).
  2. Busca em `translations` (banco).
  3. Se não existir → chama Lovable AI Gateway (Gemini) via `createServerFn` protegido por rate-limit.
  4. Salva resultado em `translations` (cache) e incrementa `translation_usage`.
- **Limite de caracteres**: input `maxLength={200}` com contador visível (item **8b**).
- **Limite diário**: bloqueia após N traduções/dia por `anon_id` com toast amigável (item **24**).
- **Modos extras** abaixo do resultado (item **26**): Delivery 🍔, Banco 💜, Rolê 🍺, Sarcástico 😏, Formal 🤵, Caótico 🤪. Cada modo é um prompt diferente para a IA.
- **Compartilhamento formatado** (itens **5, 7, 22**):
  - WhatsApp: `Olha isso kkkkk 😂\n\n"{original}"\nEm {sotaque}: "{traduzido}"\n\n👉 giriafacil.com.br`
  - Instagram: copia o mesmo texto formatado + toast "cole no story".
  - Copiar link: copia URL do site com query `?frase=...&sotaque=...` (deep link).
- **Card "Compartilhe a Zoeira"** (item **8**): compartilha o **site** (não a tradução) com texto padrão de convite.
- Remover botão "Ver outras versões" (item **9**).

## Grupo D — Votação do dia (item 23)

- Título vira **"Votação do dia — Qual tradução ficou melhor?"**.
- Pergunta muda para comparar traduções (ex.: "'Cara chato' fica melhor como: Mala / Xarope / Chato de galocha / Enjoado?"). Percentuais em tempo real já funcionam.

## Grupo E — Sugestões (itens 10, 11, 12, 13)

- Formulário: trocar `Region` (dropdown fixo) por **Cidade** (input) + **Estado** (dropdown com 27 UFs) — itens **10**.
- Abas padronizadas: **Sugerir Gíria / Sugerir Piada / Sugerir Frase** (item **12**).
- Grid do formulário fixa altura (`items-end` + `h-full`) para não deslocar quando a aba muda o label (item **13**).
- Lista "Últimas sugestões" mostra `Cidade • UF • Status` (item **11**).

## Grupo F — Header / Footer (itens 3, 14, 15)

- Remover stats fake "🔥 12 Sequência" e "Gíria Lover / Nível 5" (item **14**) — ficamos 100% anônimos por enquanto.
- Header estático: usar altura fixa e navegação por `<Link>` real; sem re-mount ao trocar de página (item **15**).
- **Footer funcional** (item **3**): criar 4 páginas reais com conteúdo:
  - `/sobre`, `/termos`, `/privacidade`, `/contato` (texto placeholder redigido em PT-BR).
  - Toggle Claro/Escuro persistindo em `localStorage` (aplicar `.dark` no `<html>`).

## Grupo G — Compartilhar (Card amarelo "Curtiu?") (item 4)

- WhatsApp: abre `wa.me/?text=...` com convite pronto.
- Instagram: copia texto + toast.
- Copiar link: `navigator.clipboard.writeText(window.location.origin)`.

## Grupo H — Domínio (item 16)

- Após publicar, oriento a comprar/conectar domínio próprio via Project Settings → Domains. (Não faço no plano — precisa da sua ação e escolha do nome.)

## Grupo I — SEO / produção

- Adicionar `<h1>` visível na home.
- Criar `robots.txt` + `/sitemap.xml` (rota TanStack) listando `/`, `/ferramentas`, `/sobre`, `/termos`, `/privacidade`, `/contato`.
- Gerar favicon + og:image (1200×630) da marca.
- `head()` único por rota (title/description/og).

## Sugestões IA (aceitas do seu texto)

- **Card compartilhável estilo meme** (Sugestão 1): gera imagem PNG server-side com a frase traduzida sobre fundo colorido + "giriafacil.com.br". Fica para uma segunda fase (depende do estilo visual escolhido).
- **Modelo conceito→variações** (Sugestão 2): já contemplado no schema de `translations` (uma linha por par sotaque).
- **Modo "Ver em todo Brasil"** (Sugestão 3): botão extra no tradutor que roda todos os sotaques de uma vez e mostra em grid. Fica junto do Grupo C.

## Ordem de execução proposta

1. Migração Cloud (Grupo A) + seed.
2. Header/Footer + rotas novas (F, 4 páginas do footer).
3. Dicionário dinâmico (B).
4. Tradutor com cache + IA + modos + rate-limit (C).
5. Sugestões cidade/estado (E).
6. Votação renomeada (D).
7. Compartilhamento (G).
8. SEO + favicon + og:image (I).
9. Publish → você conecta o domínio (H).

## Decisões que preciso confirmar antes de começar

1. **Modos extras do tradutor** (Delivery / Banco / Rolê / Sarcástico / Formal / Caótico): aceito, ou quer só um subconjunto?
2. **Limite diário de traduções**: sugiro **20/dia por dispositivo anônimo**. Serve?
3. **Seed do dicionário**: começo com ~40 gírias (10 por região macro). Ok?
4. **Card meme compartilhável** (Sugestão IA 1): entra nessa rodada ou fica para depois?
5. **Textos institucionais** (Sobre/Termos/Privacidade/Contato): escrevo placeholders em PT-BR, você revisa depois — ok?

Responda com "pode ir" (ou ajustes) que eu executo em sequência.