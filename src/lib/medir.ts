/** Eventos do Google Analytics. Sem o código configurado, não faz nada. */
export type Evento =
  | "test_start"
  | "test_complete"
  | "test_feedback"
  | "share_click"
  | "card_arrival"
  | "daily_answer";

export function medir(evento: Evento, dados: Record<string, string | number | boolean> = {}) {
  if (typeof window === "undefined") return;
  const { gtag } = window as unknown as { gtag?: (...a: unknown[]) => void };
  gtag?.("event", evento, dados);
}

const CHAVE = "locuta_veio_de_cartao";

/** Marca que a visita começou em um link compartilhado por outra pessoa. */
export function marcarChegada(origem: string) {
  try {
    if (sessionStorage.getItem(CHAVE)) return;
    sessionStorage.setItem(CHAVE, origem);
  } catch {
    // Navegação privada: segue sem marcar.
  }
  medir("card_arrival", { origem });
}

export function veioDeCartao(): boolean {
  try {
    return Boolean(sessionStorage.getItem(CHAVE));
  } catch {
    return false;
  }
}
