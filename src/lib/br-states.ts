export const BR_STATES = [
  { uf: "AC", name: "Acre" },
  { uf: "AL", name: "Alagoas" },
  { uf: "AP", name: "Amapá" },
  { uf: "AM", name: "Amazonas" },
  { uf: "BA", name: "Bahia" },
  { uf: "CE", name: "Ceará" },
  { uf: "DF", name: "Distrito Federal" },
  { uf: "ES", name: "Espírito Santo" },
  { uf: "GO", name: "Goiás" },
  { uf: "MA", name: "Maranhão" },
  { uf: "MT", name: "Mato Grosso" },
  { uf: "MS", name: "Mato Grosso do Sul" },
  { uf: "MG", name: "Minas Gerais" },
  { uf: "PA", name: "Pará" },
  { uf: "PB", name: "Paraíba" },
  { uf: "PR", name: "Paraná" },
  { uf: "PE", name: "Pernambuco" },
  { uf: "PI", name: "Piauí" },
  { uf: "RJ", name: "Rio de Janeiro" },
  { uf: "RN", name: "Rio Grande do Norte" },
  { uf: "RS", name: "Rio Grande do Sul" },
  { uf: "RO", name: "Rondônia" },
  { uf: "RR", name: "Roraima" },
  { uf: "SC", name: "Santa Catarina" },
  { uf: "SP", name: "São Paulo" },
  { uf: "SE", name: "Sergipe" },
  { uf: "TO", name: "Tocantins" },
] as const;

export const SOTAQUES = [
  { id: "carioca", label: "Carioquês", uf: "RJ", emoji: "🏖️" },
  { id: "nordestino", label: "Nordestês", uf: "NE", emoji: "🌵" },
  { id: "mineires", label: "Mineirês", uf: "MG", emoji: "⛰️" },
  { id: "gaucho", label: "Gauchês", uf: "RS", emoji: "🤠" },
  { id: "paulista", label: "Paulistês", uf: "SP", emoji: "🏙️" },
  { id: "baianes", label: "Baianês", uf: "BA", emoji: "🌴" },
] as const;

export type SotaqueId = (typeof SOTAQUES)[number]["id"];

export const TRANSLATOR_MODES = [
  { id: "default", label: "Padrão", emoji: "💬" },
  { id: "delivery", label: "Delivery", emoji: "🍔" },
  { id: "banco", label: "Banco", emoji: "💜" },
  { id: "role", label: "Rolê", emoji: "🍺" },
  { id: "sarcastico", label: "Sarcástico", emoji: "😏" },
  { id: "formal", label: "Formal", emoji: "🤵" },
  { id: "caotico", label: "Caótico", emoji: "🤪" },
] as const;

export type TranslatorMode = (typeof TRANSLATOR_MODES)[number]["id"];

export const DAILY_TRANSLATION_LIMIT = 20;

export function normalizePhrase(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\w\s]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}
