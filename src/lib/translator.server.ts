import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import type { SotaqueId, TranslatorMode } from "./br-states";

export const MODE_INSTRUCTIONS: Record<TranslatorMode, string> = {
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

export const ACCENT_HINT: Record<SotaqueId, string> = {
  carioca:
    "Carioca (Rio de Janeiro): use gírias como 'mermão', 'suave', 'irmão', 'caraca', 'maneiro'.",
  nordestino:
    "Nordestino (Pernambuco/Bahia/Ceará): use 'oxente', 'visse', 'meu rei', 'arretado', 'massa'.",
  mineires: "Mineirês (Minas Gerais): use 'uai', 'sô', 'trem', 'cê', 'trem bão'.",
  gaucho: "Gauchês (Rio Grande do Sul): use 'bah', 'tchê', 'tri', 'guri'.",
  paulista: "Paulistês (São Paulo): use 'mano', 'meu', 'trampo', 'da hora', 'zoar'.",
  baianes: "Baianês (Bahia): use 'meu rei', 'painho', 'vixe', 'oxente', com jeito manso.",
};

export async function bumpUsage(
  admin: SupabaseClient<Database>,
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
