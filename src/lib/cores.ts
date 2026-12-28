import { UFS, temDado, type Opcao, type Uf } from "./falares";

export const PALETA = [
  "#ffd21f",
  "#ff5c4d",
  "#4fd8ff",
  "#ffffff",
  "#ff93d2",
  "#c0f04a",
  "#ff9d2e",
  "#8effd0",
  "#c9a7ff",
];

const misturar = (a: string, b: string, t: number) =>
  "#" +
  [1, 3, 5]
    .map((i) => {
      const x = parseInt(a.slice(i, i + 2), 16);
      const y = parseInt(b.slice(i, i + 2), 16);
      return Math.round(x + (y - x) * t)
        .toString(16)
        .padStart(2, "0");
    })
    .join("");

/** De violeta apagado a coral e amarelo aceso. */
export function corDoCalor(v: number): string {
  return v < 0.5
    ? misturar("#6a3fc0", "#ff5c4d", v * 2)
    : misturar("#ff5c4d", "#ffd21f", (v - 0.5) * 2);
}

export function coresDoCalor(calor: Record<Uf, number>): Partial<Record<Uf, string>> {
  return Object.fromEntries(UFS.map((uf) => [uf, corDoCalor(calor[uf])]));
}

/** Cada estado com a cor da sua palavra mais marcante; sem dado, fica apagado. */
export function coresDasOpcoes(opcoes: Opcao[]): Partial<Record<Uf, string>> {
  const r: Partial<Record<Uf, string>> = {};
  for (const uf of UFS) {
    if (!temDado(opcoes, uf)) continue;
    let melhor = opcoes.findIndex((o) => o.geral);
    let peso = 39;
    opcoes.forEach((o, i) => {
      if ((o.uf[uf] ?? 0) > peso) {
        peso = o.uf[uf]!;
        melhor = i;
      }
    });
    if (melhor >= 0) r[uf] = PALETA[melhor % PALETA.length];
  }
  return r;
}
