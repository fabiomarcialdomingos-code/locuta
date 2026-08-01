import { createFileRoute } from "@tanstack/react-router";
import { Header } from "@/components/giria/Header";
import { Footer } from "@/components/giria/Footer";
import { InstitutionalPage } from "@/components/giria/InstitutionalPage";

export const Route = createFileRoute("/contato")({
  head: () => ({
    meta: [
      { title: "Contato — GíriaFácil" },
      { name: "description", content: "Fale com o time do GíriaFácil." },
      { property: "og:title", content: "Contato — GíriaFácil" },
      { property: "og:description", content: "Fale com o time do GíriaFácil." },
      { name: "robots", content: "index,follow" },
      { property: "og:url", content: "https://pixel-perfect-clone-15528.lovable.app/contato" },
    ],
    links: [{ rel: "canonical", href: "https://pixel-perfect-clone-15528.lovable.app/contato" }],
  }),
  component: ContatoPage,
});

function ContatoPage() {
  return (
    <div className="min-h-screen bg-bg">
      <div className="mx-auto max-w-[1200px] px-4 py-4 md:px-6 md:py-5 space-y-5">
        <Header />
        <InstitutionalPage title="Contato" emoji="💬">
          <p>
            Quer sugerir uma parceria, reportar um problema, dar uma ideia ou só mandar um "oi"?
            Manda pra gente!
          </p>
          <ul>
            <li>
              <strong>Email:</strong>{" "}
              <a href="mailto:contato@giriafacil.app">contato@giriafacil.app</a>
            </li>
            <li>
              <strong>Sugestões de conteúdo:</strong> use o formulário da aba <em>Sugestões</em> na
              página de Ferramentas.
            </li>
          </ul>
          <p>Respondemos em até 3 dias úteis. 💛</p>
        </InstitutionalPage>
        <Footer />
      </div>
    </div>
  );
}
