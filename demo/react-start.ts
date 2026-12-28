/** Na demonstração não há servidor: as funções rodam no próprio navegador. */
type Fn = (ctx: { data: unknown }) => unknown;

export function createServerFn() {
  let validar = (d: unknown) => d;
  const b = {
    inputValidator(v: (d: unknown) => unknown) {
      validar = v;
      return b;
    },
    handler:
      (h: Fn) =>
      async (o: { data?: unknown } = {}) =>
        h({ data: validar(o.data) }),
  };
  return b;
}
export const useServerFn = <T>(f: T) => f;
