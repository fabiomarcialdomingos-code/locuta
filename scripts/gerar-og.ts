/**
 * Desenha as imagens que aparecem quando um link do site é colado no WhatsApp.
 * Uso: bun scripts/gerar-og.ts  (precisa do Playwright com Chromium)
 */
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { AREAS } from "../src/lib/falares";
import { ESTADOS_MAPA, MAPA_VIEWBOX } from "../src/lib/mapa-brasil";

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT ?? "playwright");
const fonte = (f: string) =>
  readFileSync(new URL(`../src/assets/fonts/${f}`, import.meta.url)).toString("base64");

const pagina = (acima: string, titulo: string, abaixo: string, acesos: readonly string[]) => `
<style>
@font-face{font-family:U;src:url(data:font/woff2;base64,${fonte("unbounded-latin-wght-normal.woff2")});font-weight:200 900}
@font-face{font-family:F;src:url(data:font/woff2;base64,${fonte("figtree-latin-wght-normal.woff2")});font-weight:300 900}
*{margin:0;box-sizing:border-box}
body{width:1200px;height:630px;display:flex;background:#2c0a66;color:#1b0540;font:600 32px/1.3 F}
.m{width:500px;display:grid;place-items:center}
.t{flex:1;background:#ffd21f;padding:56px;display:flex;flex-direction:column;justify-content:center}
h1{font:800 ${titulo.length > 34 ? 48 : 58}px/1.12 U;letter-spacing:-.02em;margin:12px 0 24px}
b{font:800 34px U;margin-top:36px}
</style>
<div class="m"><svg viewBox="${MAPA_VIEWBOX}" width="450"><defs><pattern id="p" width="9" height="9" patternUnits="userSpaceOnUse"><circle cx="4.5" cy="4.5" r="3.5" fill="#fff"/></pattern><mask id="m"><rect width="613" height="639" fill="url(#p)"/></mask></defs><g mask="url(#m)">${ESTADOS_MAPA.map(
  (e) => `<path d="${e.d}" fill="${acesos.includes(e.uf) ? "#ffd21f" : "#6a3fc0"}"/>`,
).join("")}</g></svg></div>
<div class="t"><p>${acima}</p><h1>${titulo}</h1><p>${abaixo}</p><b>locuta</b></div>`;

const nav = await chromium.launch();
const p = await nav.newPage({ viewport: { width: 1200, height: 630 } });
const gravar = async (nome: string, html: string) => {
  await p.setContent(html);
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: new URL(`../public/og/${nome}.png`, import.meta.url).pathname });
};
const todos = ["RS", "PR", "MG", "BA", "PE", "CE", "MA", "PA", "GO"];
await gravar(
  "locuta",
  pagina(
    "Mandioca, aipim ou macaxeira?",
    "Como se fala em cada canto do Brasil",
    "Uma pergunta nova todo dia",
    todos,
  ),
);
await gravar(
  "hoje",
  pagina("Pergunta do dia", "Como você chama isto?", "Responda e veja quem mais fala assim", todos),
);
await gravar(
  "teste",
  pagina(
    "Teste de sotaque",
    "De onde é o seu jeito de falar?",
    "14 perguntas e um mapa só seu",
    todos,
  ),
);
for (const a of AREAS)
  await gravar(
    `area-${a.id}`,
    pagina("Eu falo como quem é", a.origem, "E você? Faça o teste", a.ufs),
  );
await nav.close();
