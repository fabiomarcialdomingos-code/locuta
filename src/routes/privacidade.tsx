import { createFileRoute } from "@tanstack/react-router";
import { Pagina } from "@/components/locuta/Pagina";
import { InstitutionalPage } from "@/components/giria/InstitutionalPage";
import { SITE_URL } from "@/lib/site";

export const Route = createFileRoute("/privacidade")({
  head: () => ({
    meta: [
      { title: "Privacidade — Locuta" },
      {
        name: "description",
        content: "Como o Locuta trata os dados de quem visita o site.",
      },
      { property: "og:title", content: "Política de Privacidade — Locuta" },
      { property: "og:description", content: "Como o Locuta trata os dados de quem visita." },
      { name: "robots", content: "index,follow" },
      { property: "og:url", content: `${SITE_URL}/privacidade` },
    ],
    links: [{ rel: "canonical", href: `${SITE_URL}/privacidade` }],
  }),
  component: PrivacidadePage,
});

function PrivacidadePage() {
  return (
    <Pagina>
      <InstitutionalPage title="Política de Privacidade" emoji="🔒">
        <p>
          O Locuta respeita sua privacidade. Não pedimos cadastro, não coletamos nome, email ou
          telefone.
        </p>
        <h3>Identificação anônima</h3>
        <p>
          Geramos um identificador aleatório no seu navegador (guardado em <em>localStorage</em>)
          para evitar votos e curtidas duplicados. Ele não te identifica pessoalmente e você pode
          apagar limpando o armazenamento do site.
        </p>
        <h3>Conteúdo enviado</h3>
        <p>
          Suas respostas, sugestões e votos são armazenados de forma anônima e ficam associados
          apenas a esse identificador aleatório.
        </p>
        <h3>Teste de sotaque e pergunta do dia</h3>
        <p>
          Guardamos as palavras que você escolheu e, se você contar, o estado onde cresceu. Usamos
          isso só para corrigir o mapa e mostrar resultados somados, nunca de uma pessoa.
        </p>
        <h3>Contagem de visitas</h3>
        <p>
          Usamos o Google Analytics para saber quantas pessoas visitam o site e quais páginas
          funcionam. Ele grava cookies próprios no seu navegador, que você pode bloquear ou apagar
          quando quiser.
        </p>
        <h3>Contato</h3>
        <p>Dúvidas sobre privacidade: contato@locuta.com.br</p>
      </InstitutionalPage>
    </Pagina>
  );
}
