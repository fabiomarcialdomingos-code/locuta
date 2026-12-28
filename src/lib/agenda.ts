import type { PerguntaFala, Uf } from "./falares";

/** Tipos de conteúdo programado, um registro por dia (enquete: por semana; teste: por mês). */
export type Tipo = "pergunta" | "desafio" | "piada" | "enquete" | "teste";

export type PerguntaDoDia = PerguntaFala & {
  /** "fala": como você chama isto. "palavra": você usa esta palavra. */
  tipo: "fala" | "palavra";
  /** Segunda etapa: de onde é a palavra. */
  palpite: { palavra: string; opcoes: Uf[]; certa: Uf; ufs: Uf[] };
  significado: string | null;
  exemplo: string | null;
};

export type Desafio = {
  id: string;
  pergunta: string;
  frase: string;
  opcoes: string[];
  correta: string;
  explicacao: string;
};

export type Piada = { texto: string };
export type Enquete = { pergunta: string; opcoes: string[] };
export type Teste = { edicao: string; perguntas: PerguntaFala[] };

export type Conteudo = {
  pergunta: PerguntaDoDia;
  desafio: Desafio;
  piada: Piada;
  enquete: Enquete;
  teste: Teste;
};

export type Agenda = { [K in Tipo]: Record<string, Conteudo[K]> };

/**
 * Procura o conteúdo do dia. Fora do período programado, repete o mesmo dia do
 * calendário, para o site nunca ficar vazio.
 */
export function doDia<T>(mapa: Record<string, T>, dia: string): T | null {
  if (mapa[dia]) return mapa[dia];
  const dias = Object.keys(mapa).sort();
  if (dias.length === 0) return null;
  const alvo = dia.slice(5);
  let achado: string | null = null;
  for (const d of dias) if (d.startsWith("2027") && d.slice(5) <= alvo) achado = d;
  return mapa[achado ?? dias[dias.length - 1]!] ?? null;
}
