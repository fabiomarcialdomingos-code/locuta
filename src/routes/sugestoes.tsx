import { createFileRoute } from "@tanstack/react-router";
import { Header } from "@/components/giria/Header";
import { Footer } from "@/components/giria/Footer";
import { SuggestionsSection } from "@/components/giria/SuggestionsSection";
import { ShareBanner } from "@/components/giria/ShareBanner";

export const Route = createFileRoute("/sugestoes")({
  head: () => ({
    meta: [
      { title: "Sugira uma Gíria e Ajude a Crescer | GíriaFácil" },
      {
        name: "description",
        content:
          "Envie novas gírias, piadas e sotaques da sua região com estado e cidade de origem e ajude a comunidade GíriaFácil a crescer.",
      },
      { property: "og:title", content: "Sugestões da comunidade — GíriaFácil" },
      {
        property: "og:description",
        content: "Contribua com gírias, piadas e sotaques do seu canto do Brasil.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:url", content: "https://pixel-perfect-clone-15528.lovable.app/sugestoes" },
      {
        property: "og:image",
        content: "https://pixel-perfect-clone-15528.lovable.app/og-image.jpg",
      },
      {
        name: "twitter:image",
        content: "https://pixel-perfect-clone-15528.lovable.app/og-image.jpg",
      },
    ],
    links: [{ rel: "canonical", href: "https://pixel-perfect-clone-15528.lovable.app/sugestoes" }],
  }),
  component: SugestoesPage,
});

function SugestoesPage() {
  return (
    <div className="min-h-screen bg-bg">
      <div className="mx-auto max-w-[1200px] px-4 py-4 md:px-6 md:py-5 space-y-5">
        <Header />
        <h1 className="sr-only">Sugestões da comunidade</h1>
        <main className="space-y-5">
          <SuggestionsSection />
          <ShareBanner />
        </main>
        <Footer />
      </div>
    </div>
  );
}
