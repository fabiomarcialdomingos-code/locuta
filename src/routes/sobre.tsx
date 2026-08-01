import { createFileRoute } from "@tanstack/react-router";
import { Header } from "@/components/giria/Header";
import { Footer } from "@/components/giria/Footer";
import { InstitutionalPage } from "@/components/giria/InstitutionalPage";

export const Route = createFileRoute("/sobre")({
  head: () => ({
    meta: [
      { title: "Sobre — GíriaFácil" },
      {
        name: "description",
        content:
          "Conheça o GíriaFácil: o Brasil todo num tradutor. Feito para celebrar os sotaques e a criatividade brasileira.",
      },
      { property: "og:title", content: "Sobre o GíriaFácil" },
      {
        property: "og:description",
        content: "Traduza, descubra e compartilhe gírias brasileiras de todos os sotaques.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { property: "og:url", content: "https://pixel-perfect-clone-15528.lovable.app/sobre" },
    ],
    links: [{ rel: "canonical", href: "https://pixel-perfect-clone-15528.lovable.app/sobre" }],
  }),
  component: SobrePage,
});

function SobrePage() {
  return (
    <div className="min-h-screen bg-bg">
      <div className="mx-auto max-w-[1200px] px-4 py-4 md:px-6 md:py-5 space-y-5">
        <Header />
        <InstitutionalPage title="Sobre o GíriaFácil" emoji="😎">
          <p>
            O <strong>GíriaFácil</strong> nasceu de um propósito simples: mostrar que o Brasil não
            fala uma língua só — fala várias, com jeito próprio de cada canto. Aqui a gente traduz,
            descobre e compartilha as gírias e expressões que dão sabor a cada região.
          </p>
          <p>
            Nosso tradutor entende Carioquês, Baianês, Mineirês, Gauchês, Paulistês e Nordestês. O
            dicionário reúne palavras que fazem parte do dia a dia de cada estado. E as sugestões da
            comunidade fazem o acervo crescer todo dia.
          </p>
          <p>
            É de graça, é anônimo e é feito com muito carinho pra quem gosta do jeitinho brasileiro
            de falar. 💛💜💚
          </p>
        </InstitutionalPage>
        <Footer />
      </div>
    </div>
  );
}
