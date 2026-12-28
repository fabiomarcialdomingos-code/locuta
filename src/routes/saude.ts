import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";
import { hojeISO } from "@/lib/dia";

/** Conferência rápida: o banco responde e tem o ano inteiro? Não mostra nenhum segredo. */
export const Route = createFileRoute("/saude")({
  server: {
    handlers: {
      GET: async () => {
        const dias: Record<string, number> = {};
        let banco = false;
        try {
          const { sql } = await import("@/lib/db.server");
          const linhas = await sql`
            SELECT tipo, count(*)::int AS n FROM site_agenda
            WHERE dia BETWEEN '2027-01-01' AND '2027-12-31' GROUP BY tipo
          `;
          for (const l of linhas as { tipo: string; n: number }[]) dias[l.tipo] = l.n;
          await sql`SELECT 1 FROM site_respostas_dia LIMIT 1`;
          await sql`SELECT 1 FROM site_testes LIMIT 1`;
          banco = true;
        } catch (e) {
          console.error("Saúde: falha no banco.", e);
        }
        const agenda = ["pergunta", "desafio", "piada"].every((t) => dias[t] === 365);
        const tradutor = Boolean(process.env.GROQ_API_KEY);
        const analytics = Boolean(import.meta.env.VITE_GA_MEASUREMENT_ID);
        const ok = banco && agenda && tradutor && analytics;
        return Response.json(
          { ok, hoje: hojeISO(), banco, agenda, dias, tradutor, analytics },
          {
            status: ok ? 200 : 503,
            headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" },
          },
        );
      },
    },
  },
});
