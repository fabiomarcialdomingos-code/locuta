import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import { MapaBrasil } from "@/components/locuta/MapaBrasil";
import { Pagina, Palco } from "@/components/locuta/Pagina";
import { FRASE_AREA, area } from "@/lib/resultado";
import { seo } from "@/lib/seo";

/** Para onde leva o cartão compartilhado. */
export const Route = createFileRoute("/resultado/$area")({
  loader: ({ params }) => {
    const a = area(params.area);
    if (!a) throw notFound();
    return a;
  },
  head: ({ params }) => {
    const a = area(params.area);
    const base = seo({
      titulo: a ? `Eu falo como quem é ${a.origem}. E você?` : "Teste de sotaque | Locuta",
      descricao: "Faça o teste do Locuta: 14 perguntas e um mapa do seu jeito de falar.",
      caminho: `/resultado/${params.area}`,
      imagem: a ? `area-${a.id}` : "teste",
    });
    return { ...base, meta: [...base.meta, { name: "robots", content: "noindex,follow" }] };
  },
  component: ResultadoPage,
});

function ResultadoPage() {
  const a = Route.useLoaderData();
  return (
    <Pagina>
      <Palco
        mapa={
          <MapaBrasil
            cores={Object.fromEntries(a.ufs.map((u) => [u, "#ffd21f"]))}
            className="w-full max-w-[250px] sm:max-w-[400px] lg:max-w-[500px]"
            descricao={`Mapa do Brasil com destaque para ${a.nome}`}
          />
        }
      >
        <p className="font-bold">Quem mandou este link fala como quem é</p>
        <h1 className="mt-1 text-3xl leading-tight md:text-4xl">{a.origem}</h1>
        <p className="mt-3 text-lg">{FRASE_AREA[a.id]}</p>
        <Link
          to="/teste"
          className="mt-7 inline-flex min-h-14 items-center justify-center self-start rounded-xl bg-onyx px-6 text-lg font-bold text-white hover:bg-noite-2"
        >
          E você? Fazer o teste
        </Link>
        <p className="mt-4 text-sm">São 14 perguntas, sem cadastro.</p>
      </Palco>
    </Pagina>
  );
}
