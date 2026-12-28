/**
 * Regras do teste de sotaque e da pergunta do dia. Tudo aqui é cálculo puro:
 * nada de banco nem de tela, para poder ser testado sozinho.
 */

export type Uf =
  | "AC"
  | "AL"
  | "AM"
  | "AP"
  | "BA"
  | "CE"
  | "DF"
  | "ES"
  | "GO"
  | "MA"
  | "MG"
  | "MS"
  | "MT"
  | "PA"
  | "PB"
  | "PE"
  | "PI"
  | "PR"
  | "RJ"
  | "RN"
  | "RO"
  | "RR"
  | "RS"
  | "SC"
  | "SE"
  | "SP"
  | "TO";

/** População por estado em milhões (Censo 2022, arredondada). */
export const POPULACAO: Record<Uf, number> = {
  SP: 44.4,
  MG: 20.5,
  RJ: 16.1,
  BA: 14.1,
  PR: 11.4,
  RS: 10.9,
  PE: 9.1,
  CE: 8.8,
  PA: 8.1,
  SC: 7.6,
  GO: 7.1,
  MA: 6.8,
  PB: 4,
  AM: 3.9,
  ES: 3.8,
  MT: 3.7,
  RN: 3.3,
  PI: 3.3,
  AL: 3.1,
  DF: 2.8,
  MS: 2.8,
  SE: 2.2,
  RO: 1.6,
  TO: 1.5,
  AC: 0.8,
  AP: 0.7,
  RR: 0.6,
};

export const UFS = Object.keys(POPULACAO) as Uf[];

export type Opcao = {
  texto: string;
  /** Peso por estado, de 0 a 100. */
  uf: Partial<Record<Uf, number>>;
  /** Usada no país todo. */
  geral?: boolean;
};

export type PerguntaFala = {
  id: string;
  pergunta: string;
  opcoes: Opcao[];
  nota: string | null;
  /** Apoiada em pesquisa linguística publicada (ALiB). */
  pesquisa: boolean;
};

export const AREAS = [
  {
    id: "amazonia",
    nome: "Amazônia",
    origem: "da Amazônia",
    ufs: ["AC", "AM", "AP", "PA", "RO", "RR"],
  },
  {
    id: "meio-norte",
    nome: "Maranhão e Piauí",
    origem: "do Maranhão e do Piauí",
    ufs: ["MA", "PI"],
  },
  {
    id: "ceara-potiguar",
    nome: "Ceará e Rio Grande do Norte",
    origem: "do Ceará e do Rio Grande do Norte",
    ufs: ["CE", "RN"],
  },
  {
    id: "nordeste-leste",
    nome: "Paraíba, Pernambuco e Alagoas",
    origem: "da Paraíba, de Pernambuco e de Alagoas",
    ufs: ["PB", "PE", "AL"],
  },
  {
    id: "bahia-sergipe",
    nome: "Bahia e Sergipe",
    origem: "da Bahia e de Sergipe",
    ufs: ["BA", "SE"],
  },
  { id: "minas", nome: "Minas Gerais", origem: "de Minas Gerais", ufs: ["MG"] },
  {
    id: "centro-oeste",
    nome: "Centro-Oeste e Tocantins",
    origem: "do Centro-Oeste e do Tocantins",
    ufs: ["GO", "DF", "MT", "MS", "TO"],
  },
  {
    id: "rio-espirito-santo",
    nome: "Rio de Janeiro e Espírito Santo",
    origem: "do Rio de Janeiro e do Espírito Santo",
    ufs: ["RJ", "ES"],
  },
  { id: "sao-paulo", nome: "São Paulo", origem: "de São Paulo", ufs: ["SP"] },
  {
    id: "parana-santa-catarina",
    nome: "Paraná e Santa Catarina",
    origem: "do Paraná e de Santa Catarina",
    ufs: ["PR", "SC"],
  },
  {
    id: "rio-grande-do-sul",
    nome: "Rio Grande do Sul",
    origem: "do Rio Grande do Sul",
    ufs: ["RS"],
  },
] as const satisfies readonly { id: string; nome: string; origem: string; ufs: readonly Uf[] }[];

