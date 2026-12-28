import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

export type DictionaryWord = {
  /** Vazio nas palavras da casa, que ainda não recebem curtidas. */
  id: string | null;
  slug: string;
  ufs: string[];
  word: string;
  region: string;
  state_uf: string | null;
  meaning: string;
  example: string | null;
  likes_count: number;
  locuta_confidence: number | null;
  locuta_origem: string | null;
  locuta_validated: boolean | null;
};

/** Junta as gírias do banco com as palavras da casa que ainda não estão nele. */
export const getDictionaryWords = createServerFn().handler(async (): Promise<DictionaryWord[]> => {
  const { buscarGirias } = await import("./dictionary.server");
  return buscarGirias();
});

export const getGiria = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => z.object({ slug: z.string().min(1).max(80) }).parse(data))
  .handler(async ({ data }): Promise<DictionaryWord | null> => {
    const { buscarGirias } = await import("./dictionary.server");
    return (await buscarGirias()).find((g) => g.slug === data.slug) ?? null;
  });

const AnonIdInput = z.object({ anonId: z.string().min(8).max(64) });

export const getMyDictionaryLikes = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => AnonIdInput.parse(data))
  .handler(async ({ data }): Promise<string[]> => {
    const { sql } = await import("@/lib/db.server");

    const rows = await sql`
      SELECT word_id FROM site_dictionary_likes WHERE anon_id = ${data.anonId}
    `;

    return rows.map((r) => (r as { word_id: string }).word_id);
  });

const ToggleLikeInput = z.object({
  wordId: z.string().uuid(),
  anonId: z.string().min(8).max(64),
});

export const toggleDictionaryLike = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => ToggleLikeInput.parse(data))
  .handler(async ({ data }): Promise<{ liked: boolean; likesCount: number }> => {
    const { sql } = await import("@/lib/db.server");

    // Atomic toggle: deletes the like if it exists, otherwise inserts it, and
    // adjusts dictionary_words.likes_count by the net delta - all in one
    // statement, so there's no race window between "check" and "act".
    const [row] = await sql`
      WITH removed AS (
        DELETE FROM site_dictionary_likes
        WHERE word_id = ${data.wordId} AND anon_id = ${data.anonId}
        RETURNING 1
      ), added AS (
        INSERT INTO site_dictionary_likes (word_id, anon_id)
        SELECT ${data.wordId}, ${data.anonId}
        WHERE NOT EXISTS (SELECT 1 FROM removed)
        RETURNING 1
      )
      UPDATE site_dictionary_words
      SET likes_count = likes_count
        + (SELECT count(*)::int FROM added)
        - (SELECT count(*)::int FROM removed)
      WHERE id = ${data.wordId}
      RETURNING likes_count, (SELECT count(*) FROM added) > 0 AS liked
    `;

    if (!row) throw new Error("Gíria não encontrada");

    return {
      liked: Boolean((row as { liked: boolean }).liked),
      likesCount: (row as { likes_count: number }).likes_count,
    };
  });
