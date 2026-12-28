import { createFileRoute } from "@tanstack/react-router";
import { DictionarySection } from "@/components/giria/DictionarySection";
import { Pagina } from "@/components/locuta/Pagina";
import { getDictionaryWords } from "@/lib/dictionary.functions";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/dicionario")({
  loader: () => getDictionaryWords(),
  head: () =>
    seo({
      titulo: "Dicionário de gírias brasileiras | Locuta",
      descricao:
        "Significado, exemplo e estado de origem de gírias e expressões do Brasil inteiro.",
      caminho: "/dicionario",
    }),
  component: DicionarioPage,
});

function DicionarioPage() {
  return (
    <Pagina>
      <DictionarySection inicial={Route.useLoaderData()} />
    </Pagina>
  );
}
