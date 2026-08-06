import { createFileRoute } from "@tanstack/react-router";
import { Header } from "@/components/giria/Header";
import { Footer } from "@/components/giria/Footer";
import { ChallengeSection } from "@/components/giria/ChallengeSection";
import { ShareBanner } from "@/components/giria/ShareBanner";

export const Route = createFileRoute("/desafio")({
  head: () => ({
    meta: [
      { title: "Desafio do Sotaque | GíriaFácil" },
      {
        name: "description",
        content:
          "Teste seus conhecimentos: adivinhe de qual estado ou região vem a frase do dia. Mantenha sua sequência e desafie os amigos no GíriaFácil.",
      },
      { property: "og:title", content: "Desafio do Sotaque — GíriaFácil" },
      {
        property: "og:description",
        content: "Adivinhe a origem da frase do dia e mostre que você entende de sotaques brasileiros.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:url", content: "https://pixel-perfect-clone-15528.lovable.app/desafio" },
      {
        property: "og:image",
        content: "https://pixel-perfect-clone-15528.lovable.app/og-image.jpg",
      },
      {
        name: "twitter:image",
        content: "https://pixel-perfect-clone-15528.lovable.app/og-image.jpg",
      },
    ],
    links: [{ rel: "canonical", href: "https://pixel-perfect-clone-15528.lovable.app/desafio" }],
  }),
  component: DesafioPage,
});

function DesafioPage() {
  return (
    <div className="min-h-screen bg-bg">
      <div className="mx-auto max-w-[1200px] px-4 py-4 md:px-6 md:py-5 space-y-5">
        <Header />
        <h1 className="sr-only">Desafio do Sotaque</h1>
        <main className="space-y-5">
          <ChallengeSection />
          <ShareBanner />
        </main>
        <Footer />
      </div>
    </div>
  );
}
