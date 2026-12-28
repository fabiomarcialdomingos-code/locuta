import { createFileRoute } from "@tanstack/react-router";
import { Pagina } from "@/components/locuta/Pagina";
import { InstitutionalPage } from "@/components/giria/InstitutionalPage";
import { SITE_URL } from "@/lib/site";

export const Route = createFileRoute("/contato")({
  head: () => ({
    meta: [
      { title: "Contato — Locuta" },
      { name: "description", content: "Fale com o time do Locuta." },
      { property: "og:title", content: "Contato — Locuta" },
      { property: "og:description", content: "Fale com o time do Locuta." },
      { name: "robots", content: "index,follow" },
      { property: "og:url", content: `${SITE_URL}/contato` },
    ],
    links: [{ rel: "canonical", href: `${SITE_URL}/contato` }],
  }),
  component: ContatoPage,
});

function ContatoPage() {
  return (
    <Pagina>
      <InstitutionalPage title="Contato" emoji="💬">
        <p>
          Quer sugerir uma parceria, reportar um problema, dar uma ideia ou só mandar um "oi"? Manda
          pra gente!
        </p>
        <ul>
          <li>
            <strong>Email:</strong> <a href="mailto:contato@locuta.com.br">contato@locuta.com.br</a>
          </li>
          <li>
            <strong>Sugestões de conteúdo:</strong> use o formulário da aba <em>Sugestões</em> na
            página de Ferramentas.
          </li>
        </ul>
        <p>Respondemos em até 3 dias úteis. 💛</p>
      </InstitutionalPage>
    </Pagina>
  );
}
