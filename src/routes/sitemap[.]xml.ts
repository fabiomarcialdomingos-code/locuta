import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";
import { BR_STATES } from "@/lib/br-states";
import { SITE_URL } from "@/lib/site";

const BASE_URL = `${SITE_URL}`;

interface SitemapEntry {
  path: string;
  changefreq?: "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never";
  priority?: string;
}

const entries: SitemapEntry[] = [
  { path: "/", changefreq: "daily", priority: "1.0" },
  { path: "/hoje", changefreq: "daily", priority: "0.9" },
  { path: "/teste", changefreq: "monthly", priority: "0.9" },
  { path: "/desafio", changefreq: "daily", priority: "0.8" },
  { path: "/mapa", changefreq: "weekly", priority: "0.7" },
  { path: "/comparar", changefreq: "monthly", priority: "0.5" },
  { path: "/tradutor", changefreq: "weekly", priority: "0.9" },
  { path: "/dicionario", changefreq: "weekly", priority: "0.9" },
  { path: "/sugestoes", changefreq: "weekly", priority: "0.7" },
  { path: "/sobre", changefreq: "monthly", priority: "0.4" },
  { path: "/contato", changefreq: "monthly", priority: "0.4" },
  { path: "/termos", changefreq: "yearly", priority: "0.2" },
  { path: "/privacidade", changefreq: "yearly", priority: "0.2" },
];

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const { buscarGirias } = await import("@/lib/dictionary.server");
        const girias = await buscarGirias();
        const todas: SitemapEntry[] = [
          ...entries,
          ...BR_STATES.map((e) => ({ path: `/mapa/${e.uf}`, priority: "0.6" })),
          ...[...new Set(girias.map((g) => g.slug))].map((slug) => ({
            path: `/giria/${slug}`,
            priority: "0.6",
          })),
        ];
        const urls = todas.map((e) =>
          [
            `  <url>`,
            `    <loc>${BASE_URL}${e.path}</loc>`,
            e.changefreq ? `    <changefreq>${e.changefreq}</changefreq>` : null,
            e.priority ? `    <priority>${e.priority}</priority>` : null,
            `  </url>`,
          ]
            .filter(Boolean)
            .join("\n"),
        );

        const xml = [
          `<?xml version="1.0" encoding="UTF-8"?>`,
          `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`,
          ...urls,
          `</urlset>`,
        ].join("\n");

        return new Response(xml, {
          headers: {
            "Content-Type": "application/xml",
            "Cache-Control": "public, max-age=3600",
          },
        });
      },
    },
  },
});
