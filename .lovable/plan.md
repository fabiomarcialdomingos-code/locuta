# Plano: Análise de código da interface GíriaFácil

## Objetivo
Revisar o código React + Tailwind v4 criado para a interface GíriaFácil, identificando pontos fortes, problemas estruturais, inconsistências visuais e oportunidades de melhoria. A análise cobre todos os componentes da página (Header, Feed, Tradutor, Dicionário, Sugestões, ShareBanner e Footer).

## Escopo
- Componentes em `src/components/giria/`
- Rota raiz `src/routes/index.tsx`
- Estilos globais `src/styles.css`
- Configuração de roteamento `src/router.tsx` e `src/routes/__root.tsx`

## Critérios de análise

### 1. Estrutura e organização
- Separação de responsabilidades entre componentes.
- Reuso de código e repetição desnecessária.
- Uso adequado de props e estado local.

### 2. Padrões React
- Uso correto de hooks.
- Evitar re-renderizações desnecessárias.
- Componentização lógica.

### 3. Tailwind v4 e tokens de design
- Uso das cores/tipografia definidas em `src/styles.css`.
- Evitar valores hardcoded (cores hex, tamanhos fixos fora do padrão).
- Classes responsivas e mobile-first.

### 4. Responsividade
- Comportamento em mobile, tablet e desktop.
- Uso de `hidden`, `flex`, `grid` e breakpoints.
- Elementos que podem quebrar em telas pequenas.

### 5. Acessibilidade (a11y)
- Uso de tags semânticas (`header`, `main`, `section`, `nav`).
- Botões e inputs com labels/aria adequados.
- Contraste de cores.
- Foco visível e navegação por teclado.

### 6. Performance
- Uso de listas sem `key` ou com índices como key.
- Imagens/ícones desnecessários.
- Código morto ou imports não utilizados.

### 7. Consistência visual
- Alinhamento com a imagem de referência.
- Espaçamentos, bordas, sombras e tipografia uniformes.
- Estados ativos/hover/foco consistentes.

## Entregáveis
1. Relatório escrito com achados por categoria.
2. Lista priorizada de ajustes (crítico / médio / baixo).
3. Sugestões concretas de refatoração, com exemplos de código quando relevante.

## Não está no escopo
- Alterar arquivos de backend.
- Adicionar novas funcionalidades.
- Realizar deploy ou publicação.

## Próximos passos
Após aprovação do plano, executo a análise e entrego o relatório completo.