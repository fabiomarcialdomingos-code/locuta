import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

export type Suggestion = {
  id: string;
  word: string;
  region: string | null;
  status: string;
  created_at: string;
};

export const getSuggestions = createServerFn().handler(async (): Promise<Suggestion[]> => {
  const { sql } = await import("@/lib/db.server");

  const rows = await sql`
    SELECT id, word, region, status, created_at
    FROM site_suggestions
    ORDER BY created_at DESC
    LIMIT 5
  `;

  return rows as Suggestion[];
});

const SubmitSuggestionInput = z.object({
  kind: z.enum(["giria", "piada", "traducao"]),
  word: z.string().min(1).max(80),
  region: z.string().nullable(),
  stateUf: z.string().nullable(),
  city: z.string().nullable(),
  meaning: z.string().nullable(),
  anonId: z.string().min(8).max(64),
});

export const submitSuggestion = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => SubmitSuggestionInput.parse(data))
  .handler(async ({ data }) => {
    const { sql } = await import("@/lib/db.server");

    await sql`
      INSERT INTO site_suggestions (kind, word, region, state_uf, city, meaning, anon_id, status)
      VALUES (
        ${data.kind}, ${data.word}, ${data.region}, ${data.stateUf},
        ${data.city}, ${data.meaning}, ${data.anonId}, 'Em análise'
      )
    `;
  });
