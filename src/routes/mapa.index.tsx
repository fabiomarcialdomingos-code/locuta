import { createFileRoute } from "@tanstack/react-router";
import { MapSection } from "@/components/giria/MapSection";
import { Pagina } from "@/components/locuta/Pagina";
import { getDictionaryWords } from "@/lib/dictionary.functions";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/mapa/")({
  loader: () => getDictionaryWords(),
  head: () =>
    seo({
      titulo: "Mapa das gírias do Brasil | Locuta",
      descricao: "Escolha um estado e veja as gírias e expressões mais ouvidas nele.",
      caminho: "/mapa",
    }),
  component: MapaPage,
});

function MapaPage() {
  return (
    <Pagina>
      <MapSection girias={Route.useLoaderData()} />
    </Pagina>
  );
}
