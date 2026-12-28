/**
 * Cria as tabelas novas e grava o conteúdo de 2027 no banco.
 * Só acrescenta: não altera nem apaga nada do que já existe no site.
 * Uso: DATABASE_URL definida no ambiente, depois  node scripts/carregar-banco.mjs
 */
import { readFileSync } from "node:fs";
import { neon } from "@neondatabase/serverless";

if (!process.env.DATABASE_URL) {
  console.error("Defina DATABASE_URL antes de rodar.");
  process.exit(1);
}
const sql = neon(process.env.DATABASE_URL);
const ler = (c) => readFileSync(new URL(`../${c}`, import.meta.url), "utf8");

const comandos = ler("db/tabelas.sql")
  .replace(/^\s*--.*$/gm, "")
  .split(";")
  .map((c) => c.trim())
  .filter(Boolean);
for (const c of comandos) await sql(c);

const agenda = JSON.parse(ler("src/content/agenda-2027.json"));
for (const [tipo, dias] of Object.entries(agenda)) {
  const pares = Object.entries(dias);
  for (let i = 0; i < pares.length; i += 100) {
    const lote = pares.slice(i, i + 100);
    await sql(
      `INSERT INTO site_agenda (tipo, dia, conteudo)
       SELECT $1, d::date, c::jsonb FROM unnest($2::text[], $3::text[]) AS t(d, c)
       ON CONFLICT (tipo, dia) DO UPDATE SET conteudo = EXCLUDED.conteudo`,
      [tipo, lote.map(([d]) => d), lote.map(([, c]) => JSON.stringify(c))],
    );
  }
}
const resumo = await sql(
  "SELECT tipo, count(*)::int AS n, min(dia)::text AS de, max(dia)::text AS ate FROM site_agenda GROUP BY tipo ORDER BY tipo",
);
console.table(resumo);
