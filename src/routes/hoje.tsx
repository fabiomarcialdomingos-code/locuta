import { Link, createFileRoute } from "@tanstack/react-router";
import { Pagina } from "@/components/locuta/Pagina";
import { PerguntaDoDia } from "@/components/locuta/PerguntaDoDia";
import { useVirada } from "@/hooks/use-virada";
import { getHoje } from "@/lib/agenda.functions";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/hoje")({
  loader: () => getHoje(),
  head: () =>
    seo({
      titulo: "Pergunta do dia: como você fala? | Locuta",
      descricao:
        "Todo dia, uma palavra que muda de nome pelo Brasil. Responda, veja se a sua é comum ou rara e adivinhe de onde vem a outra.",
      caminho: "/hoje",
      imagem: "hoje",
    }),
  component: HojePage,
});

function HojePage() {
  const { dia, pergunta } = Route.useLoaderData();
  useVirada(dia);
  return (
    <Pagina>
      {pergunta && <PerguntaDoDia dia={dia} pergunta={pergunta} />}
      <p className="text-center text-lg">
        Quer mais?{" "}
        <Link to="/teste" className="font-bold text-purple underline underline-offset-4">
          Descubra de onde é o seu jeito de falar
        </Link>
      </p>
    </Pagina>
  );
}
