import { createFileRoute } from "@tanstack/react-router";
import { Pagina } from "@/components/locuta/Pagina";
import { TesteSotaque } from "@/components/locuta/TesteSotaque";
import { getTeste } from "@/lib/agenda.functions";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/teste")({
  loader: () => getTeste(),
  head: () =>
    seo({
      titulo: "Teste: de onde é o seu jeito de falar? | Locuta",
      descricao:
        "Mandioca, aipim ou macaxeira? Responda a 14 perguntas e veja no mapa as três regiões que mais falam como você.",
      caminho: "/teste",
      imagem: "teste",
    }),
  component: TestePage,
});

function TestePage() {
  const teste = Route.useLoaderData();
  return (
    <Pagina>
      {teste ? <TesteSotaque teste={teste} /> : <p>O teste volta em instantes.</p>}
      <section className="mx-auto max-w-3xl space-y-2 text-ink-700">
        <h2 className="text-lg text-ink-900">Como o teste funciona</h2>
        <p>
          Comparamos as suas palavras com as mais marcantes de cada estado. Uma parte vem de estudos
          feitos com dados do Atlas Linguístico do Brasil e a outra é estimativa nossa, que vai
          sendo corrigida quando você conta onde cresceu.
        </p>
        <p>
          O resultado é uma brincadeira séria: quem se mudou, ou cresceu com avós de outro lugar,
          fala misturado, e o mapa mostra isso.
        </p>
      </section>
    </Pagina>
  );
}
