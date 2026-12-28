/**
 * Monta a agenda de 2027 a partir dos textos em content/2027 e grava:
 *   src/content/agenda-2027.json  (enviado ao banco por scripts/carregar-banco.mjs
 *                                  e cópia de segurança que vai junto do site)
 *   src/content/palavras.json     (páginas das gírias)
 * Uso: bun scripts/gerar-agenda.ts
 */
import { readFileSync, writeFileSync } from "node:fs";
import type { Agenda, Desafio, PerguntaDoDia } from "../src/lib/agenda";
import { somarDias } from "../src/lib/dia";
import {
  AREAS,
  POPULACAO,
  UFS,
  areaDoEstado,
  parcelaNacional,
  type Opcao,
  type PerguntaFala,
  type Uf,
} from "../src/lib/falares";
import { slugDe } from "../src/lib/slug";
import { BR_STATES } from "../src/lib/br-states";

const ANO = "2027";
const DIAS = Array.from({ length: 365 }, (_, i) => somarDias(`${ANO}-01-01`, i));
const GRUPOS: Record<string, string> = {
  no: "AC AM AP PA RO RR",
  ne: "AL BA CE MA PB PE PI RN SE",
  co: "GO DF MT MS",
  sd: "SP RJ MG ES",
  su: "PR SC RS",
};
const nomeUf = (uf: string) => BR_STATES.find((s) => s.uf === uf)!.name;

function erro(msg: string): never {
  throw new Error(msg);
}

/** Sorteio com semente: rodar de novo dá sempre a mesma agenda. */
function sorteador(semente: number) {
  let s = semente;
  const rnd = () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return <T>(lista: readonly T[]): T[] => {
    const a = [...lista];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      [a[i], a[j]] = [a[j]!, a[i]!];
    }
    return a;
  };
}
const embaralhar = sorteador(2027);

function linhas(arquivo: string) {
  return readFileSync(new URL(`../content/2027/${arquivo}`, import.meta.url), "utf8")
    .split("\n")
    .filter((l) => l.trim() && !l.startsWith("#"));
}

function lerUfs(texto: string): Partial<Record<Uf, number>> {
  const r: Partial<Record<Uf, number>> = {};
  for (const t of texto.trim().split(/\s+/)) {
    const m = /^([A-Z]{2}|[a-z]{2})(\d+)?$/.exec(t) ?? erro(`UF estranha: "${t}" em "${texto}"`);
    for (const uf of (GRUPOS[m[1]!] ?? m[1]!).split(" ")) {
      if (!UFS.includes(uf as Uf)) erro(`UF desconhecida: ${uf} em "${texto}"`);
      r[uf as Uf] = Number(m[2] ?? 60);
    }
  }
  return r;
}

// ---------- Perguntas "como você chama" ----------
type Fala = PerguntaFala & { teste: boolean; data: string | null; alvo: string | null };
const falas: Fala[] = linhas("falas.txt").map((l) => {
  const [id, pergunta, ops, nota, resto] = l.split("|");
  // A nota pode faltar: nesse caso o último campo já são as marcas.
  const marcas = resto ?? (nota && /^[TF]*(@\d\d-\d\d)?$/.test(nota) ? nota : "");
  const textoNota = nota && nota !== marcas ? nota : null;
  const opcoes: Opcao[] = ops!.split(";").map((o) => {
    const i = o.lastIndexOf("=");
    const ufs = o.slice(i + 1).trim();
    const texto = o.slice(0, i).trim().replace(/^!/, "");
    return ufs === "*" ? { texto, uf: {}, geral: true } : { texto, uf: lerUfs(ufs) };
  });
  return {
    id: id!,
    pergunta: pergunta!,
    opcoes,
    nota: textoNota,
    pesquisa: marcas.includes("F"),
    teste: marcas.includes("T"),
    alvo: /(?:^|; ?)!([^=]+)=/.exec(ops!)?.[1] ?? null,
    data: /@(\d\d-\d\d)/.exec(marcas)?.[1] ?? null,
  };
});

