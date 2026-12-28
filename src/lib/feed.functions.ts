import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const Semana = z.object({ semana: z.string().date(), anonId: z.string().min(8).max(64) });

export type Votos = { contagem: Record<string, number>; meu: string | null };

/** Só a contagem sai do servidor: os identificadores dos outros ficam no banco. */
export const getVotos = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => Semana.parse(data))
  .handler(async ({ data }): Promise<Votos> => {
    const { sql } = await import("@/lib/db.server");
    const linhas = (await sql`
      SELECT option, count(*)::int AS n, bool_or(anon_id = ${data.anonId}) AS meu
      FROM site_poll_votes WHERE day = ${data.semana} GROUP BY option
    `) as { option: string; n: number; meu: boolean }[];
    return {
      contagem: Object.fromEntries(linhas.map((l) => [l.option, l.n])),
      meu: linhas.find((l) => l.meu)?.option ?? null,
    };
  });

const Voto = Semana.extend({ opcao: z.string().min(1).max(80) });

export const votar = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => Voto.parse(data))
  .handler(async ({ data }) => {
    const { sql } = await import("@/lib/db.server");
    await sql`
      INSERT INTO site_poll_votes (anon_id, day, option)
      SELECT ${data.anonId}, ${data.semana}, ${data.opcao}
      WHERE NOT EXISTS (
        SELECT 1 FROM site_poll_votes WHERE anon_id = ${data.anonId} AND day = ${data.semana}
      )
    `;
  });
