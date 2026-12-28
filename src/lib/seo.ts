import { SITE_URL } from "./site";

/** Título, descrição e cartão de link de uma página. */
export function seo(o: { titulo: string; descricao: string; caminho: string; imagem?: string }) {
  const url = `${SITE_URL}${o.caminho}`;
  const imagem = `${SITE_URL}/og/${o.imagem ?? "locuta"}.png`;
  return {
    meta: [
      { title: o.titulo },
      { name: "description", content: o.descricao },
      { property: "og:title", content: o.titulo },
      { property: "og:description", content: o.descricao },
      { property: "og:type", content: "website" },
      { property: "og:url", content: url },
      { property: "og:image", content: imagem },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: imagem },
    ],
    links: [{ rel: "canonical", href: url }],
  };
}
