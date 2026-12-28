import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import {
  SOTAQUES,
  TRANSLATOR_MODES,
  DAILY_TRANSLATION_LIMIT,
  normalizePhrase,
  type SotaqueId,
  type TranslatorMode,
} from "./br-states";
import { hojeISO } from "./dia";

const SotaqueEnum = z.enum(SOTAQUES.map((s) => s.id) as [SotaqueId, ...SotaqueId[]]);
const ModeEnum = z.enum(TRANSLATOR_MODES.map((m) => m.id) as [TranslatorMode, ...TranslatorMode[]]);

const Input = z.object({
  phrase: z.string().trim().min(1).max(200),
  accentId: SotaqueEnum,
  mode: ModeEnum.default("default"),
  anonId: z.string().min(8).max(64),
});

export const translatePhrase = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => Input.parse(data))
  .handler(async ({ data }) => {
    const { phrase, accentId, mode, anonId } = data;
    const normalized = normalizePhrase(phrase);
    // Versão 2 das palavras de cada estado: não reaproveita traduções antigas.
    const chaveCache = `${accentId}:2`;
    const today = hojeISO();

    const { sql } = await import("@/lib/db.server");
    const { traduzirComIA, bumpUsage } = await import("./translator.server");

    // 1) Daily quota check.
    const [usage] = await sql`
      SELECT count FROM site_translation_usage WHERE anon_id = ${anonId} AND day = ${today}
    `;
    if (usage && (usage as { count: number }).count >= DAILY_TRANSLATION_LIMIT) {
      throw new Error(
        `Limite diário atingido (${DAILY_TRANSLATION_LIMIT} traduções/dia). Volte amanhã 😉`,
      );
    }

    // 2) Cache lookup.
    const [cached] = await sql`
      SELECT translated, source FROM site_translations
      WHERE phrase_normalized = ${normalized} AND accent_id = ${chaveCache} AND mode = ${mode}
    `;

    if (cached) {
      await bumpUsage(sql, anonId, today);
      const row = cached as { translated: string; source: string };
      return {
        translated: row.translated,
        source: row.source as "seed" | "ai" | "cache",
      };
    }

    // 3) IA.
    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) throw new Error("Serviço de IA indisponível no momento.");

    const translated = await traduzirComIA(phrase, accentId, mode, apiKey);
    if (!translated) throw new Error("Tradução vazia. Tenta outra frase.");

    // 4) Cache + usage.
    await sql`
      INSERT INTO site_translations (phrase_normalized, accent_id, mode, original, translated, source)
      VALUES (${normalized}, ${chaveCache}, ${mode}, ${phrase}, ${translated}, 'ai')
      ON CONFLICT (phrase_normalized, accent_id, mode) DO NOTHING
    `;
    await bumpUsage(sql, anonId, today);

    return { translated, source: "ai" as const };
  });