// ---------- Palavras regionais ----------
const palavras = linhas("palavras.txt").map((l) => {
  const [palavra, tipo, ufs, significado, exemplo] = l.split("|");
  if (!exemplo) erro(`Linha incompleta: ${l}`);
  return {
    palavra: palavra!,
    tipo: tipo!,
    ufs: Object.keys(lerUfs(ufs!)) as Uf[],
    significado: significado!,
    exemplo: exemplo!,
  };
});

for (const [nome, ids] of [
  ["falas", falas.map((f) => f.id)],
  ["palavras", palavras.map((p) => p.palavra.toLowerCase())],
] as const) {
  const repetidos = ids.filter((x, i) => ids.indexOf(x) !== i);
  if (repetidos.length) erro(`Repetidos em ${nome}: ${repetidos.join(", ")}`);
}

/** Três estados errados, de áreas diferentes entre si e da certa. */
function errados(certa: Uf, tambemValem: Uf[]): Uf[] {
  const usados = new Set([areaDoEstado(certa)!.id as string]);
  const r: Uf[] = [];
  for (const uf of embaralhar(UFS)) {
    const area = areaDoEstado(uf)!;
    if (tambemValem.includes(uf) || usados.has(area.id)) continue;
    if (area.ufs.some((u) => tambemValem.includes(u))) continue;
    usados.add(area.id);
    r.push(uf);
    if (r.length === 3) return r;
  }
  // Palavra muito espalhada: aceita outra área que tenha algum estado em comum.
  for (const uf of embaralhar(UFS))
    if (r.length < 3 && !tambemValem.includes(uf) && !r.includes(uf)) r.push(uf);
  return r.length === 3 ? r : erro(`Sem alternativas para ${certa}`);
}

function doTipoFala(f: Fala): PerguntaDoDia {
  const { teste: _t, data: _d, alvo: _a, ...base } = f;
  const parcelas = parcelaNacional(f.opcoes);
  // A palavra do palpite é a marcada com "!" ou a menos comum entre as bem localizadas.
  const alvo = f.opcoes
    .map((o, i) => ({ o, p: parcelas[i]!, forte: Object.values(o.uf).some((v) => v >= 60) }))
    .filter((x) => !x.o.geral && x.forte && Object.keys(x.o.uf).length <= 12)
    .sort((a, b) => Number(b.o.texto === f.alvo) - Number(a.o.texto === f.alvo) || a.p - b.p)[0];
  if (!alvo) erro(`Sem palpite possível: ${f.id}`);
  const pares = Object.entries(alvo.o.uf) as [Uf, number][];
  const maior = Math.max(...pares.map(([, v]) => v));
  // Entre os estados mais marcantes, um dos dois mais populosos.
  const fortes = pares
    .filter(([, v]) => v === maior)
    .map(([u]) => u)
    .sort((a, b) => POPULACAO[b] - POPULACAO[a]);
  const certa = embaralhar(fortes.slice(0, 2))[0]!;
  const ufs = pares.map(([u]) => u);
  return {
    ...base,
    tipo: "fala",
    opcoes: embaralhar(f.opcoes),
    palpite: {
      palavra: alvo.o.texto,
      certa,
      ufs,
      opcoes: embaralhar([certa, ...errados(certa, ufs)]),
    },
    significado: null,
    exemplo: null,
  };
}

const NOMES_PROPRIOS = ["Maria Isabel", "X9"];
const noMeio = (t: string) =>
  NOMES_PROPRIOS.includes(t) ? t : t.charAt(0).toLowerCase() + t.slice(1);

function doTipoPalavra(p: (typeof palavras)[number]): PerguntaDoDia {
  const palavra = noMeio(p.palavra);
  const uf = (la: number, fora: number) =>
    Object.fromEntries(UFS.map((u) => [u, p.ufs.includes(u) ? la : fora]));
  const certa = p.ufs[0]!;
  return {
    id: `palavra-${slugDe(p.palavra)}`,
    tipo: "palavra",
    pergunta: `Você fala "${palavra}"?`,
    opcoes: [
      { texto: "Falo direto", uf: uf(65, 4) },
      { texto: "Conheço, mas não falo", uf: uf(28, 26) },
      { texto: "Nunca ouvi", uf: uf(7, 70) },
    ],
    nota: null,
    pesquisa: false,
    palpite: {
      palavra,
      certa,
      ufs: p.ufs,
      opcoes: embaralhar([certa, ...errados(certa, p.ufs)]),
    },
    significado: p.significado,
    exemplo: p.exemplo,
  };
}