export type AreaId = (typeof AREAS)[number]["id"];

export function areaDoEstado(uf: string) {
  return AREAS.find((a) => (a.ufs as readonly string[]).includes(uf)) ?? null;
}

const BASE = 4;

/** O estado tem alguma opção marcada, ou depende só das usadas no país todo? */
export function temDado(opcoes: Opcao[], uf: Uf): boolean {
  return opcoes.some((o) => o.geral || (o.uf[uf] ?? 0) >= 40);
}

function chancesDiretas(opcoes: Opcao[], uf: Uf): number[] {
  const temLocal = opcoes.some((o) => !o.geral && (o.uf[uf] ?? 0) >= 40);
  const pesos = opcoes.map((o) => (o.geral ? (temLocal ? 30 : 60) : (o.uf[uf] ?? BASE)));
  const soma = pesos.reduce((a, b) => a + b, 0);
  return pesos.map((p) => p / soma);
}

/**
 * Chance estimada de alguém do estado escolher cada opção (soma 1). Sem dado do
 * estado, usa a média dos vizinhos de área e, em último caso, a do país.
 */
export function chances(opcoes: Opcao[], uf: Uf): number[] {
  if (temDado(opcoes, uf)) return chancesDiretas(opcoes, uf);
  const vizinhos = (areaDoEstado(uf)?.ufs ?? []).filter((u) => temDado(opcoes, u));
  const base = vizinhos.length ? vizinhos : UFS.filter((u) => temDado(opcoes, u));
  if (base.length === 0) return opcoes.map(() => 1 / opcoes.length);
  const listas = base.map((u) => chancesDiretas(opcoes, u));
  return opcoes.map((_, i) => listas.reduce((s, l) => s + l[i]!, 0) / listas.length);
}

/** Parcela estimada do país (0 a 1) que escolheria cada opção. */
export function parcelaNacional(opcoes: Opcao[]): number[] {
  const total = UFS.reduce((s, uf) => s + POPULACAO[uf], 0);
  const soma = opcoes.map(() => 0);
  for (const uf of UFS) chances(opcoes, uf).forEach((c, i) => (soma[i]! += c * POPULACAO[uf]));
  return soma.map((s) => s / total);
}

export type Raridade = "comum" | "regional" | "rara";

export function raridade(parcela: number): Raridade {
  if (parcela >= 0.3) return "comum";
  return parcela >= 0.1 ? "regional" : "rara";
}

export const ROTULO_RARIDADE: Record<Raridade, string> = {
  comum: "Comum no Brasil",
  regional: "Coisa de região",
  rara: "Joia rara",
};

export type Resultado = {
  areas: { id: AreaId; nome: string; origem: string }[];
  /** 0 a 1 por estado, para pintar o mapa. */
  calor: Record<Uf, number>;
};

/**
 * Recebe as respostas (índice da opção, ou null para "outra") e devolve as três
 * áreas mais próximas. Nunca crava um estado.
 */
export function calcular(perguntas: Pick<PerguntaFala, "opcoes">[], respostas: (number | null)[]) {
  const log = {} as Record<Uf, number>;
  // A população entra com peso pequeno: só desempata.
  for (const uf of UFS) log[uf] = 0.15 * Math.log(POPULACAO[uf]);
  perguntas.forEach((p, i) => {
    const r = respostas[i];
    if (r == null || !p.opcoes[r]) return;
    for (const uf of UFS) log[uf] += Math.log(chances(p.opcoes, uf)[r]!);
  });
  const max = Math.max(...UFS.map((uf) => log[uf]));
  // A divisão suaviza: as respostas não são independentes entre si.
  const calor = {} as Record<Uf, number>;
  for (const uf of UFS) calor[uf] = Math.exp((log[uf] - max) / 3);

  const areas = AREAS.map((a) => ({
    id: a.id,
    nome: a.nome,
    origem: a.origem,
    valor: Math.max(...a.ufs.map((uf) => calor[uf])),
  }))
    .sort((a, b) => b.valor - a.valor)
    .slice(0, 3)
    .map(({ id, nome, origem }) => ({
      id,
      nome,
      origem,
    }));
  return { areas, calor } satisfies Resultado;
}
