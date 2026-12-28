import { describe, expect, test } from "bun:test";
import agendaJson from "../src/content/agenda-2027.json";
import { doDia, type Agenda } from "../src/lib/agenda";
import { hojeISO, msAteMeiaNoite, primeiroDoMes, segundaDaSemana, somarDias } from "../src/lib/dia";
import {
  AREAS,
  UFS,
  areaDoEstado,
  calcular,
  chances,
  parcelaNacional,
  temDado,
} from "../src/lib/falares";

const agenda = agendaJson as unknown as Agenda;
const DIAS = Array.from({ length: 365 }, (_, i) => somarDias("2027-01-01", i));

describe("agenda de 2027", () => {
  test("todos os 365 dias têm pergunta, desafio e piada, sem repetir", () => {
    for (const tipo of ["pergunta", "desafio", "piada"] as const)
      expect(Object.keys(agenda[tipo])).toEqual(DIAS);
    const unicos = (l: string[]) => new Set(l).size;
    expect(unicos(DIAS.map((d) => agenda.pergunta[d]!.id))).toBe(365);
    expect(unicos(DIAS.map((d) => agenda.desafio[d]!.id))).toBe(365);
    expect(unicos(DIAS.map((d) => agenda.piada[d]!.texto))).toBe(365);
  });

  test("todo dia tem enquete da semana e teste do mês", () => {
    for (const d of DIAS) {
      expect(agenda.enquete[segundaDaSemana(d)]?.opcoes.length).toBe(4);
      expect(agenda.teste[primeiroDoMes(d)]?.perguntas.length).toBe(14);
    }
  });

  test("a resposta certa está entre as opções, uma vez só", () => {
    for (const d of DIAS) {
      const { palpite, opcoes } = agenda.pergunta[d]!;
      expect(palpite.opcoes.filter((u) => palpite.ufs.includes(u))).toEqual([palpite.certa]);
      expect(new Set(opcoes.map((o) => o.texto)).size).toBe(opcoes.length);
      const c = agenda.desafio[d]!;
      expect(c.opcoes.filter((o) => o === c.correta).length).toBe(1);
      expect(new Set(c.opcoes).size).toBe(4);
    }
  });

  test("fora de 2027 o site continua com conteúdo", () => {
    for (const d of ["2026-12-28", "2028-02-29", "2030-07-01"])
      for (const tipo of ["pergunta", "desafio", "piada", "enquete", "teste"] as const)
        expect(doDia<unknown>(agenda[tipo], d)).not.toBeNull();
    expect(doDia(agenda.piada, "2028-12-25")).toEqual(agenda.piada["2027-12-25"]!);
  });
});

describe("virada do dia", () => {
  test("vira à meia-noite de Brasília, não às 21h", () => {
    expect(hojeISO(new Date("2027-01-02T02:59:59Z"))).toBe("2027-01-01");
    expect(hojeISO(new Date("2027-01-02T03:00:00Z"))).toBe("2027-01-02");
    expect(msAteMeiaNoite(new Date("2027-01-02T02:59:00Z"))).toBe(60_000);
  });
  test("semana começa na segunda", () => {
    expect(segundaDaSemana("2027-01-01")).toBe("2026-12-28");
    expect(segundaDaSemana("2027-01-03")).toBe("2026-12-28");
    expect(segundaDaSemana("2027-01-04")).toBe("2027-01-04");
  });
});

describe("teste de sotaque", () => {
  test("cada estado pertence a uma área", () => {
    expect(AREAS.flatMap((a) => a.ufs).sort()).toEqual([...UFS].sort());
  });

  test("chances somam 1", () => {
    for (const p of agenda.teste["2027-01-01"]!.perguntas) {
      for (const uf of UFS) expect(chances(p.opcoes, uf).reduce((a, b) => a + b)).toBeCloseTo(1);
      expect(parcelaNacional(p.opcoes).reduce((a, b) => a + b)).toBeCloseTo(1);
    }
  });

  test("quem responde como o estado cai na área certa, em todas as edições", () => {
    for (const { perguntas } of Object.values(agenda.teste))
      for (const uf of UFS) {
        const r = perguntas.map((p) => {
          const c = chances(p.opcoes, uf);
          return c.indexOf(Math.max(...c));
        });
        expect(calcular(perguntas, r).areas.map((a) => a.id)).toContain(areaDoEstado(uf)!.id);
      }
  });

  test("respostas sorteadas pelo modelo acertam a área entre as três na maioria das vezes", () => {
    let s = 7;
    const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    let certo = 0;
    let total = 0;
    for (const { perguntas } of Object.values(agenda.teste))
      for (const uf of UFS)
        for (let k = 0; k < 10; k++) {
          const r = perguntas.map((p) => {
            let x = rnd();
            const c = chances(p.opcoes, uf);
            return Math.max(
              0,
              c.findIndex((v) => (x -= v) < 0),
            );
          });
          total++;
          if (calcular(perguntas, r).areas.some((a) => a.id === areaDoEstado(uf)!.id)) certo++;
        }
    console.log(`acerto simulado entre as três áreas: ${Math.round((100 * certo) / total)}%`);
    expect(certo / total).toBeGreaterThan(0.8);
  });

  test("tudo em branco não quebra", () => {
    const p = agenda.teste["2027-01-01"]!.perguntas;
    expect(
      calcular(
        p,
        p.map(() => null),
      ).areas.length,
    ).toBe(3);
    expect(temDado(p[0]!.opcoes, "SP")).toBe(true);
  });
});
