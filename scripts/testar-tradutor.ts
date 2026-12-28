/** Testa a IA do tradutor de verdade. Uso: GROQ_API_KEY no ambiente, depois  bun scripts/testar-tradutor.ts */
import { traduzirComIA } from "../src/lib/translator.server";

const chave = process.env.GROQ_API_KEY;
if (!chave) {
  console.error("Defina GROQ_API_KEY antes de rodar.");
  process.exit(1);
}
const frase = "Menino, vem logo que o almoço está pronto";
for (const sotaque of ["ceara", "gaucho", "mineires", "para"] as const) {
  const texto = await traduzirComIA(frase, sotaque, "default", chave);
  if (!texto) throw new Error(`Tradução vazia para ${sotaque}`);
  console.log(`${sotaque}: ${texto}`);
}
