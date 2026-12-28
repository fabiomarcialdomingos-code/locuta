const KEY = "giria_anon_id";
let naMemoria: string | null = null;

/** Identificador aleatório do navegador, só para não contar a mesma pessoa duas vezes. */
export function getAnonId(): string {
  if (typeof window === "undefined") return "ssr-placeholder";
  try {
    let id = window.localStorage.getItem(KEY);
    if (!id) {
      id = crypto.randomUUID();
      window.localStorage.setItem(KEY, id);
    }
    return id;
  } catch {
    // Armazenamento bloqueado: vale enquanto a página estiver aberta.
    return (naMemoria ??= crypto.randomUUID());
  }
}
