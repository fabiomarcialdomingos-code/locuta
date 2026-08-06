import { createFileRoute } from "@tanstack/react-router";
import { Header } from "@/components/giria/Header";
import { Footer } from "@/components/giria/Footer";
import { MapSection } from "@/components/giria/MapSection";
import { ShareBanner } from "@/components/giria/ShareBanner";
import { BR_STATES } from "@/lib/br-states";

export const Route = createFileRoute("/mapa/$uf")({
  head: ({ params }) => {
    const uf = (params.uf ?? "").toUpperCase();
    const state = BR_STATES.find((s) => s.uf === uf);
    const title = state ? `Gírias de ${state.name} (${uf}) | GíriaFácil` : `Mapa de Gírias | GíriaFácil`;
    const description = state
      ? `Descubra gírias e expressões típicas de ${state.name}. Origem, significado e exemplos de ${state.name} no GíriaFácil.`
      : "Explore gírias brasileiras por estado e região no mapa interativo do GíriaFácil.";
    const url = `https://pixel-perfect-clone-15528.lovable.app/mapa/${uf}`;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
        { property: "og:url", content: url },
        {
          property: "og:image",
          content: "https://pixel-perfect-clone-15528.lovable.app/og-image.jpg",
        },
        {
          name: "twitter:image",
          content: "https://pixel-perfect-clone-15528.lovable.app/og-image.jpg",
        },
      ],
      links: [{ rel: "canonical", href: url }],
    };
  },
  component: MapaUfPage,
});

function MapaUfPage() {
  const { uf } = Route.useParams();
  return (
    <div className="min-h-screen bg-bg">
      <div className="mx-auto max-w-[1200px] px-4 py-4 md:px-6 md:py-5 space-y-5">
        <Header />
        <h1 className="sr-only">Gírias por estado</h1>
        <main className="space-y-5">
          <MapSection initialUf={uf.toUpperCase()} />
          <ShareBanner />
        </main>
        <Footer />
      </div>
    </div>
  );
}
