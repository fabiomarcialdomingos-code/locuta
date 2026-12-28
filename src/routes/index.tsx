import { Link, createFileRoute } from "@tanstack/react-router";
import { ExtrasDoDia } from "@/components/locuta/ExtrasDoDia";
import { MapaBrasil } from "@/components/locuta/MapaBrasil";
import { Pagina } from "@/components/locuta/Pagina";
import { PerguntaDoDia } from "@/components/locuta/PerguntaDoDia";
import { useVirada } from "@/hooks/use-virada";
import { getHoje } from "@/lib/agenda.functions";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/")({
  loader: () => getHoje(),
  head: () =>
    seo({
      titulo: "Locuta: como se fala em cada canto do Brasil",
      descricao:
        "Uma pergunta por dia sobre as palavras do Brasil e um teste que mostra as três regiões que mais falam como você.",
      caminho: "/",
    }),
  component: HomePage,
});

function HomePage() {
  const hoje = Route.useLoaderData();
  useVirada(hoje.dia);
  return (
    <Pagina>
      {hoje.pergunta && <PerguntaDoDia dia={hoje.dia} pergunta={hoje.pergunta} />}
      <section className="grid items-center gap-4 overflow-hidden rounded-3xl bg-coral p-6 text-onyx sm:grid-cols-[1fr_auto] md:px-10">
        <div>
          <h2 className="text-2xl md:text-3xl">De onde é o seu jeito de falar?</h2>
          <p className="mt-2 max-w-xl text-lg">
            Responda a 14 perguntas e veja as três regiões que mais falam como você.
          </p>
          <Link
            to="/teste"
            className="mt-5 inline-flex min-h-12 items-center rounded-xl bg-onyx px-5 font-bold text-white hover:bg-noite-2"
          >
            Fazer o teste
          </Link>
        </div>
        <MapaBrasil
          cores={{}}
          apagado="#1b0540"
          descricao="Mapa do Brasil"
          className="hidden w-48 sm:block"
        />
      </section>
      <ExtrasDoDia
        semana={hoje.semana}
        piada={hoje.piada}
        enquete={hoje.enquete}
        desafio={hoje.desafio}
      />
    </Pagina>
  );
}
