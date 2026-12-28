import palavras from "@/content/palavras.json";
import { BR_STATES } from "./br-states";
import type { DictionaryWord } from "./dictionary.functions";
import { slugDe } from "./slug";

const nomes = (ufs: string[]) =>
  ufs.map((uf) => BR_STATES.find((s) => s.uf === uf)?.name ?? uf).join(", ");

export async function buscarGirias(): Promise<DictionaryWord[]> {
  let doBanco: DictionaryWord[] = [];
  try {
    const { sql } = await import("@/lib/db.server");
    const rows = (await sql`
      SELECT id, word, region, state_uf, meaning, example, likes_count,
             locuta_confidence, locuta_origem, locuta_validated
      FROM site_dictionary_words
      ORDER BY likes_count DESC, word ASC
    `) as Omit<DictionaryWord, "slug" | "ufs">[];
    doBanco = rows.map((r) => ({
      ...r,
      slug: slugDe(r.word),
      ufs: r.state_uf ? [r.state_uf] : [],
    }));
  } catch (e) {
    console.error("Dicionário: banco indisponível, usando as palavras da casa.", e);
  }
  const vistas = new Set(doBanco.map((g) => g.slug));
  const daCasa = palavras
    .filter((p) => !vistas.has(p.slug))
    .map((p) => ({
      id: null,
      slug: p.slug,
      ufs: p.ufs,
      word: p.palavra,
      region: nomes(p.ufs.slice(0, 2)) + (p.ufs.length > 2 ? " e mais" : ""),
      state_uf: p.ufs[0] ?? null,
      meaning: `${p.significado}.`,
      example: p.exemplo,
      likes_count: 0,
      locuta_confidence: null,
      locuta_origem: null,
      locuta_validated: null,
    }));
  return [...doBanco, ...daCasa];
}
