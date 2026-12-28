import { createFileRoute } from "@tanstack/react-router";
import { ChallengeSection } from "@/components/giria/ChallengeSection";
import { Pagina } from "@/components/locuta/Pagina";
import { useVirada } from "@/hooks/use-virada";
import { getHoje } from "@/lib/agenda.functions";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/desafio")({
  loader: () => getHoje(),
  head: () =>
    seo({
      titulo: "Desafio do Sotaque de hoje | Locuta",
      descricao:
        "Adivinhe de onde vem a frase do dia ou o que quer dizer a gíria. Um desafio novo toda meia-noite.",
      caminho: "/desafio",
    }),
  component: DesafioPage,
});

function DesafioPage() {
  const { dia, desafio } = Route.useLoaderData();
  useVirada(dia);
  return <Pagina>{desafio && <ChallengeSection dia={dia} desafio={desafio} />}</Pagina>;
}
