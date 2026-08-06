import { createFileRoute } from "@tanstack/react-router";
import { Header } from "@/components/giria/Header";
import { Footer } from "@/components/giria/Footer";
import { AccentComparator } from "@/components/giria/AccentComparator";
import { ShareBanner } from "@/components/giria/ShareBanner";

export const Route = createFileRoute("/comparar")({
  validateSearch: (search: Record<string, unknown>) => ({
    frase: typeof search.frase === "string" ? search.frase.slice(0, 200) : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Comparador de Sotaques | GíriaFácil" },
      {
        name: "description",
        content:
          "Compare a mesma frase em Paulistês, Carioquês, Baianês, Mineirês, Gauchês e muito mais. Descubra como o Brasil fala diferente.",
      },
      { property: "og:title", content: "Comparador de Sotaques — GíriaFácil" },
      {
        property: "og:description",
        content: "Veja a mesma frase traduzida para vários sotaques do Brasil de uma só vez.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:url", content: "https://pixel-perfect-clone-15528.lovable.app/comparar" },
      {
        property: "og:image",
        content: "https://pixel-perfect-clone-15528.lovable.app/og-image.jpg",
      },
      {
        name: "twitter:image",
        content: "https://pixel-perfect-clone-15528.lovable.app/og-image.jpg",
      },
    ],
    links: [{ rel: "canonical", href: "https://pixel-perfect-clone-15528.lovable.app/comparar" }],
  }),
  component: CompararPage,
});

function CompararPage() {
  const { frase } = Route.useSearch();
  return (
    <div className="min-h-screen bg-bg">
      <div className="mx-auto max-w-[1200px] px-4 py-4 md:px-6 md:py-5 space-y-5">
        <Header />
        <h1 className="sr-only">Comparador de sotaques brasileiros</h1>
        <main className="space-y-5">
          <AccentComparator initialPhrase={frase} />
          <ShareBanner />
        </main>
        <Footer />
      </div>
    </div>
  );
}
