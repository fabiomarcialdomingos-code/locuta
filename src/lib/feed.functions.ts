import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

export type Joke = { id: string; text: string };

export const getJokes = createServerFn().handler(async (): Promise<Joke[]> => {
  const { sql } = await import("@/lib/db.server");

  const rows = await sql`
    SELECT id, text FROM site_jokes WHERE is_active = true ORDER BY created_at ASC
  `;

  return rows as Joke[];
});

const WeekStartInput = z.object({ weekStart: z.string().date() });

export type DailyPoll = { question: string; options: string[] };

export const getDailyPoll = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => WeekStartInput.parse(data))
  .handler(async ({ data }): Promise<DailyPoll | null> => {
    const { sql } = await import("@/lib/db.server");

    const [row] = await sql`
      SELECT question, options FROM site_daily_polls WHERE week_start = ${data.weekStart}
    `;

    return (row as DailyPoll | undefined) ?? null;
  });

export type PollVote = { option: string; anon_id: string };

export const getPollVotes = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => WeekStartInput.parse(data))
  .handler(async ({ data }): Promise<PollVote[]> => {
    const { sql } = await import("@/lib/db.server");

    const rows = await sql`
      SELECT option, anon_id FROM site_poll_votes WHERE day = ${data.weekStart}
    `;

    return rows as PollVote[];
  });

const VoteInput = z.object({
  option: z.string().min(1).max(80),
  anonId: z.string().min(8).max(64),
  weekStart: z.string().date(),
});

export const votePoll = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => VoteInput.parse(data))
  .handler(async ({ data }) => {
    const { sql } = await import("@/lib/db.server");

    try {
      await sql`
        INSERT INTO site_poll_votes (anon_id, day, option)
        VALUES (${data.anonId}, ${data.weekStart}, ${data.option})
      `;
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.includes("duplicate")) throw new Error("duplicate: você já votou esta semana");
      throw err;
    }
  });

const DayInput = z.object({ day: z.string().date() });

export type Interaction = { response: string; created_at: string };

export const getInteractions = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => DayInput.parse(data))
  .handler(async ({ data }): Promise<Interaction[]> => {
    const { sql } = await import("@/lib/db.server");

    const rows = await sql`
      SELECT response, created_at FROM site_interactions
      WHERE day = ${data.day}
      ORDER BY created_at DESC
      LIMIT 5
    `;

    return rows as Interaction[];
  });

const SubmitInteractionInput = z.object({
  response: z.string().min(1).max(280),
  prompt: z.string().min(1),
  anonId: z.string().min(8).max(64),
  day: z.string().date(),
});

export const submitInteraction = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => SubmitInteractionInput.parse(data))
  .handler(async ({ data }) => {
    const { sql } = await import("@/lib/db.server");

    await sql`
      INSERT INTO site_interactions (anon_id, day, prompt, response)
      VALUES (${data.anonId}, ${data.day}, ${data.prompt}, ${data.response})
    `;
  });
