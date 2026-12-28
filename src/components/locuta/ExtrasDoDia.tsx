import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import type { Desafio, Enquete, Piada } from "@/lib/agenda";
import { getAnonId } from "@/lib/anon-id";
import { abrirWhatsApp } from "@/lib/cartao";
import { getVotos, votar } from "@/lib/feed.functions";
import { SITE_URL } from "@/lib/site";

const CARTAO = "card-gradient flex flex-col rounded-3xl p-6 shadow-card";
const BOTAO =
  "mt-auto inline-flex min-h-11 items-center justify-center rounded-xl border-2 border-ink-900 px-4 font-bold text-ink-900 hover:bg-onyx hover:text-white";

type Props = {
  semana: string;
  piada: Piada | null;
  enquete: Enquete | null;
  desafio: Desafio | null;
};

export function ExtrasDoDia({ semana, piada, enquete, desafio }: Props) {
  return (
    <div className="grid gap-6 lg:grid-cols-3">
      {piada && (
        <section className={CARTAO}>
          <h2 className="text-lg text-ink-900">Piada do dia</h2>
          <p className="my-5 text-xl leading-snug font-semibold text-ink-900">{piada.texto}</p>
          <button
            type="button"
            className={BOTAO}
            onClick={() => abrirWhatsApp("piada", `${piada.texto}\n${SITE_URL}/?de=amigo`)}
          >
            Mandar no WhatsApp
          </button>
        </section>
      )}
      {desafio && (
        <section className={CARTAO}>
          <h2 className="text-lg text-ink-900">Desafio do Sotaque</h2>
          <p className="mt-5 font-bold text-ink-500">{desafio.pergunta}</p>
          <p className="mt-1 mb-5 text-xl leading-snug font-semibold text-ink-900">
            "{desafio.frase}"
          </p>
          <Link to="/desafio" className={BOTAO}>
            Responder
          </Link>
        </section>
      )}
      {enquete && <VotacaoDaSemana semana={semana} enquete={enquete} />}
    </div>
  );
}

function VotacaoDaSemana({ semana, enquete }: { semana: string; enquete: Enquete }) {
  const qc = useQueryClient();
  const [anonId, setAnonId] = useState("");
  useEffect(() => setAnonId(getAnonId()), []);
  const chave = ["votos", semana, anonId];
  const { data } = useQuery({
    queryKey: chave,
    queryFn: () => getVotos({ data: { semana, anonId } }),
    enabled: Boolean(anonId),
    retry: false,
  });
  const voto = useMutation({
    mutationFn: (opcao: string) => votar({ data: { semana, anonId, opcao } }),
    onSuccess: () => qc.invalidateQueries({ queryKey: chave }),
    onError: () => toast.error("Não foi possível registrar o voto. Tente de novo."),
  });
  const total = enquete.opcoes.reduce((s, o) => s + (data?.contagem[o] ?? 0), 0);
  const votou = Boolean(data?.meu);

  return (
    <section className={CARTAO}>
      <h2 className="text-lg text-ink-900">Votação da semana</h2>
      <p className="mt-5 mb-4 text-xl leading-snug font-semibold text-ink-900">
        {enquete.pergunta}
      </p>
      <ul className="mt-auto space-y-2">
        {enquete.opcoes.map((o) => {
          const pct = total ? Math.round((100 * (data?.contagem[o] ?? 0)) / total) : 0;
          return (
            <li key={o}>
              <button
                type="button"
                disabled={votou || !anonId || voto.isPending}
                onClick={() => voto.mutate(o)}
                aria-pressed={data?.meu === o}
                className="relative flex min-h-11 w-full items-center justify-between overflow-hidden rounded-xl border-2 border-border px-4 text-left font-semibold text-ink-900 enabled:hover:border-ink-900 aria-pressed:border-ink-900"
              >
                {votou && (
                  <span
                    className="absolute inset-y-0 left-0 bg-purple-soft"
                    style={{ width: `${pct}%` }}
                  />
                )}
                <span className="relative">{o}</span>
                {votou && <span className="relative tabular-nums">{pct}%</span>}
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
