import { createFileRoute } from "@tanstack/react-router";
import { Pagina } from "@/components/locuta/Pagina";
import { SuggestionsSection } from "@/components/giria/SuggestionsSection";
import { ShareBanner } from "@/components/giria/ShareBanner";
import { SITE_URL } from "@/lib/site";

export const Route = createFileRoute("/sugestoes")({
  head: () => ({
    meta: [
      { title: "Sugira uma Gíria e Ajude a Crescer | Locuta" },
      {
        name: "description",
        content:
          "Envie novas gírias, piadas e sotaques da sua região com estado e cidade de origem e ajude a comunidade Locuta a crescer.",
      },
      { property: "og:title", content: "Sugestões da comunidade — Locuta" },
      {
        property: "og:description",
        content: "Contribua com gírias, piadas e sotaques do seu canto do Brasil.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:url", content: `${SITE_URL}/sugestoes` },
      {
        property: "og:image",
        content: `${SITE_URL}/og/locuta.png`,
      },
      {
        name: "twitter:image",
        content: `${SITE_URL}/og/locuta.png`,
      },
    ],
    links: [{ rel: "canonical", href: `${SITE_URL}/sugestoes` }],
  }),
  component: SugestoesPage,
});

function SugestoesPage() {
  return (
    <Pagina>
      <h1 className="sr-only">Sugestões da comunidade</h1>
      <>
        <SuggestionsSection />
        <ShareBanner />
      </>
    </Pagina>
  );
}
