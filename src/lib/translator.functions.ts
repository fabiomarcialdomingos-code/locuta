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

const SotaqueEnum = z.enum(SOTAQUES.map((s) => s.id) as [SotaqueId, ...SotaqueId[]]);
const ModeEnum = z.enum(
  TRANSLATOR_MODES.map((m) => m.id) as [TranslatorMode, ...TranslatorMode[]],
);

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
    const today = new Date().toISOString().slice(0, 10);

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { MODE_INSTRUCTIONS, ACCENT_HINT, bumpUsage } = await import("./translator.server");

    // 1) Daily quota check.
    const { data: usage } = await supabaseAdmin
      .from("translation_usage")
      .select("count")
      .eq("anon_id", anonId)
      .eq("day", today)
      .maybeSingle();
    if (usage && usage.count >= DAILY_TRANSLATION_LIMIT) {
      throw new Error(
        `Limite diário atingido (${DAILY_TRANSLATION_LIMIT} traduções/dia). Volte amanhã 😉`,
      );
    }

    // 2) Cache lookup.
    const { data: cached } = await supabaseAdmin
      .from("translations")
      .select("translated, source")
      .eq("phrase_normalized", normalized)
      .eq("accent_id", accentId)
      .eq("mode", mode)
      .maybeSingle();

    if (cached) {
      await bumpUsage(supabaseAdmin, anonId, today);
      return {
        translated: cached.translated,
        source: cached.source as "seed" | "ai" | "cache",
      };
    }

    // 3) AI fallback via Lovable AI Gateway.
    const apiKey = process.env.LOVABLE_API_KEY;
    if (!apiKey) throw new Error("Serviço de IA indisponível no momento.");

    const { generateText } = await import("ai");
    const { createLovableAiGateway } = await import("./ai-gateway.server");
    const gateway = createLovableAiGateway(apiKey);

    const accentLabel = SOTAQUES.find((s) => s.id === accentId)?.label ?? accentId;
    const prompt = [
      `Você é um tradutor de sotaques regionais do Brasil. ${ACCENT_HINT[accentId]}`,
      MODE_INSTRUCTIONS[mode],
      `Traduza a frase original mantendo o mesmo sentido. Limite: 240 caracteres.`,
      `Responda APENAS a frase traduzida — sem aspas, sem prefixo, sem explicação.`,
      ``,
      `Frase original: "${phrase}"`,
      `Sotaque destino: ${accentLabel}`,
    ].join("\n");

    let translated = "";
    try {
      const result = await generateText({
        model: gateway("google/gemini-2.5-flash"),
        prompt,
      });
      translated = result.text
        .trim()
        .replace(/^["']|["']$/g, "")
        .slice(0, 300);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Erro desconhecido";
      if (msg.includes("429"))
        throw new Error("Muita gente traduzindo agora, tenta em 1 minuto.");
      if (msg.includes("402"))
        throw new Error("Créditos de IA esgotados. Avise o admin do site.");
      throw new Error("Não consegui traduzir agora. Tenta de novo!");
    }

    if (!translated) throw new Error("Tradução vazia. Tenta outra frase.");

    // 4) Cache + usage.
    await supabaseAdmin.from("translations").insert({
      phrase_normalized: normalized,
      accent_id: accentId,
      mode,
      original: phrase,
      translated,
      source: "ai",
    });
    await bumpUsage(supabaseAdmin, anonId, today);

    return { translated, source: "ai" as const };
  });
