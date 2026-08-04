# Plano — Corrigir carregamento de cidades na página Sugestões

## Diagnóstico (confirmado)

O campo "Cidade" já está programado para carregar as cidades do estado escolhido, buscando a lista direto no serviço público do IBGE pelo navegador. Testei essa chamada dentro do preview e ela **falha** (`Failed to fetch`) — o navegador bloqueia a requisição para o domínio externo do IBGE.

Resultado prático: ao escolher o estado, a busca falha silenciosamente, a lista fica vazia e o campo continua mostrando apenas "Selecione a cidade", sem nenhuma opção e sem mensagem de erro.

## Correção proposta

Parar de chamar o IBGE direto do navegador e passar a servir a lista pelo próprio site.

1. **Buscar as cidades pelo servidor do site**, não pelo navegador. Crio uma função de servidor que consulta o IBGE e devolve apenas os nomes das cidades do estado pedido. Como a chamada sai do servidor (mesma origem para o navegador), o bloqueio deixa de existir.
2. **Cache** do resultado por estado (em memória no servidor + cache do React Query no cliente), para não repetir a consulta a cada troca de estado.
3. **Plano B embutido**: se o IBGE estiver fora do ar ou demorar, o campo Cidade vira automaticamente um campo de texto livre, com aviso discreto ("não foi possível carregar a lista, digite a cidade"). Assim o formulário nunca trava.
4. **Estados visuais corretos** no campo Cidade:
   - sem estado escolhido → desabilitado, "Selecione o estado primeiro"
   - carregando → "Carregando cidades..." com indicador
   - carregado → lista completa ordenada alfabeticamente
   - erro → campo de texto livre + aviso
5. **Limpeza** da cidade sempre que o estado mudar (já existe, mantenho).

## Detalhes técnicos

- Nova função `getCitiesByUf` em `src/lib/locations.functions.ts` (`createServerFn`, valida a UF contra a lista das 27 UFs com Zod, chama a API do IBGE e retorna `string[]` ordenado).
- `SuggestionsSection.tsx`: o `useQuery` de `ibge-cities` passa a chamar essa função em vez do `fetch` direto; adiciono tratamento de erro com fallback para input de texto.
- Sem mudança de banco de dados — os campos `city` e `state_uf` da tabela de sugestões já existem e continuam sendo gravados igual.

## Validação

Depois de implementar, abro a página `/sugestoes` no navegador de teste, seleciono alguns estados (SP, BA, AC) e confirmo que a lista de cidades aparece preenchida e que o envio da sugestão grava cidade e UF corretamente.
