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
  // Norte
  acre: "Acreês (Acre): use 'mermão', 'suave', 'maneiro', 'top'.",
  rondonia: "Rondoniês (Rondônia): use 'tchê', 'bah', 'guri', 'suave'.",
  amazonas: "Amazonês (Amazonas): use 'mermão', 'visse', 'arretado', 'massa'.",
  para: "Paraensês (Pará): use 'mermão', 'oxente', 'visse', 'arretado'.",
  amapa: "Amapaês (Amapá): use 'mermão', 'suave', 'maneiro'.",
  tocantins: "Tocantinês (Tocantins): use 'tchê', 'bah', 'suave'.",
  // Nordeste
  maranhao: "Maranhensês (Maranhão): use 'oxente', 'meu rei', 'arretado', 'visse'.",
  piaui: "Piauiês (Piauí): use 'oxente', 'meu rei', 'visse', 'arretado'.",
  ceara: "Cearensês (Ceará): use 'oxente', 'meu rei', 'arretado', 'massa'.",
  "rio-grande-do-norte": "Potiguarês (Rio Grande do Norte): use 'meu rei', 'oxente', 'arretado', 'visse'.",
  paraiba: "Paraibês (Paraíba): use 'oxente', 'meu rei', 'arretado', 'visse'.",
  pernambuco: "Pernambuquês (Pernambuco): use 'oxente', 'meu rei', 'arretado', 'visse'.",
  alagoas: "Alagoanês (Alagoas): use 'oxente', 'meu rei', 'arretado', 'visse'.",
  sergipe: "Sergipanês (Sergipe): use 'oxente', 'meu rei', 'arretado', 'visse'.",
  baianes: "Baianês (Bahia): use 'meu rei', 'painho', 'vixe', 'oxente', com jeito manso.",
  // Centro-Oeste
  "mato-grosso": "Mato-Grossês (Mato Grosso): use 'tchê', 'bah', 'suave', 'guri'.",
  "mato-grosso-do-sul": "Sul-Mato-Grossês (Mato Grosso do Sul): use 'tchê', 'bah', 'suave', 'guri'.",
  goias: "Goianês (Goiás): use 'uai', 'sô', 'trem', 'trem bão'.",
  brasilia: "Brasilianês (Distrito Federal): use 'mano', 'meu', 'da hora', 'suave'.",
  // Sudeste
  paulista: "Paulistês (São Paulo): use 'mano', 'meu', 'trampo', 'da hora', 'zoar'.",
  carioca:
    "Carioca (Rio de Janeiro): use gírias como 'mermão', 'suave', 'irmão', 'caraca', 'maneiro'.",
  fluminense: "Fluminensês (Rio de Janeiro): use 'mermão', 'suave', 'irmão', 'caraca', 'maneiro'.",
  mineires: "Mineirês (Minas Gerais): use 'uai', 'sô', 'trem', 'cê', 'trem bão'.",
  capixaba: "Capixabês (Espírito Santo): use 'meu', 'mano', 'suave', 'da hora'.",
  // Sul
  parana: "Paranaensês (Paraná): use 'tchê', 'bah', 'suave', 'guri'.",
  "santa-catarina": "Catarinensês (Santa Catarina): use 'tchê', 'bah', 'suave', 'guri'.",
  gaucho: "Gauchês (Rio Grande do Sul): use 'bah', 'tchê', 'tri', 'guri'.",
  // Geral
  nordestino:
    "Nordestino (Pernambuco/Bahia/Ceará): use 'oxente', 'visse', 'meu rei', 'arretado', 'massa'.",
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
