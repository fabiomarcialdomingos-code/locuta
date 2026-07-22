import { createFileRoute } from "@tanstack/react-router";
import { Header } from "@/components/giria/Header";
import { FeedSection } from "@/components/giria/FeedSection";
import { TranslatorSection } from "@/components/giria/TranslatorSection";
import { DictionarySection } from "@/components/giria/DictionarySection";
import { SuggestionsSection } from "@/components/giria/SuggestionsSection";
import { ShareBanner } from "@/components/giria/ShareBanner";
import { Footer } from "@/components/giria/Footer";

export const Route = createFileRoute("/")({
  component: Index,
});

function Index() {
  return (
    <div className="min-h-screen bg-bg">
      <div className="mx-auto max-w-[1200px] px-4 py-4 md:px-6 md:py-5 space-y-5">
        <Header active="feed" />
        <main className="space-y-5">
          <FeedSection />
          <TranslatorSection />
          <DictionarySection />
          <SuggestionsSection />
          <ShareBanner />
        </main>
        <Footer />
      </div>
    </div>
  );
}
