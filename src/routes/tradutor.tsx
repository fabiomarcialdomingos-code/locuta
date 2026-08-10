import { createFileRoute } from "@tanstack/react-router";
import { Header } from "@/components/giria/Header";
import { Footer } from "@/components/giria/Footer";
import { TranslatorSection } from "@/components/giria/TranslatorSection";
import { ShareBanner } from "@/components/giria/ShareBanner";
import { SITE_URL } from "@/lib/site";

export const Route = createFileRoute("/tradutor")({
  validateSearch: (search: Record<string, unknown>) => ({
    frase: typeof search.frase === "string" ? search.frase.slice(0, 200) : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Tradutor de Sotaques do Brasil | GíriaFácil" },
      {
        name: "description",
        content:
          "Traduza qualquer frase para Carioquês, Baianês, Mineirês, Gauchês, Paulistês ou Nordestês com IA e compartilhe o resultado.",
      },
      { property: "og:title", content: "Tradutor de Sotaques — GíriaFácil" },
      {
        property: "og:description",
        content: "Escreva uma frase e veja como ela soa em cada sotaque brasileiro.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:url", content: `${SITE_URL}/tradutor` },
      {
        property: "og:image",
        content: `${SITE_URL}/og-image.jpg`,
      },
      {
        name: "twitter:image",
        content: `${SITE_URL}/og-image.jpg`,
      },
    ],
    links: [{ rel: "canonical", href: `${SITE_URL}/tradutor` }],
  }),
  component: TradutorPage,
});

function TradutorPage() {
  const { frase } = Route.useSearch();
  return (
    <div className="min-h-screen bg-bg">
      <div className="mx-auto max-w-[1200px] px-4 py-4 md:px-6 md:py-5 space-y-5">
        <Header />
        <h1 className="sr-only">Tradutor de sotaques regionais</h1>
        <main className="space-y-5">
          <TranslatorSection initialPhrase={frase} />
          <ShareBanner />
        </main>
        <Footer />
      </div>
    </div>
  );
}
