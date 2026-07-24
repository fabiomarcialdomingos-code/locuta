import { createFileRoute } from "@tanstack/react-router";
import { Header } from "@/components/giria/Header";
import { Footer } from "@/components/giria/Footer";
import { TranslatorSection } from "@/components/giria/TranslatorSection";
import { DictionarySection } from "@/components/giria/DictionarySection";
import { SuggestionsSection } from "@/components/giria/SuggestionsSection";
import { ShareBanner } from "@/components/giria/ShareBanner";

export const Route = createFileRoute("/ferramentas")({
  head: () => ({
    meta: [
      { title: "Ferramentas — Tradutor, Dicionário e Sugestões | GíriaFácil" },
      {
        name: "description",
        content:
          "Tradutor de sotaques regionais (Carioquês, Baianês, Mineirês, Gauchês, Paulistês, Nordestês), dicionário de gírias e sugestões da comunidade.",
      },
      { property: "og:title", content: "GíriaFácil — Ferramentas" },
      {
        property: "og:description",
        content: "Tradutor, dicionário e sugestões de gírias do Brasil.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: FerramentasPage,
});

function FerramentasPage() {
  return (
    <div className="min-h-screen bg-bg">
      <div className="mx-auto max-w-[1200px] px-4 py-4 md:px-6 md:py-5 space-y-5">
        <Header />
        <h1 className="sr-only">Ferramentas do GíriaFácil</h1>
        <main className="space-y-5">
          <section id="tradutor" className="scroll-mt-24">
            <TranslatorSection />
          </section>
          <section id="dicionario" className="scroll-mt-24">
            <DictionarySection />
          </section>
          <section id="sugestoes" className="scroll-mt-24">
            <SuggestionsSection />
          </section>
          <ShareBanner />
        </main>
        <Footer />
      </div>
    </div>
  );
}
