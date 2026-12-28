import type { sql as sqlType } from "@/lib/db.server";
import { SOTAQUES, type SotaqueId, type TranslatorMode } from "./br-states";

export const MODE_INSTRUCTIONS: Record<TranslatorMode, string> = {
  default: "Reescreva no sotaque escolhido de forma natural, curta e engraçada.",
  delivery:
    "Reescreva como se fosse uma mensagem pra entregador de comida no sotaque escolhido — direta e amigável, com emoji de comida.",
  banco:
    "Reescreva como se fosse atendimento de banco/atendente muito educado, mas mantendo o sotaque escolhido — soar cordial.",
  role: "Reescreva como se estivesse combinando um rolê com amigos, no sotaque escolhido, animado, com um emoji de festa.",
  sarcastico:
    "Reescreva de forma sarcástica e debochada, no sotaque escolhido, com pitada de ironia.",
  formal: "Reescreva em tom formal e polido, mantendo apenas leves traços do sotaque escolhido.",
  caotico:
    "Reescreva de forma exagerada, caótica e cheia de gírias no sotaque escolhido — modo caos total.",
};

export const ACCENT_HINT: Record<SotaqueId, string> = {
  acre: "Acreano (AC): use só o que couber de 'de rocha', 'brocado', 'rapaz', 'mano'. Não use gírias marcantes de outros estados.",
  rondonia:
    "Rondoniense (RO): use só o que couber de 'mano', 'brocado', 'rapaz', com fala misturada de Norte e Sul. Não use gírias marcantes de outros estados.",
  amazonas:
    "Amazonense (AM): use só o que couber de 'mano', 'maninho', 'leso', 'até o tucupi', 'maceta', 'brocado'. Não use gírias marcantes de outros estados.",
  para: "Paraense (PA): use só o que couber de 'égua', 'pai d'égua', 'mana', 'só o creme', e o tu bem conjugado. Não use gírias marcantes de outros estados.",
  amapa:
    "Amapaense (AP): use só o que couber de 'égua', 'de rocha', 'pai d'égua', 'mano'. Não use gírias marcantes de outros estados.",
  tocantins:
    "Tocantinense (TO): use só o que couber de 'isturdia', 'capar o gato', 'uai', 'rapaz'. Não use gírias marcantes de outros estados.",
  maranhao:
    "Maranhense (MA): use só o que couber de 'éguas', 'hein hein', 'piqueno', 'é bem ali', e o tu bem conjugado. Não use gírias marcantes de outros estados.",
  piaui:
    "Piauiense (PI): use só o que couber de 'marminino', 'rapaz', 'dar fé', 'liseira', 'vixe'. Não use gírias marcantes de outros estados.",
  ceara:
    "Cearense (CE): use só o que couber de 'macho', 'marminino', 'arre égua', 'avexado', 'abirobado', 'vixe'. Não use gírias marcantes de outros estados.",
  "rio-grande-do-norte":
    "Potiguar (RN): use só o que couber de 'boy', 'boyzinha', 'pantim', 'arengar', 'oxe'. Não use gírias marcantes de outros estados.",
  paraiba:
    "Paraibano (PB): use só o que couber de 'oxente', 'bexiga lixa', 'mangar', 'visse', 'arretado'. Não use gírias marcantes de outros estados.",
  pernambuco:
    "Pernambucano (PE): use só o que couber de 'visse', 'oxe', 'arretado', 'massa', 'pantim', 'virado no mói de coentro'. Não use gírias marcantes de outros estados.",
  alagoas:
    "Alagoano (AL): use só o que couber de 'oxe', 'aperreio', 'amostrado', 'vixe', 'visse'. Não use gírias marcantes de outros estados.",
  sergipe:
    "Sergipano (SE): use só o que couber de 'oxe', 'cabrunco', 'só a gota', 'vixe'. Não use gírias marcantes de outros estados.",
  baianes:
    "Baiano (BA): use só o que couber de 'oxe', 'véi', 'massa', 'barril', 'meu rei', 'painho', 'lá ele'. Não use gírias marcantes de outros estados.",
  "mato-grosso":
    "Mato-grossense (MT): use só o que couber de 'vôte', 'digoreste', 'guri', 'tchá por Deus', 'agora quando'. Não use gírias marcantes de outros estados.",
  "mato-grosso-do-sul":
    "Sul-mato-grossense (MS): use só o que couber de 'guri', 'tereré', 'vou picar a mula', com influência do Paraguai. Não use gírias marcantes de outros estados.",
  goias:
    "Goiano (GO): use só o que couber de 'uai', 'trem', 'anêim', 'bão demais da conta', 'capar o gato'. Não use gírias marcantes de outros estados.",
  brasilia:
    "Brasiliense (DF): use só o que couber de 'véi', 'paia', 'massa', 'morgado', 'de boa'. Não use gírias marcantes de outros estados.",
  paulista:
    "Paulista (SP): use só o que couber de 'meu', 'mano', 'da hora', 'trampo', 'firmeza', 'embaçado'. Não use gírias marcantes de outros estados.",
  carioca:
    "Carioca (RJ): use só o que couber de 'mermão', 'coé', 'já é', 'maneiro', 'caô', 'bolado'. Não use gírias marcantes de outros estados.",
  fluminense:
    "Fluminense, do interior do Rio (RJ): use só o que couber de 'maneiro', 'meter o pé', 'caraca', e em Campos 'cabrunco'. Não use gírias marcantes de outros estados.",
  mineires:
    "Mineiro (MG): use só o que couber de 'uai', 'sô', 'trem', 'nó', 'cê', 'cadim', cortando o fim das palavras. Não use gírias marcantes de outros estados.",
  capixaba:
    "Capixaba (ES): use só o que couber de 'pocar', 'iá', 'maneiro', 'toda vida'. Não use gírias marcantes de outros estados.",
  parana:
    "Paranaense (PR): use só o que couber de 'piá', 'capaz', 'loque', 'djanho', 'pia do céu'. Não use gírias marcantes de outros estados.",
  "santa-catarina":
    "Catarinense, da ilha (SC): use só o que couber de 'mô quirido', 'istepô', 'tanso', 'segue toda vida', e o tu bem conjugado. Não use gírias marcantes de outros estados.",
  gaucho:
    "Gaúcho (RS): use só o que couber de 'bah', 'tchê', 'tri', 'guri', 'capaz', com tu. Não use gírias marcantes de outros estados.",
  nordestino:
    "Nordestino em geral (NE): use só o que couber de 'oxente', 'vixe', 'arretado', 'avexado'. Não use gírias marcantes de outros estados.",
};

