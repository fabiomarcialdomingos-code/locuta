import { somarDias } from "./dia";

/** O que a pessoa já fez hoje e há quantos dias seguidos, guardado no navegador. */
export type Jogada<T> = { dia: string; seguidos: number; dados: T };

type Jogo = "pergunta" | "desafio";
const chave = (jogo: Jogo) => `locuta_${jogo}`;

export function lerJogada<T>(jogo: Jogo): Jogada<T> | null {
  try {
    return JSON.parse(localStorage.getItem(chave(jogo)) ?? "null") as Jogada<T> | null;
  } catch {
    return null;
  }
}

/** Sequência que a pessoa tem hoje: zera quando ela pula um dia. */
export function sequencia(j: Jogada<unknown> | null, hoje: string): number {
  return j && (j.dia === hoje || j.dia === somarDias(hoje, -1)) ? j.seguidos : 0;
}

export function salvarJogada<T>(jogo: Jogo, hoje: string, dados: T): Jogada<T> {
  const antes = lerJogada<T>(jogo);
  const seguidos = antes?.dia === hoje ? antes.seguidos : sequencia(antes, hoje) + 1;
  const nova = { dia: hoje, seguidos, dados };
  try {
    localStorage.setItem(chave(jogo), JSON.stringify(nova));
  } catch {
    // Sem espaço ou navegação privada: a rodada vale só nesta tela.
  }
  return nova;
}
