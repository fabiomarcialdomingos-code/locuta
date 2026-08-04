# Plano — Corrigir carregamento de cidades na página Sugestões

## Diagnóstico (confirmado)

O campo "Cidade" já tenta carregar as cidades do estado escolhido, buscando a lista direto no serviço público do IBGE **pelo navegador**. Testei essa chamada dentro do preview e ela falha (`Failed to fetch`) — o navegador bloqueia a requisição para o domínio externo do IBGE.

Resultado prático: ao escolher o estado, a busca quebra silenciosamente, a lista fica vazia e o campo continua mostrando só "Selecione a cidade", sem opções e sem mensagem de erro.

## Correção

Parar de chamar o IBGE pelo navegador e passar a servir a lista pelo próprio site.

1. **Buscar as cidades pelo servidor do site.** Crio uma função de servidor que consulta o IBGE e devolve apenas os nomes das cidades do estado pedido. Como a chamada sai do servidor, o bloqueio do navegador deixa de existir.
2. **Cache** por estado (memória do servidor + cache do React Query no cliente), para não repetir a consulta a cada troca.
3. **Plano B automático**: se o IBGE estiver fora do ar, o campo Cidade vira campo de texto livre com aviso discreto ("não foi possível carregar a lista, digite a cidade"). O formulário nunca trava.
4. **Estados visuais corretos** no campo Cidade:
   - sem estado escolhido → desabilitado, "Selecione o estado primeiro"
   - carregando → "Carregando cidades…"
   - carregado → lista completa em ordem alfabética
   - erro → campo de texto livre + aviso
5. **Limpeza** da cidade ao trocar o estado (já existe, mantenho).

## Detalhes técnicos

- Nova função `getCitiesByUf` em `src/lib/locations.functions.ts` (`createServerFn`, valida a UF com Zod contra as 27 UFs, consulta o IBGE e retorna `string[]` ordenado). Helpers ficam em `locations.server.ts`.
- `SuggestionsSection.tsx`: o `useQuery` `ibge-cities` passa a chamar essa função em vez do `fetch` direto, com tratamento de erro e fallback para input de texto.
- Sem mudanças no banco — `city` e `state_uf` já existem e continuam sendo gravados igual.

## Validação

Abro `/sugestoes` no navegador de teste, seleciono SP, BA e AC, confirmo a lista de cidades preenchida em cada um e envio uma sugestão verificando que cidade e UF são gravadas.
