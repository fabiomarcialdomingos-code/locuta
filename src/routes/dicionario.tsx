import { createFileRoute } from "@tanstack/react-router";
import { Header } from "@/components/giria/Header";
import { Footer } from "@/components/giria/Footer";
import { DictionarySection } from "@/components/giria/DictionarySection";
import { ShareBanner } from "@/components/giria/ShareBanner";

export const Route = createFileRoute("/dicionario")({
  head: () => ({
    meta: [
      { title: "Dicionário de Gírias Brasileiras | GíriaFácil" },
      {
        name: "description",
        content:
          "Busque o significado, a origem e o estado de cada gíria brasileira. Curta suas favoritas e descubra as gírias em alta.",
      },
      { property: "og:title", content: "Dicionário de Gírias — GíriaFácil" },
      {
        property: "og:description",
        content: "Significado e origem das gírias de todas as regiões do Brasil.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:url", content: "https://pixel-perfect-clone-15528.lovable.app/dicionario" },
      {
        property: "og:image",
        content: "https://pixel-perfect-clone-15528.lovable.app/og-image.jpg",
      },
      {
        name: "twitter:image",
        content: "https://pixel-perfect-clone-15528.lovable.app/og-image.jpg",
      },
    ],
    links: [{ rel: "canonical", href: "https://pixel-perfect-clone-15528.lovable.app/dicionario" }],
  }),
  component: DicionarioPage,
});

function DicionarioPage() {
  return (
    <div className="min-h-screen bg-bg">
      <div className="mx-auto max-w-[1200px] px-4 py-4 md:px-6 md:py-5 space-y-5">
        <Header />
        <h1 className="sr-only">Dicionário de gírias brasileiras</h1>
        <main className="space-y-5">
          <DictionarySection />
          <ShareBanner />
        </main>
        <Footer />
      </div>
    </div>
  );
}