// ---------- Calendário das perguntas ----------
const pergunta: Agenda["pergunta"] = {};
for (const f of falas) if (f.data) pergunta[`${ANO}-${f.data}`] = doTipoFala(f);
const livres = DIAS.filter((d) => !pergunta[d]);
// As mais conhecidas abrem o ano; o resto é sorteado.
const abertura = "mandioca paofrances legal geladinho queimada semaforo bala".split(" ");
const semData = falas.filter((f) => !f.data);
const filaFalas = [
  ...abertura.map((id) => semData.find((f) => f.id === id) ?? erro(`Abertura: ${id}`)),
  ...embaralhar(semData.filter((f) => !abertura.includes(f.id))),
];
const filaPalavras = embaralhar(palavras).slice(0, livres.length - filaFalas.length);
if (filaFalas.length + filaPalavras.length !== livres.length) erro("Faltam perguntas para o ano");
const diaDaPalavra = new Map<string, number>();
let nf = 0;
let np = 0;
livres.forEach((d, i) => {
  // Distribui os dois formatos por igual ao longo do ano.
  const usarFala = nf * livres.length <= i * filaFalas.length && nf < filaFalas.length;
  if (usarFala || np >= filaPalavras.length) pergunta[d] = doTipoFala(filaFalas[nf++]!);
  else {
    const p = filaPalavras[np++]!;
    diaDaPalavra.set(p.palavra, DIAS.indexOf(d));
    pergunta[d] = doTipoPalavra(p);
  }
});

// ---------- Desafios ----------
type Cand = Desafio & { palavra: string; gabarito: string };
const candidatos: Cand[] = embaralhar(palavras).flatMap((p) => {
  const certa = p.ufs[0]!;
  const onde =
    p.ufs.length === 1
      ? nomeUf(certa)
      : `${p.ufs
          .slice(0, 4)
          .map(nomeUf)
          .join(", ")
          .replace(/, ([^,]*)$/, " e $1")}`;
  const outros = embaralhar(
    palavras.filter((q) => q.tipo === p.tipo && q.significado !== p.significado),
  )
    .slice(0, 3)
    .map((q) => q.significado);
  const comum = {
    palavra: p.palavra,
    explicacao: `"${p.palavra}": ${p.significado}. Mais ouvida em: ${onde}.`,
  };
  return [
    {
      ...comum,
      id: `origem-${slugDe(p.palavra)}`,
      pergunta: "De onde é esta frase?",
      frase: p.exemplo,
      opcoes: embaralhar([certa, ...errados(certa, p.ufs)].map(nomeUf)),
      correta: nomeUf(certa),
      gabarito: certa,
    },
    {
      ...comum,
      id: `significado-${slugDe(p.palavra)}`,
      pergunta: `O que quer dizer "${noMeio(p.palavra)}"?`,
      frase: p.exemplo,
      opcoes: embaralhar([p.significado, ...outros]),
      correta: p.significado,
      gabarito: "",
    },
  ];
});
const desafio: Agenda["desafio"] = {};
const usoDesafio = new Map<string, number>();
const fila = embaralhar(candidatos);
DIAS.forEach((d, i) => {
  const ontem = i > 0 ? (desafio[DIAS[i - 1]!] as Cand) : null;
  const serve = (c: Cand, folga: number) =>
    Math.abs((diaDaPalavra.get(c.palavra) ?? -999) - i) >= folga &&
    i - (usoDesafio.get(c.palavra) ?? -999) >= folga * 2 &&
    (!c.gabarito || c.gabarito !== ontem?.gabarito) &&
    // Alterna: no máximo dois do mesmo formato em seguida.
    !(
      i > 1 &&
      ontem!.pergunta.startsWith("De") === c.pergunta.startsWith("De") &&
      desafio[DIAS[i - 2]!]!.pergunta.startsWith("De") === c.pergunta.startsWith("De")
    );
  let k = -1;
  for (const folga of [30, 20, 10]) if (k < 0) k = fila.findIndex((c) => serve(c, folga));
  if (k < 0) erro(`Sem desafio para ${d}`);
  const c = fila.splice(k, 1)[0]!;
  usoDesafio.set(c.palavra, i);
  desafio[d] = c;
});
for (const d of DIAS) {
  const { palavra: _p, gabarito: _g, ...limpo } = desafio[d] as Cand;
  desafio[d] = limpo;
}

