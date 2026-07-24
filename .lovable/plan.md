# O que falta para o GíriaFácil estar 100% pronto para produção

## 1. Backend / IA — ainda não implementados
- **Tradutor de frases (IA)**: hoje o card é só UI. Ligar ao Lovable AI Gateway (Gemini) via `createServerFn` para traduzir entre sotaques (Carioca, Mineirês, Nordestino, Gaúcho, Paulista).
- **Feed de piadas dinâmico**: atualmente as piadas são hardcoded no `FeedSection`. Criar tabela `jokes` (texto, autor, dia, região) + seed inicial, e trocar o array fixo por query real.
- **Ranking do dia**: hoje é mockado. Derivar do `poll_votes` + `interactions` (contagem por região/anon_id) via view ou server function.
- **Moderação de sugestões**: `suggestions.status` existe mas não há fluxo para aprovar/rejeitar nem promover para o dicionário.
- **Dicionário persistente**: as 4 palavras são hardcoded. Criar tabela `dictionary_words` alimentada pelas sugestões aprovadas; curtidas hoje só vivem em `useState`.

## 2. Autenticação e identidade
- Hoje tudo usa `anon_id` em localStorage — funciona, mas "Gíria Lover / Nível 5 / sequência 12" no header são valores fake.
- Decisão pendente: manter 100% anônimo (e remover os stats fake do header) OU adicionar login (Google via Lovable) com perfil real, sequência de dias e nível.

## 3. Segurança / dados
- Rodar `security--run_security_scan` e resolver findings críticos antes de publicar.
- Revisar rate-limit de INSERT em `poll_votes`, `interactions`, `suggestions` (hoje qualquer um pode floodar via anon_id trocado). Adicionar índice único ou trigger que limite N inserts/dia por `anon_id`.
- Sanitizar texto exibido (piadas, sugestões, respostas) — hoje entra direto no DOM como texto React, o que é seguro, mas confirmar que não há `dangerouslySetInnerHTML`.

## 4. Qualidade de código
- 12 erros de Prettier apontados na análise anterior ainda não corrigidos (`bun run lint`).
- Acessibilidade: labels/ids faltando em alguns inputs, `type="button"` faltando em alguns botões dentro de forms.
- Componentizar valores hardcoded (cores de região, listas de sotaques) em constantes compartilhadas.

## 5. SEO / metadata / PWA
- `og:image` ausente — gerar imagem social (1200×630) e apontar em `__root.tsx` + `index.tsx`.
- `favicon.ico` genérico do template — trocar por ícone da marca.
- Adicionar `robots.txt` e `sitemap.xml`.
- Opcional: manifest + ícones para instalar como PWA no celular.

## 6. Verificações finais antes do Publish
- `bun run build` limpo.
- Teste manual (ou Playwright) de cada aba: votar, enviar interação, buscar gíria, enviar sugestão, compartilhar.
- Rodar SEO scan (`seo_chat--trigger_scan`) e corrigir findings.
- Definir visibilidade de publish (público) e slug final do domínio Lovable; opcionalmente conectar domínio próprio.

---

## Sugestão de ordem de execução
1. Tradutor IA + feed/dicionário dinâmicos (maior valor percebido).
2. Decidir auth vs. anônimo e ajustar header.
3. Rate-limit + security scan.
4. Lint + a11y + og:image + favicon.
5. Publish.

Me diga por onde quer começar (ou "faz tudo na ordem acima") que eu monto o plano detalhado da próxima etapa.