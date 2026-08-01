import { createFileRoute } from "@tanstack/react-router";
import { Header } from "@/components/giria/Header";
import { Footer } from "@/components/giria/Footer";
import { InstitutionalPage } from "@/components/giria/InstitutionalPage";

export const Route = createFileRoute("/termos")({
  head: () => ({
    meta: [
      { title: "Termos de Uso — GíriaFácil" },
      {
        name: "description",
        content: "Termos e condições de uso da plataforma GíriaFácil.",
      },
      { property: "og:title", content: "Termos de Uso — GíriaFácil" },
      { property: "og:description", content: "Termos e condições de uso do GíriaFácil." },
      { name: "robots", content: "index,follow" },
      { property: "og:url", content: "https://pixel-perfect-clone-15528.lovable.app/termos" },
    ],
    links: [{ rel: "canonical", href: "https://pixel-perfect-clone-15528.lovable.app/termos" }],
  }),
  component: TermosPage,
});

function TermosPage() {
  return (
    <div className="min-h-screen bg-bg">
      <div className="mx-auto max-w-[1200px] px-4 py-4 md:px-6 md:py-5 space-y-5">
        <Header />
        <InstitutionalPage title="Termos de Uso" emoji="📄">
          <p>
            Ao utilizar o GíriaFácil, você concorda com estes termos. O serviço é oferecido
            gratuitamente, sem cadastro, com finalidade cultural e de entretenimento.
          </p>
          <h3>Uso da plataforma</h3>
          <p>
            Você pode traduzir, buscar e sugerir conteúdo desde que não envie material ilegal,
            ofensivo, discriminatório, spam ou que viole direitos de terceiros. Sugestões
            inadequadas serão removidas.
          </p>
          <h3>Conteúdo enviado</h3>
          <p>
            Ao enviar sugestões, você concede ao GíriaFácil o direito de publicá-las, editá-las e
            distribuí-las na plataforma. Não coletamos dados pessoais para essa finalidade.
          </p>
          <h3>Limitações</h3>
          <p>
            O tradutor usa inteligência artificial e pode conter erros ou interpretações culturais
            imprecisas. Use o serviço com bom humor e senso crítico.
          </p>
          <h3>Alterações</h3>
          <p>Podemos atualizar estes termos a qualquer momento. A versão vigente é sempre esta.</p>
        </InstitutionalPage>
        <Footer />
      </div>
    </div>
  );
}
