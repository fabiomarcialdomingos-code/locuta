import { createFileRoute } from "@tanstack/react-router";
import { Pagina } from "@/components/locuta/Pagina";
import { AccentComparator } from "@/components/giria/AccentComparator";
import { ShareBanner } from "@/components/giria/ShareBanner";
import { SITE_URL } from "@/lib/site";

export const Route = createFileRoute("/comparar")({
  validateSearch: (search: Record<string, unknown>) => ({
    frase: typeof search.frase === "string" ? search.frase.slice(0, 200) : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Comparador de Sotaques | Locuta" },
      {
        name: "description",
        content:
          "Compare a mesma frase em Paulistês, Carioquês, Baianês, Mineirês, Gauchês e muito mais. Descubra como o Brasil fala diferente.",
      },
      { property: "og:title", content: "Comparador de Sotaques — Locuta" },
      {
        property: "og:description",
        content: "Veja a mesma frase traduzida para vários sotaques do Brasil de uma só vez.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:url", content: `${SITE_URL}/comparar` },
      {
        property: "og:image",
        content: `${SITE_URL}/og/locuta.png`,
      },
      {
        name: "twitter:image",
        content: `${SITE_URL}/og/locuta.png`,
      },
    ],
    links: [{ rel: "canonical", href: `${SITE_URL}/comparar` }],
  }),
  component: CompararPage,
});

function CompararPage() {
  const { frase } = Route.useSearch();
  return (
    <Pagina>
      <h1 className="sr-only">Comparador de sotaques brasileiros</h1>
      <>
        <AccentComparator initialPhrase={frase} />
        <ShareBanner />
      </>
    </Pagina>
  );
}
