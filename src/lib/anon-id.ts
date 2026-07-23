const KEY = "giria_anon_id";

export function getAnonId(): string {
  if (typeof window === "undefined") return "ssr-placeholder";
  let id = window.localStorage.getItem(KEY);
  if (!id) {
    id = crypto.randomUUID();
    window.localStorage.setItem(KEY, id);
  }
  return id;
}

export const TODAY_POLL = {
  question: 'Como você chama "amigo"?',
  options: ["Mano", "Mermão", "Meu rei", "Tchê"] as const,
};

export const TODAY_INTERACTION_PROMPT =
  'Como você fala "pessoa chata" na sua região?';
