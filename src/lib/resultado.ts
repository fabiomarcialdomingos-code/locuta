import { AREAS, type AreaId, type Resultado, type Uf } from "./falares";

/** Resultado do teste guardado no navegador da pessoa. */
export type Guardado = Resultado & {
  edicao: string;
  registro: string | null;
  ufReal: Uf | null;
};

const CHAVE = "locuta_teste";

export function lerResultado(): Guardado | null {
  try {
    return JSON.parse(localStorage.getItem(CHAVE) ?? "null") as Guardado | null;
  } catch {
    return null;
  }
}

export function guardarResultado(r: Guardado | null) {
  try {
    if (r) localStorage.setItem(CHAVE, JSON.stringify(r));
    else localStorage.removeItem(CHAVE);
  } catch {
    // Navegação privada: o resultado fica só nesta tela.
  }
}

export const area = (id: string) => AREAS.find((a) => a.id === id) ?? null;

/** Frase de cada área, usada no resultado e no cartão. */
export const FRASE_AREA: Record<AreaId, string> = {
  amazonia: "Tem igarapé, carapanã e açaí de verdade no seu vocabulário.",
  "meio-norte": "Para você, tudo é bem ali. Mesmo quando não é.",
  "ceara-potiguar": "Sua fala tem vento, graça e uma ruma de palavra boa.",
  "nordeste-leste": "Sua fala é arretada e ninguém precisa traduzir, visse?",
  "bahia-sergipe": "Sua fala tem dendê, calma e um oxe no lugar certo.",
  minas: "Uai, esse trem do seu sotaque não engana ninguém.",
  "centro-oeste": "Sua fala tem cerrado, pequi e um pé na estrada.",
  "rio-espirito-santo": "Sua fala tem maresia, ginga e um biscoito na mão.",
  "sao-paulo": "Meu, sua fala para no farol e pede um pingado.",
  "parana-santa-catarina": "Sua fala leva penal na mochila e segue reto toda vida.",
  "rio-grande-do-sul": "Bah, sua fala já vem com a cuia pronta.",
};
