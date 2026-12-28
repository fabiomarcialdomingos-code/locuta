/** Confere um endereço publicado. Uso: node scripts/conferir-site.mjs https://endereco */
const base = (process.argv[2] ?? "").replace(/\/$/, "");
const cabecalhos = process.env.VERCEL_AUTOMATION_BYPASS_SECRET
  ? { "x-vercel-protection-bypass": process.env.VERCEL_AUTOMATION_BYPASS_SECRET }
  : {};
const paginas = [
  ["/", 200, "Meu sotaque"],
  ["/hoje", 200, "Pergunta"],
  ["/teste", 200, "14 perguntas"],
  ["/desafio", 200, "Desafio"],
  ["/mapa/PI", 200, "Piauí"],
  ["/resultado/ceara-potiguar", 200, "Rio Grande do Norte"],
  ["/dicionario", 200, "/giria/"],
  ["/tradutor", 200, "Tradutor"],
  ["/privacidade", 200, "Google Analytics"],
  ["/sitemap.xml", 200, "/giria/"],
  ["/pagina-que-nao-existe", 404, ""],
  ["/saude", 200, '"ok":true'],
];
let falhas = 0;
for (const [caminho, status, trecho] of paginas) {
  const r = await fetch(base + caminho, { headers: cabecalhos, redirect: "manual" });
  const corpo = await r.text();
  const ok = r.status === status && corpo.includes(trecho);
  if (!ok) falhas++;
  console.log(ok ? "ok   " : "FALHA", r.status, caminho, caminho === "/saude" ? corpo : "");
}
const inicio = await (await fetch(base + "/", { headers: cabecalhos })).text();
const ga = inicio.match(/G-[A-Z0-9]{8,}/)?.[0];
if (!ga) falhas++;
console.log(ga ? `ok    Google Analytics ${ga}` : "FALHA Google Analytics ausente");
console.log(falhas ? `${falhas} falha(s)` : "Tudo certo");
process.exit(falhas ? 1 : 0);
