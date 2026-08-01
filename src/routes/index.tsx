import { createFileRoute } from "@tanstack/react-router";
import { Header } from "@/components/giria/Header";
import { FeedSection } from "@/components/giria/FeedSection";
import { ShareBanner } from "@/components/giria/ShareBanner";
import { Footer } from "@/components/giria/Footer";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "GíriaFácil — Piadas, votação e ranking de gírias do Brasil" },
      {
        name: "description",
        content:
          "Feed diário de piadas, votação do dia, ranking das melhores gírias e interação com a comunidade brasileira.",
      },
      { property: "og:title", content: "GíriaFácil — Feed diário de gírias do Brasil" },
      {
        property: "og:description",
        content: "Piadas, votação, ranking e interações da comunidade GíriaFácil.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:url", content: "https://pixel-perfect-clone-15528.lovable.app/" },
      {
        property: "og:image",
        content: "https://pixel-perfect-clone-15528.lovable.app/og-image.jpg",
      },
      {
        name: "twitter:image",
        content: "https://pixel-perfect-clone-15528.lovable.app/og-image.jpg",
      },
    ],
    links: [{ rel: "canonical", href: "https://pixel-perfect-clone-15528.lovable.app/" }],
  }),
  component: HomePage,
});

function HomePage() {
  return (
    <div className="min-h-screen bg-bg">
      <div className="mx-auto max-w-[1200px] px-4 py-4 md:px-6 md:py-5 space-y-5">
        <Header />
        <h1 className="sr-only">GíriaFácil — Feed do dia</h1>
        <main className="space-y-5">
          <FeedSection />
          <ShareBanner />
        </main>
        <Footer />
      </div>
    </div>
  );
}
