import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

export type Challenge = {
  id: string;
  day: string;
  phrase: string;
  correct_option: string;
  options: string[];
  explanation: string | null;
};

const DayInput = z.object({ day: z.string().date() });

export const getDailyChallenge = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => DayInput.parse(data))
  .handler(async ({ data }): Promise<Challenge | null> => {
    const { sql } = await import("@/lib/db.server");

    // Cast day::text - the driver otherwise parses DATE into a JS Date object
    // using a timezone offset, corrupting the plain "YYYY-MM-DD" value.
    const [row] = await sql`
      SELECT id, day::text AS day, phrase, correct_option, options, explanation
      FROM site_daily_challenges
      WHERE day = ${data.day}
    `;

    return (row as Challenge | undefined) ?? null;
  });

const AnonIdInput = z.object({ anonId: z.string().min(8).max(64) });

export type ChallengeStreak = { streak: number; lastPlayed: string | null };

export const getChallengeStreak = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => AnonIdInput.parse(data))
  .handler(async ({ data }): Promise<ChallengeStreak> => {
    const { sql } = await import("@/lib/db.server");

    const [row] = await sql`
      SELECT streak, last_played::text AS last_played
      FROM site_challenge_streaks WHERE anon_id = ${data.anonId}
    `;

    if (!row) return { streak: 0, lastPlayed: null };

    const r = row as { streak: number; last_played: string | null };
    return { streak: r.streak, lastPlayed: r.last_played };
  });

const UpsertStreakInput = z.object({
  anonId: z.string().min(8).max(64),
  streak: z.number().int().min(0),
  lastPlayed: z.string().date(),
});

export const upsertChallengeStreak = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => UpsertStreakInput.parse(data))
  .handler(async ({ data }) => {
    const { sql } = await import("@/lib/db.server");

    await sql`
      INSERT INTO site_challenge_streaks (anon_id, streak, last_played, updated_at)
      VALUES (${data.anonId}, ${data.streak}, ${data.lastPlayed}, now())
      ON CONFLICT (anon_id) DO UPDATE SET
        streak = EXCLUDED.streak,
        last_played = EXCLUDED.last_played,
        updated_at = now()
    `;
  });
