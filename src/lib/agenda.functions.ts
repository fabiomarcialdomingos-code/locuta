import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { AREAS, UFS, type AreaId, type Uf } from "./falares";
import { hojeISO, primeiroDoMes, segundaDaSemana, somarDias } from "./dia";

const AnonId = z.string().min(8).max(64);
const UfEnum = z.enum(UFS as [Uf, ...Uf[]]);
const AreaEnum = z.enum(AREAS.map((a) => a.id) as [AreaId, ...AreaId[]]);

/** Tudo que muda sozinho: a data é sempre a do servidor, no fuso de Brasília. */
export const getHoje = createServerFn().handler(async () => {
  const { buscarAgenda } = await import("./agenda.server");
  const dia = hojeISO();
  const semana = segundaDaSemana(dia);
  const conteudo = await buscarAgenda([
    { tipo: "pergunta", dia },
    { tipo: "desafio", dia },
    { tipo: "piada", dia },
    { tipo: "enquete", dia: semana },
  ]);
  return { dia, semana, ...conteudo };
});
export type Hoje = Awaited<ReturnType<typeof getHoje>>;

export const getTeste = createServerFn().handler(async () => {
  const { buscarAgenda } = await import("./agenda.server");
  return (await buscarAgenda([{ tipo: "teste", dia: primeiroDoMes(hojeISO()) }])).teste;
});

const Resposta = z.object({
  dia: z.string().date(),
  perguntaId: z.string().min(1).max(80),
  opcao: z.string().min(1).max(120),
  acertouPalpite: z.boolean(),
  uf: UfEnum.nullable(),
  anonId: AnonId,
});

export type Placar = { total: number; opcoes: Record<string, number> };

/** Guarda a resposta do dia e devolve a contagem real, ou null se o banco falhar. */
export const responderPergunta = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => Resposta.parse(data))
  .handler(async ({ data }): Promise<Placar | null> => {
    const hoje = hojeISO();
    // Ontem também vale: a pessoa pode ter aberto a página antes da virada.
    if (data.dia !== hoje && data.dia !== somarDias(hoje, -1)) return null;
    try {
      const { sql } = await import("@/lib/db.server");
      await sql`
        INSERT INTO site_respostas_dia (dia, anon_id, pergunta_id, opcao, acertou_palpite, uf)
        VALUES (${data.dia}, ${data.anonId}, ${data.perguntaId}, ${data.opcao},
                ${data.acertouPalpite}, ${data.uf})
        ON CONFLICT (dia, anon_id) DO NOTHING
      `;
      const linhas = (await sql`
        SELECT opcao, count(*)::int AS n FROM site_respostas_dia
        WHERE pergunta_id = ${data.perguntaId} GROUP BY opcao
      `) as { opcao: string; n: number }[];
      return {
        total: linhas.reduce((s, l) => s + l.n, 0),
        opcoes: Object.fromEntries(linhas.map((l) => [l.opcao, l.n])),
      };
    } catch (e) {
      console.error("Resposta do dia não gravada:", e);
      return null;
    }
  });

const TesteFeito = z.object({
  anonId: AnonId,
  edicao: z.string().regex(/^\d{4}-\d{2}$/),
  respostas: z.record(z.string().max(80), z.string().max(120).nullable()),
  areas: z.array(AreaEnum).length(3),
  veioDeCartao: z.boolean(),
});

export const registrarTeste = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => TesteFeito.parse(data))
  .handler(async ({ data }): Promise<{ id: string } | null> => {
    if (Object.keys(data.respostas).length > 20) return null;
    try {
      const { sql } = await import("@/lib/db.server");
      const [linha] = await sql`
        INSERT INTO site_testes (anon_id, edicao, respostas, areas, veio_de_cartao)
        VALUES (${data.anonId}, ${data.edicao}, ${JSON.stringify(data.respostas)}::jsonb,
                ${data.areas}, ${data.veioDeCartao})
        RETURNING id
      `;
      return linha ? { id: (linha as { id: string }).id } : null;
    } catch (e) {
      console.error("Teste não gravado:", e);
      return null;
    }
  });

const Conferencia = z.object({
  id: z.string().uuid(),
  anonId: AnonId,
  uf: UfEnum,
  acertou: z.boolean(),
});

/** "Acertamos?": o estado real da pessoa, usado para calibrar o teste. */
export const conferirTeste = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => Conferencia.parse(data))
  .handler(async ({ data }) => {
    try {
      const { sql } = await import("@/lib/db.server");
      await sql`
        UPDATE site_testes SET uf_real = ${data.uf}, acertou = ${data.acertou}
        WHERE id = ${data.id} AND anon_id = ${data.anonId}
      `;
    } catch (e) {
      console.error("Conferência não gravada:", e);
    }
  });