// ---------- Piadas ----------
const piada: Agenda["piada"] = {};
const soltas: string[] = [];
for (const l of linhas("piadas.txt")) {
  const m = /^@(\d\d-\d\d)\|(.*)$/.exec(l);
  if (m) piada[`${ANO}-${m[1]}`] = { texto: m[2]! };
  else soltas.push(l);
}
const semPiada = DIAS.filter((d) => !piada[d]);
if (soltas.length < semPiada.length) erro(`Faltam ${semPiada.length - soltas.length} piadas`);
embaralhar(soltas)
  .slice(0, semPiada.length)
  .forEach((texto, i) => (piada[semPiada[i]!] = { texto }));

// ---------- Enquetes ----------
const enquete: Agenda["enquete"] = {};
for (const l of linhas("enquetes.txt")) {
  const [d, p, ops] = l.split("|");
  if (new Date(`${d}T00:00:00Z`).getUTCDay() !== 1) erro(`Enquete fora de segunda: ${d}`);
  enquete[d!] = { pergunta: p!, opcoes: ops!.split(";") };
}

// ---------- Teste do mês ----------
// Seis perguntas fixas, que separam melhor o país, e oito que mudam a cada mês.
const fixas = "mandioca tangerina geladinho paofrances bala semaforo".split(" ");
const variaveis = falas.filter((f) => f.teste && !fixas.includes(f.id));
const teste: Agenda["teste"] = {};
let baralho: Fala[] = [];
for (let m = 1; m <= 12; m++) {
  const dia = `${ANO}-${String(m).padStart(2, "0")}-01`;
  if (baralho.length < 8)
    baralho = [...baralho, ...embaralhar(variaveis.filter((v) => !baralho.includes(v)))];
  const doMes = [...fixas.map((id) => falas.find((f) => f.id === id)!), ...baralho.splice(0, 8)];
  teste[dia] = {
    edicao: dia.slice(0, 7),
    perguntas: embaralhar(doMes).map(({ teste: _t, data: _d, alvo: _a, ...f }) => ({
      ...f,
      opcoes: embaralhar(f.opcoes),
    })),
  };
}

// ---------- Gravação ----------
const ordenar = <T>(m: Record<string, T>) =>
  Object.fromEntries(Object.entries(m).sort(([a], [b]) => a.localeCompare(b)));
const agenda: Agenda = {
  pergunta: ordenar(pergunta),
  desafio: ordenar(desafio),
  piada: ordenar(piada),
  enquete: ordenar(enquete),
  teste: ordenar(teste),
};
writeFileSync(
  new URL("../src/content/agenda-2027.json", import.meta.url),
  JSON.stringify(agenda) + "\n",
);
writeFileSync(
  new URL("../src/content/palavras.json", import.meta.url),
  JSON.stringify(
    [...palavras]
      .sort((a, b) => a.palavra.localeCompare(b.palavra, "pt-BR"))
      .map(({ tipo: _t, ...p }) => ({ slug: slugDe(p.palavra), ...p })),
  ) + "\n",
);
console.log(
  Object.entries(agenda)
    .map(([t, d]) => `${t}: ${Object.keys(d).length}`)
    .join(", "),
  `| áreas: ${AREAS.length}, perguntas para o teste: ${variaveis.length + fixas.length}`,
);
