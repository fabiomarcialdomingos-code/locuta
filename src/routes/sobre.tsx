import { createFileRoute } from "@tanstack/react-router";
import { Pagina } from "@/components/locuta/Pagina";
import { InstitutionalPage } from "@/components/giria/InstitutionalPage";
import { SITE_URL } from "@/lib/site";

export const Route = createFileRoute("/sobre")({
  head: () => ({
    meta: [
      { title: "Sobre — Locuta" },
      {
        name: "description",
        content:
          "Conheça o Locuta: o Brasil todo num tradutor. Feito para celebrar os sotaques e a criatividade brasileira.",
      },
      { property: "og:title", content: "Sobre o Locuta" },
      {
        property: "og:description",
        content: "Traduza, descubra e compartilhe gírias brasileiras de todos os sotaques.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { property: "og:url", content: `${SITE_URL}/sobre` },
    ],
    links: [{ rel: "canonical", href: `${SITE_URL}/sobre` }],
  }),
  component: SobrePage,
});

function SobrePage() {
  return (
    <Pagina>
      <InstitutionalPage title="Sobre o Locuta" emoji="😎">
        <p>
          O <strong>Locuta</strong> nasceu de um propósito simples: mostrar que o Brasil não fala
          uma língua só — fala várias, com jeito próprio de cada canto. Aqui a gente traduz,
          descobre e compartilha as gírias e expressões que dão sabor a cada região.
        </p>
        <p>
          Nosso tradutor entende Carioquês, Baianês, Mineirês, Gauchês, Paulistês e Nordestês. O
          dicionário reúne palavras que fazem parte do dia a dia de cada estado. E as sugestões da
          comunidade fazem o acervo crescer todo dia.
        </p>
        <p>
          É de graça, é anônimo e é feito com muito carinho pra quem gosta do jeitinho brasileiro de
          falar. 💛💜💚
        </p>
        <h3>Fontes</h3>
        <p>
          Parte das palavras vem de estudos com dados do Atlas Linguístico do Brasil (ALiB). O
          restante é estimativa nossa, corrigida pelas respostas de quem usa o site. O desenho do
          mapa é adaptado de @svg-maps/brazil, de Victor Cazanave (CC BY 4.0).
        </p>
      </InstitutionalPage>
    </Pagina>
  );
}
