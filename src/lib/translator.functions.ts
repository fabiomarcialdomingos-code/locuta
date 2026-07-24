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

const MODE_INSTRUCTIONS: Record<TranslatorMode, string> = {
  default: "Reescreva no sotaque escolhido de forma natural, curta e engraçada.",
  delivery:
    "Reescreva como se fosse uma mensagem pra entregador de comida no sotaque escolhido — direta e amigável, com emoji de comida.",
  banco:
    "Reescreva como se fosse atendimento de banco/atendente muito educado, mas mantendo o sotaque escolhido — soar cordial.",
  role: "Reescreva como se estivesse combinando um rolê com amigos, no sotaque escolhido, animado, com um emoji de festa.",
  sarcastico:
    "Reescreva de forma sarcástica e debochada, no sotaque escolhido, com pitada de ironia.",
  formal:
    "Reescreva em tom formal e polido, mantendo apenas leves traços do sotaque escolhido.",
  caotico:
    "Reescreva de forma exagerada, caótica e cheia de gírias no sotaque escolhido — modo caos total.",
};

const ACCENT_HINT: Record<SotaqueId, string> = {
  carioca: "Carioca (Rio de Janeiro): use gírias como 'mermão', 'suave', 'irmão', 'caraca', 'maneiro'.",
  nordestino:
    "Nordestino (Pernambuco/Bahia/Ceará): use 'oxente', 'visse', 'meu rei', 'arretado', 'massa'.",
  mineires: "Mineirês (Minas Gerais): use 'uai', 'sô', 'trem', 'cê', 'trem bão'.",
  gaucho: "Gauchês (Rio Grande do Sul): use 'bah', 'tchê', 'tri', 'guri'.",
  paulista: "Paulistês (São Paulo): use 'mano', 'meu', 'trampo', 'da hora', 'zoar'.",
  baianes: "Baianês (Bahia): use 'meu rei', 'painho', 'vixe', 'oxente', com jeito manso.",
};

export const translatePhrase = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => Input.parse(data))
  .handler(async ({ data }) => {
    const { phrase, accentId, mode, anonId } = data;
    const normalized = normalizePhrase(phrase);

    // 1) Rate-limit + cache lookup via admin client (server-only).
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    // Check daily quota
    const today = new Date().toISOString().slice(0, 10);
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

    // 2) Cache lookup
    const { data: cached } = await supabaseAdmin
      .from("translations")
      .select("translated, source")
      .eq("phrase_normalized", normalized)
      .eq("accent_id", accentId)
      .eq("mode", mode)
      .maybeSingle();

    if (cached) {
      await bumpUsage(supabaseAdmin, anonId, today);
      return { translated: cached.translated, source: cached.source as "seed" | "ai" | "cache" };
    }

    // 3) AI fallback
    const apiKey = process.env.LOVABLE_API_KEY;
    if (!apiKey) throw new Error("Serviço de IA indisponível no momento.");

    const { generateText } = await import("ai");
    const { createLovableAiGateway } = await import("./ai-gateway.server");
    const gateway = createLovableAiGateway(apiKey);

    const accentLabel = SOTAQUES.find((s) => s.id === accentId)?.label ?? accentId;
    const prompt = [
      `Você é um tradutor de sotaques regionais do Brasil. ${ACCENT_HINT[accentId]}`,
      MODE_INSTRUCTIONS[mode],
      `Traduza a frase original mantendo o mesmo sentido, MAX 200 caracteres. Responda APENAS a frase traduzida, sem aspas, sem explicação.`,
      ``,
      `Frase original: "${phrase}"`,
      `Sotaque destino: ${accentLabel}`,
    ].join("\n");

    let translated = "";
    try {
      const result = await generateText({
        model: gateway("google/gemini-3.6-flash"),
        prompt,
      });
      translated = result.text.trim().replace(/^["']|["']$/g, "").slice(0, 300);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Erro desconhecido";
      if (msg.includes("429")) throw new Error("Muita gente traduzindo agora, tenta em 1 minuto.");
      if (msg.includes("402"))
        throw new Error("Créditos de IA esgotados. Avise o admin do site.");
      throw new Error("Não consegui traduzir agora. Tenta de novo!");
    }

    if (!translated) throw new Error("Tradução vazia. Tenta outra frase.");

    // 4) Cache + usage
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

async function bumpUsage(
  admin: Awaited<
    ReturnType<typeof import("@/integrations/supabase/client.server").supabaseAdmin.rpc>
  > extends never
    ? never
    : import("@supabase/supabase-js").SupabaseClient,
  anonId: string,
  day: string,
) {
  const { data: existing } = await admin
    .from("translation_usage")
    .select("id, count")
    .eq("anon_id", anonId)
    .eq("day", day)
    .maybeSingle();
  if (existing) {
    await admin
      .from("translation_usage")
      .update({ count: existing.count + 1, updated_at: new Date().toISOString() })
      .eq("id", existing.id);
  } else {
    await admin.from("translation_usage").insert({ anon_id: anonId, day, count: 1 });
  }
}
