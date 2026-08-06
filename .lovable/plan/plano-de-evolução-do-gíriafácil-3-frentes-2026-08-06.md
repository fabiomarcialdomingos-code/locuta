# Plano de evolução do GíriaFácil — 3 frentes

## Objetivo
Transformar o GíriaFácil de "caixa de ferramentas de gírias" em **plataforma de cultura brasileira**, com motivos recorrentes de visita, conteúdo altamente compartilhável e forte presença em SEO regional.

## Ajuste transversal: enquetes semanais
Mudar a votação de diária para semanal. As 137 enquetes já cadastradas passam a durar 137 semanas (~2 anos e 7 meses), alinhando o gargalo de conteúdo com o feed de piadas.

- Alterar `FeedSection` para buscar a enquete pela semana corrente (segunda a domingo).
- Renomear interface de "Votação do dia" para "Votação da semana".
- Ajustar contagem de votos para valer por semana.

---

## Frente 1 — Cultura / Mapa interativo + SEO por estado

### O que será entregue
Uma nova página `/mapa` com um mapa interativo do Brasil onde cada estado é clicável e exibe as gírias cadastradas daquela região, com origem, significado e exemplo.

### Por que isso é diferente
- Nenhum concorrente visualiza gírias em mapa.
- Gera dezenas de páginas indexáveis por estado ("gírias de Minas Gerais", "expressões baianas", etc.).
- Toca no orgulho regional, aumentando tempo de sessão e compartilhamento.

### Entregáveis técnicos
- Nova tabela `state_slang_highlights` ou reaproveitar `dictionary_words` com índice por `region`/`state_uf`.
- Rota `/mapa` com componente `MapSection`.
- Mapa SVG interativo dos estados brasileiros (sem dependência externa pesada).
- Cards laterais com gírias filtradas por estado selecionado.
- Head SEO por estado selecionado via query param ou rota dinâmica `/mapa/$uf`.

### Banco de dados
- Garantir que todas as gírias tenham `state_uf` preenchido.
- Criar índice em `dictionary_words(state_uf)`.

---

## Frente 2 — Jogo / Retenção: "Desafio do Sotaque"

### O que será entregue
Um quiz diário onde o usuário descobre de qual estado vem uma gíria. Acertos geram pontos, sequências geram bônus e resultados são compartilháveis.

### Por que prende atenção
- Retorno diário igual a jogos como Wordle.
- Compartilhamento natural: "Acertei em 2 tentativas!".
- Usa as 300 gírias já cadastradas, sem custo de conteúdo novo.

### Entregáveis técnicos
- Nova tabela `daily_challenges` com: `day`, `word_id`, `hint`, `max_attempts`.
- Rota `/desafio`.
- Componente `ChallengeSection` com:
  - 1 gíria por dia.
  - 3 tentativas.
  - Teclado de estados brasileiros.
  - Feedback visual (acerto/erro/proximidade).
  - Tela de resultado com botão de compartilhar.
- Armazenar progresso do usuário anônimo em `localStorage`.

### Gamificação leve
- Sequência de dias jogados (streak).
- Ranking anônimo de maiores sequências (tabela `challenge_streaks`).

---

## Frente 3 — Viralização social / Comparador + cards automáticos

### O que será entregue
- **Comparador de sotaques**: usuário digita uma frase e vê a tradução lado a lado em 3 sotaques diferentes.
- **Cards sociais**: botão em cada gíria/piada para gerar uma imagem bonita pronta para Instagram/TikTok.

### Por que viraliza
- Comparador é visual e engraçado — pessoas compartilham prints.
- Cards geram propaganda orgânica a cada compartilhamento.

### Entregáveis técnicos
- Nova rota `/comparar`.
- Componente `CompareSection` com:
  - Input de frase.
  - Seletor de 3 sotaques.
  - Chamada à IA para traduzir cada uma.
  - Layout lado a lado tipo "antes/depois".
- Gerador de imagem (`html-to-image` ou canvas) para cards em:
  - Página de cada gíria (quando houver).
  - Piadas do dia.
  - Resultado do comparador.
- Botões de compartilhamento nativo (`navigator.share`) e download.

---

## Novas rotas

```text
/              -> Feed (já existe)
/tradutor      -> Tradutor (já existe)
/dicionario    -> Dicionário (já existe)
/sugestoes     -> Sugestões (já existe)
/mapa          -> Mapa interativo (novo)
/mapa/$uf      -> Mapa com estado selecionado (novo)
/desafio       -> Quiz diário (novo)
/comparar      -> Comparador de sotaques (novo)
```

---

## Banco de dados — mudanças necessárias

1. **Enquetes semanais**
   - Alterar lógica de leitura em `FeedSection`; nenhuma migração obrigatória, mas recomenda-se adicionar `week_start` em `daily_polls` para controle futuro.

2. **Desafio do Sotaque**
   - Criar `daily_challenges`.
   - Criar `challenge_streaks`.

3. **Mapa**
   - Garantir preenchimento de `state_uf` em `dictionary_words`.
   - Criar índice em `dictionary_words(state_uf)`.

4. **Comparador**
   - Reaproveita tabela `translations`; nenhuma mudança estrutural.

---

## Cronograma sugerido

| Semana | Foco |
|--------|------|
| 1 | Enquetes semanais + ajustes no feed |
| 2 | Mapa interativo e SEO por estado |
| 3 | Desafio do Sotaque (quiz diário) |
| 4 | Comparador de sotaques |
| 5 | Cards sociais automáticos |
| 6 | Testes, ajustes mobile e lançamento |

---

## Métricas de sucesso

- Aumento de retorno diário (streak no quiz).
- Mais compartilhamentos orgânicos (cards + comparador).
- Tráfego orgânico por estado (páginas `/mapa/$uf`).
- Tempo médio de sessão aumentado.

---

## Próximo passo
Aprovar este plano para começar pela implementação do ajuste transversal (enquetes semanais) e da Frente 1 (mapa interativo).