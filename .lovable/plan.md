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
- Acesso via senha definida em variável de ambiente (`ADMIN_PASSWORD`) — você me informa a senha ou eu gero uma e guardo no secrets.
- Todas as operações no banco serão feitas por `createServerFn` usando `supabaseAdmin` (service role).
- Nenhum dado sensível de admin será exposto no client.

## Entregáveis

- Rota `/admin` com login por senha.
- CRUD completo para `dictionary_words`, `jokes`, `daily_polls`.
- Tela de moderação de `suggestions`.
- Importador em lote (CSV/JSON) para `dictionary_words` e `jokes`.
- Link discreto no footer tipo "Admin" (opcional — pode ficar oculto também).

## Decisões que preciso confirmar

1. **Senha de admin**: você quer definir uma senha agora ou prefere que eu gere uma automática e guarde nos secrets?
2. **Rota de acesso**: `/admin` está bom ou prefere outro caminho (ex: `/gestao`, `/painel`)?
3. **Importador em lote**: precisa já nesta primeira versão ou pode ficar para depois?
4. **Moderação de sugestões**: quer poder editar a sugestão antes de aprovar (ex: corrigir ortografia) ou só aprovar/rejeitar?

Responda com "pode ir" (ou ajustes) que eu implemento o painel.