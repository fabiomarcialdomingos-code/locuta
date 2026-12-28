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

const INTERACTION_PROMPTS = [
  'Como você fala "pessoa chata" na sua região?',
  'Como você chama uma "bagunça" ou "farra" boa?',
  'Qual gíria você usa pra dizer que algo é "muito bom"?',
  'Como se fala "furar a fila" na sua terra?',
  'Como você chama "chinelo de dedo" aí na sua região?',
  'Qual gíria você usa pra "ir embora correndo"?',
  'Como se diz "sem noção" ou "abusado" no seu estado?',
  'Qual palavra você usa pra "conversa fiada"?',
  'Como se chama "pão francês" na sua cidade?',
  'Qual gíria pra dizer que alguém é "engraçado"?',
  'Como você chama uma pessoa "convencida demais"?',
  'Qual gíria você usa quando está "sem grana"?',
  'Como se fala "molecagem" de criança na sua região?',
  'Qual expressão você usa pra dizer "com certeza"?',
] as const;

/** Rotaciona pelas perguntas fixas por dia, no mesmo padrão usado pelas piadas em FeedSection. */
export function getTodayInteractionPrompt(): string {
  const dayIndex = Math.floor(Date.parse(new Date().toISOString().slice(0, 10)) / 86_400_000);
  return INTERACTION_PROMPTS[dayIndex % INTERACTION_PROMPTS.length]!;
}
