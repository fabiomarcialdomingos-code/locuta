/**
 * Versão do site em um arquivo só, para testar sem publicar.
 * Uso: npx vite build --config demo/vite.config.ts  (sai em demo/dist/index.html)
 */
import { resolve } from "node:path";
import tailwindcss from "@tailwindcss/vite";
import viteReact from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";

const aqui = import.meta.dirname;
const src = resolve(aqui, "../src");

const trocas: Plugin = {
  name: "trocas-da-demo",
  enforce: "pre",
  async resolveId(id, de, op) {
    if (id === "@tanstack/react-start") return resolve(aqui, "react-start.ts");
    const r = await this.resolve(id, de, { ...op, skipSelf: true });
    if (r?.id === resolve(src, "lib/dia.ts") && de !== resolve(aqui, "dia.ts"))
      return resolve(aqui, "dia.ts");
    if (r?.id === resolve(src, "lib/cartao.ts") && de !== resolve(aqui, "cartao.ts"))
      return resolve(aqui, "cartao.ts");
    if (r?.id === resolve(src, "lib/db.server.ts")) return resolve(aqui, "db.server.ts");
    return r;
  },
};

const umArquivo: Plugin = {
  name: "um-arquivo",
  enforce: "post",
  generateBundle(_, pacote) {
    const html = pacote["index.html"];
    if (html?.type !== "asset") return;
    let s = String(html.source);
    for (const [nome, a] of Object.entries(pacote)) {
      if (a.type === "chunk") {
        s = s.replace(/<script type="module"[^>]*><\/script>/, "");
        const codigo = a.code
          .replaceAll("__VITE_PRELOAD__", "void 0")
          .replaceAll("</script", "<\\/script");
        s = s.replace("</body>", () => `<script type="module">${codigo}</script></body>`);
      } else if (nome.endsWith(".css")) {
        s = s.replace(/<link rel="stylesheet"[^>]*>/, () => `<style>${String(a.source)}</style>`);
      } else continue;
      delete pacote[nome];
    }
    html.source = s;
  },
};

export default defineConfig({
  root: aqui,
  base: "./",
  publicDir: false,
  resolve: { alias: { "@": src } },
  plugins: [trocas, tailwindcss(), viteReact(), umArquivo],
  build: {
    outDir: "dist",
    assetsInlineLimit: 1e6,
    cssCodeSplit: false,
    modulePreload: false,
    rollupOptions: { output: { codeSplitting: false } },
  },
});
