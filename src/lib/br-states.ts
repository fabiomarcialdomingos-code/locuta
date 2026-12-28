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

const NO = ["AC", "AP", "AM", "CE", "DF", "ES", "MA", "PA", "PR", "PI", "RJ", "RN", "RS", "TO"];
const NA = ["BA", "PB"];

/** "na Bahia", "no Ceará", "em Goiás". */
export function noEstado(uf: string): string {
  const nome = BR_STATES.find((s) => s.uf === uf)?.name ?? "";
  return `${NO.includes(uf) ? "no" : NA.includes(uf) ? "na" : "em"} ${nome}`;
}

export const SOTAQUES = [
  // Norte
  { id: "acre", label: "Acreês", uf: "AC", emoji: "🌳" },
  { id: "rondonia", label: "Rondoniês", uf: "RO", emoji: "🌳" },
  { id: "amazonas", label: "Amazonês", uf: "AM", emoji: "🌳" },
  { id: "para", label: "Paraensês", uf: "PA", emoji: "🐟" },
  { id: "amapa", label: "Amapaês", uf: "AP", emoji: "🌿" },
  { id: "tocantins", label: "Tocantinês", uf: "TO", emoji: "🌊" },
  // Nordeste
  { id: "maranhao", label: "Maranhensês", uf: "MA", emoji: "🌴" },
  { id: "piaui", label: "Piauiês", uf: "PI", emoji: "🌵" },
  { id: "ceara", label: "Cearensês", uf: "CE", emoji: "🌵" },
  { id: "rio-grande-do-norte", label: "Potiguarês", uf: "RN", emoji: "🦀" },
  { id: "paraiba", label: "Paraibês", uf: "PB", emoji: "🏖️" },
  { id: "pernambuco", label: "Pernambuquês", uf: "PE", emoji: "🦀" },
  { id: "alagoas", label: "Alagoanês", uf: "AL", emoji: "🌊" },
  { id: "sergipe", label: "Sergipanês", uf: "SE", emoji: "🌴" },
  { id: "baianes", label: "Baianês", uf: "BA", emoji: "🌴" },
  // Centro-Oeste
  { id: "mato-grosso", label: "Mato-Grossês", uf: "MT", emoji: "🌾" },
  { id: "mato-grosso-do-sul", label: "Sul-Mato-Grossês", uf: "MS", emoji: "🐄" },
  { id: "goias", label: "Goianês", uf: "GO", emoji: "🌾" },
  { id: "brasilia", label: "Brasilianês", uf: "DF", emoji: "🏛️" },
  // Sudeste
  { id: "paulista", label: "Paulistês", uf: "SP", emoji: "🏙️" },
  { id: "carioca", label: "Carioquês", uf: "RJ", emoji: "🏖️" },
  { id: "fluminense", label: "Fluminensês", uf: "RJ", emoji: "🏖️" },
  { id: "mineires", label: "Mineirês", uf: "MG", emoji: "⛰️" },
  { id: "capixaba", label: "Capixabês", uf: "ES", emoji: "☕" },
  // Sul
  { id: "parana", label: "Paranaensês", uf: "PR", emoji: "🌲" },
  { id: "santa-catarina", label: "Catarinensês", uf: "SC", emoji: "❄️" },
  { id: "gaucho", label: "Gauchês", uf: "RS", emoji: "🤠" },
  // Geral (mantido por compatibilidade)
  { id: "nordestino", label: "Nordestês", uf: "NE", emoji: "🌵" },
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
