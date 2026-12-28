/** Banco de mentira: só a votação funciona, guardada no navegador. */
const votos: Record<string, string> = {};

export async function sql(texto: TemplateStringsArray, ...v: unknown[]) {
  const q = texto.join("?");
  if (q.includes("INSERT INTO site_poll_votes")) {
    votos[String(v[1])] ??= String(v[2]);
    return [];
  }
  if (q.includes("site_poll_votes")) {
    const meu = votos[String(v[1])];
    return meu ? [{ option: meu, n: 1, meu: true }] : [];
  }
  if (q.includes("site_translation"))
    throw new Error("O tradutor precisa do site publicado e não funciona nesta versão de teste.");
  if (q.includes("INSERT INTO site_suggestions"))
    throw new Error("O envio precisa do site publicado e não funciona nesta versão de teste.");
  if (q.includes("site_suggestions") || q.includes("site_dictionary_likes")) return [];
  throw new Error("sem banco na demonstração");
}
