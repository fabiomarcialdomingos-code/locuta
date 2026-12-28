import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import { MapaBrasil } from "@/components/locuta/MapaBrasil";
import { Pagina, Palco } from "@/components/locuta/Pagina";
import { BR_STATES } from "@/lib/br-states";
import { getGiria } from "@/lib/dictionary.functions";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/giria/$slug")({
  loader: async ({ params }) => {
    const g = await getGiria({ data: { slug: params.slug } });
    if (!g) throw notFound();
    return g;
  },
  head: ({ loaderData: g, params }) =>
    seo({
      titulo: g ? `O que significa "${g.word}"? | Locuta` : "Gíria | Locuta",
      descricao: g
        ? `${g.word}: ${g.meaning} Veja um exemplo e onde se fala.`
        : "Gírias e expressões do Brasil.",
      caminho: `/giria/${params.slug}`,
    }),
  component: GiriaPage,
});

function GiriaPage() {
  const g = Route.useLoaderData();
  return (
    <Pagina>
      <Palco
        mapa={
          <MapaBrasil
            cores={Object.fromEntries(g.ufs.map((u) => [u, "#ffd21f"]))}
            siglas
            className="w-full max-w-[250px] sm:max-w-[400px] lg:max-w-[500px]"
            descricao={
              g.ufs.length ? `Mapa com destaque para ${g.ufs.join(", ")}` : "Mapa do Brasil"
            }
          />
        }
      >
        <h1 className="text-3xl leading-tight break-words md:text-5xl">{g.word}</h1>
        <p className="mt-4 text-xl font-semibold">{g.meaning}</p>
        {g.example && <p className="mt-3 text-lg italic">"{g.example}"</p>}
        {g.locuta_origem && <p className="mt-4">{g.locuta_origem}</p>}
        {g.ufs.length > 0 && (
          <p className="mt-5">
            Mais ouvida em:{" "}
            {g.ufs.map((u, i) => (
              <span key={u}>
                {i > 0 && ", "}
                <Link to="/mapa/$uf" params={{ uf: u }} className="font-bold underline">
                  {BR_STATES.find((s) => s.uf === u)?.name ?? u}
                </Link>
              </span>
            ))}
            .
          </p>
        )}
        <Link
          to="/teste"
          className="mt-7 inline-flex min-h-12 items-center self-start rounded-xl bg-onyx px-5 font-bold text-white hover:bg-noite-2"
        >
          Descobrir de onde é o meu sotaque
        </Link>
      </Palco>
    </Pagina>
  );
}
