import { createFileRoute } from "@tanstack/react-router";
import { Header } from "@/components/giria/Header";
import { Footer } from "@/components/giria/Footer";
import { MapSection } from "@/components/giria/MapSection";
import { ShareBanner } from "@/components/giria/ShareBanner";

export const Route = createFileRoute("/mapa")({
  head: () => ({
    meta: [
      { title: "Mapa de Gírias do Brasil | GíriaFácil" },
      {
        name: "description",
        content:
          "Explore gírias brasileiras por estado e região. Descubra expressões locais, origem, significado e curta as favoritas no mapa interativo do GíriaFácil.",
      },
      { property: "og:title", content: "Mapa de Gírias do Brasil — GíriaFácil" },
      {
        property: "og:description",
        content: "Clique em cada região e descubra as gírias de todos os estados brasileiros.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:url", content: "https://pixel-perfect-clone-15528.lovable.app/mapa" },
      {
        property: "og:image",
        content: "https://pixel-perfect-clone-15528.lovable.app/og-image.jpg",
      },
      {
        name: "twitter:image",
        content: "https://pixel-perfect-clone-15528.lovable.app/og-image.jpg",
      },
    ],
    links: [{ rel: "canonical", href: "https://pixel-perfect-clone-15528.lovable.app/mapa" }],
  }),
  component: MapaPage,
});

function MapaPage() {
  return (
    <div className="min-h-screen bg-bg">
      <div className="mx-auto max-w-[1200px] px-4 py-4 md:px-6 md:py-5 space-y-5">
        <Header />
        <h1 className="sr-only">Mapa de gírias do Brasil</h1>
        <main className="space-y-5">
          <MapSection />
          <ShareBanner />
        </main>
        <Footer />
      </div>
    </div>
  );
}