export async function bumpUsage(sql: typeof sqlType, anonId: string, day: string) {
  await sql`
    INSERT INTO site_translation_usage (anon_id, day, count, updated_at)
    VALUES (${anonId}, ${day}, 1, now())
    ON CONFLICT (anon_id, day) DO UPDATE SET
      count = site_translation_usage.count + 1,
      updated_at = now()
  `;
}

// O llama-3.3-70b-versatile foi desligado pela Groq em 16/08/2026.
export const MODELO_IA = "openai/gpt-oss-120b";

export async function traduzirComIA(
  phrase: string,
  accentId: SotaqueId,
  mode: TranslatorMode,
  apiKey: string,
): Promise<string> {
  const accentLabel = SOTAQUES.find((s) => s.id === accentId)?.label ?? accentId;
  const system = [
    `Você é um tradutor de sotaques regionais do Brasil. ${ACCENT_HINT[accentId]}`,
    MODE_INSTRUCTIONS[mode],
    `Traduza a frase original mantendo o mesmo sentido. Limite: 240 caracteres.`,
    `Responda APENAS a frase traduzida, sem aspas, sem prefixo, sem explicação.`,
  ].join("\n");

  let resposta: Response;
  try {
    resposta = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: MODELO_IA,
        // Folga para o raciocínio do modelo, que não aparece na resposta.
        max_completion_tokens: 1024,
        reasoning_effort: "low",
        include_reasoning: false,
        temperature: 0.7,
        messages: [
          { role: "system", content: system },
          { role: "user", content: `Frase original: "${phrase}"\nSotaque destino: ${accentLabel}` },
        ],
      }),
    });
  } catch (e) {
    console.error("Tradutor: sem conexão com a Groq.", e);
    throw new Error("Não consegui traduzir agora. Tenta de novo!");
  }
  if (resposta.status === 429) throw new Error("Muita gente traduzindo agora, tenta em 1 minuto.");
  if (!resposta.ok) {
    console.error(`Tradutor: Groq respondeu ${resposta.status}`, await resposta.text());
    throw new Error("Não consegui traduzir agora. Tenta de novo!");
  }
  const dados = (await resposta.json()) as { choices?: { message?: { content?: string } }[] };
  return (dados.choices?.[0]?.message?.content ?? "")
    .trim()
    .replace(/^["'“]|["'”]$/g, "")
    .slice(0, 300);
}
