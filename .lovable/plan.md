# Plano — Acesso e gestão do banco de dados

## Situação atual

O projeto usa o **Lovable Cloud** como backend (Supabase gerenciado). As tabelas já existem e estão populadas:

- `dictionary_words` — gírias, significados, exemplos, UF/região e likes
- `jokes` — piadas para rotação diária
- `daily_polls` — enquetes agendadas por dia
- `suggestions` — sugestões enviadas pela comunidade
- `translations` / `translation_usage` — cache do tradutor e controle de uso

Você **não tem acesso direto ao dashboard do Supabase** (isso é proposital no Lovable Cloud). Portanto, a forma mais prática de você mesmo atualizar esse conteúdo é através de um **painel de administração dentro do próprio site**.

## Opções de acesso

| Opção | Prós | Contras |
|-------|------|---------|
| **A. Painel admin no site** (recomendado) | Você edita tudo pelo navegador, em qualquer lugar, sem código | Precisa de uma senha de admin (env var) |
| **B. Eu atualizo via migration/insert** | Rápido para mim fazer | Você depende de mim para cada alteração |
| **C. Importar CSV via script** | Bom para grandes volumes de uma vez | Requer preparar o arquivo e rodar no sandbox |

## Proposta — Painel de administração (`/admin`)

Criar uma rota protegida por senha de ambiente (`ADMIN_PASSWORD`) com as seguintes telas:

1. **Dashboard** — contadores: gírias, piadas, enquetes, sugestões pendentes.
2. **Gerenciar gírias** — listar, buscar, adicionar, editar e remover verbetes.
   - Campos: palavra, região, estado (UF), cidade, significado, exemplo, ativo/inativo.
3. **Gerenciar piadas** — listar, adicionar, editar, remover e marcar como ativa/inativa.
4. **Gerenciar enquetes** — listar por data, adicionar/editar pergunta e opções.
5. **Moderação de sugestões** — visualizar sugestões pendentes, aprovar ou rejeitar com um clique.
6. **Importação em lote** — textarea/colagem de múltiplas gírias/piadas no formato JSON ou CSV simples para inserção massiva.

## Segurança

- A rota `/admin` não aparecerá no header.
- Acesso por senha guardada com segurança no backend (`ADMIN_PASSWORD`). Assim que você aprovar o plano, abro um formulário seguro para você digitar a senha que quiser — ela nunca fica no código nem aparece no navegador.
- A comparação da senha é feita no servidor (timing-safe) e o desbloqueio fica numa sessão criptografada em cookie, então você não precisa digitar a cada página.
- Todas as operações no banco serão feitas por `createServerFn` usando `supabaseAdmin` (service role).

## Entregáveis

- Rota `/admin` com login por senha.
- CRUD completo para `dictionary_words`, `jokes`, `daily_polls`.
- Tela de moderação de `suggestions` (aprovar, rejeitar e editar antes de aprovar).
- Importador em lote (colar CSV/JSON) para `dictionary_words` e `jokes`.
- Sem link visível no site — acesso apenas digitando `/admin` na URL.

## Decisões restantes (posso assumir os padrões abaixo)

1. **Senha**: você digita a sua no formulário seguro logo após aprovar.
2. **Rota**: `/admin`.
3. **Importador em lote**: incluído já nesta versão.
4. **Moderação**: com edição antes de aprovar.


Responda com "pode ir" (ou ajustes) que eu implemento o painel.