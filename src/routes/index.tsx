import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Header, type TabId } from "@/components/giria/Header";
import { FeedSection } from "@/components/giria/FeedSection";
import { TranslatorSection } from "@/components/giria/TranslatorSection";
import { DictionarySection } from "@/components/giria/DictionarySection";
import { SuggestionsSection } from "@/components/giria/SuggestionsSection";
import { ShareBanner } from "@/components/giria/ShareBanner";
import { Footer } from "@/components/giria/Footer";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "GíriaFácil — Traduza e descubra gírias do Brasil" },
      {
        name: "description",
        content:
          "Feed diário de piadas, tradutor de sotaques regionais, dicionário de gírias e sugestões da comunidade.",
      },
      { property: "og:title", content: "GíriaFácil — Traduza e descubra gírias do Brasil" },
      {
        property: "og:description",
        content:
          "Feed diário de piadas, tradutor de sotaques regionais, dicionário de gírias e sugestões da comunidade.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const [active, setActive] = useState<TabId>("feed");

  return (
    <div className="min-h-screen bg-bg">
      <div className="mx-auto max-w-[1200px] px-4 py-4 md:px-6 md:py-5 space-y-5">
        <Header active={active} onChange={setActive} />
        <main className="space-y-5">
          {active === "feed" && <FeedSection />}
          {active === "tradutor" && <TranslatorSection />}
          {active === "dicionario" && <DictionarySection />}
          {active === "sugestoes" && <SuggestionsSection />}
          <ShareBanner />
        </main>
        <Footer />
      </div>
    </div>
  );
}
