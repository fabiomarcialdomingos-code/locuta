import { createFileRoute, notFound } from "@tanstack/react-router";
import { MapSection } from "@/components/giria/MapSection";
import { Pagina } from "@/components/locuta/Pagina";
import { BR_STATES, noEstado } from "@/lib/br-states";
import { getDictionaryWords } from "@/lib/dictionary.functions";
import { seo } from "@/lib/seo";

const achar = (uf: string) => BR_STATES.find((s) => s.uf === uf.toUpperCase());

export const Route = createFileRoute("/mapa/$uf")({
  loader: ({ params }) => {
    if (!achar(params.uf)) throw notFound();
    return getDictionaryWords();
  },
  head: ({ params }) => {
    const nome = noEstado(params.uf.toUpperCase());
    return seo({
      titulo: `Gírias ouvidas ${nome} | Locuta`,
      descricao: `Gírias e expressões ouvidas ${nome}, com significado e exemplo de uso.`,
      caminho: `/mapa/${params.uf.toUpperCase()}`,
    });
  },
  component: MapaUfPage,
});

function MapaUfPage() {
  const { uf } = Route.useParams();
  return (
    <Pagina>
      <MapSection girias={Route.useLoaderData()} uf={uf.toUpperCase()} />
    </Pagina>
  );
}
