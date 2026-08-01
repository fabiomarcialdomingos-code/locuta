import { createFileRoute } from "@tanstack/react-router";
import { Header } from "@/components/giria/Header";
import { Footer } from "@/components/giria/Footer";
import { InstitutionalPage } from "@/components/giria/InstitutionalPage";

export const Route = createFileRoute("/privacidade")({
  head: () => ({
    meta: [
      { title: "Privacidade — GíriaFácil" },
      {
        name: "description",
        content: "Como o GíriaFácil trata os dados de quem visita o site.",
      },
      { property: "og:title", content: "Política de Privacidade — GíriaFácil" },
      { property: "og:description", content: "Como o GíriaFácil trata os dados de quem visita." },
      { name: "robots", content: "index,follow" },
      { property: "og:url", content: "https://pixel-perfect-clone-15528.lovable.app/privacidade" },
    ],
    links: [
      { rel: "canonical", href: "https://pixel-perfect-clone-15528.lovable.app/privacidade" },
    ],
  }),
  component: PrivacidadePage,
});

function PrivacidadePage() {
  return (
    <div className="min-h-screen bg-bg">
      <div className="mx-auto max-w-[1200px] px-4 py-4 md:px-6 md:py-5 space-y-5">
        <Header />
        <InstitutionalPage title="Política de Privacidade" emoji="🔒">
          <p>
            O GíriaFácil respeita sua privacidade. Não pedimos cadastro, não coletamos nome, email
            ou telefone.
          </p>
          <h3>Identificação anônima</h3>
          <p>
            Geramos um identificador aleatório no seu navegador (guardado em <em>localStorage</em>)
            para evitar votos e curtidas duplicados. Ele não te identifica pessoalmente e você pode
            apagar limpando o armazenamento do site.
          </p>
          <h3>Conteúdo enviado</h3>
          <p>
            Suas respostas, sugestões e votos são armazenados de forma anônima e ficam associados
            apenas a esse identificador aleatório.
          </p>
          <h3>Cookies</h3>
          <p>Não usamos cookies de rastreamento. Apenas o armazenamento local descrito acima.</p>
          <h3>Contato</h3>
          <p>Dúvidas sobre privacidade: contato@giriafacil.app</p>
        </InstitutionalPage>
        <Footer />
      </div>
    </div>
  );
}
