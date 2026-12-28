import { useEffect, useState } from "react";
import { CheckCircle2, Flame, Share2, XCircle } from "lucide-react";
import type { Desafio } from "@/lib/agenda";
import { abrirWhatsApp } from "@/lib/cartao";
import { porExtenso } from "@/lib/dia";
import { lerJogada, salvarJogada, sequencia } from "@/lib/jogada";
import { SITE_URL } from "@/lib/site";

type Guardado = { id: string; resposta: string };

export function ChallengeSection({ dia, desafio }: { dia: string; desafio: Desafio }) {
  const [resposta, setResposta] = useState<string | null>(null);
  const [dias, setDias] = useState(0);

  useEffect(() => {
    const j = lerJogada<Guardado>("desafio");
    setDias(sequencia(j, dia));
    setResposta(j?.dia === dia && j.dados.id === desafio.id ? j.dados.resposta : null);
  }, [dia, desafio]);

  const acertou = resposta === desafio.correta;

  function responder(opcao: string) {
    setResposta(opcao);
    setDias(salvarJogada<Guardado>("desafio", dia, { id: desafio.id, resposta: opcao }).seguidos);
  }

  function compartilhar() {
    const texto = acertou
      ? "Acertei o Desafio do Sotaque de hoje no Locuta. Você acerta?"
      : "Errei o Desafio do Sotaque de hoje no Locuta. Você acerta?";
    abrirWhatsApp("desafio", `${texto}\n${SITE_URL}/desafio?de=amigo`);
  }

  return (
    <section className="card-gradient mx-auto max-w-3xl rounded-3xl p-5 shadow-card md:p-10">
      <div className="flex items-center justify-between gap-3 text-sm font-bold text-ink-500">
        <span>Desafio de {porExtenso(dia)}</span>
        {dias > 0 && (
          <span className="flex shrink-0 items-center gap-1 rounded-full bg-onyx px-3 py-1 text-yellow">
            <Flame className="h-4 w-4" aria-hidden="true" />
            {dias} {dias === 1 ? "dia" : "dias seguidos"}
          </span>
        )}
      </div>
      <h1 className="mt-4 text-2xl text-ink-900 md:text-3xl">{desafio.pergunta}</h1>
      <blockquote className="my-6 border-l-4 border-coral pl-4 text-xl font-semibold text-ink-900">
        "{desafio.frase}"
      </blockquote>
      <div className="grid gap-3 sm:grid-cols-2">
        {desafio.opcoes.map((o) => {
          const certa = resposta !== null && o === desafio.correta;
          const errada = resposta === o && !acertou;
          return (
            <button
              key={o}
              type="button"
              disabled={resposta !== null}
              onClick={() => responder(o)}
              className={`flex min-h-12 items-center gap-2 rounded-xl border-2 px-4 py-3 text-left font-bold transition ${
                certa
                  ? "border-green bg-green-soft text-green"
                  : errada
                    ? "border-pink bg-surface text-pink"
                    : resposta
                      ? "border-border text-ink-400"
                      : "border-ink-900 text-ink-900 hover:bg-onyx hover:text-white"
              }`}
            >
              {certa && <CheckCircle2 className="h-5 w-5 shrink-0" aria-label="Certa" />}
              {errada && <XCircle className="h-5 w-5 shrink-0" aria-label="Sua resposta" />}
              {o}
            </button>
          );
        })}
      </div>
      {resposta !== null && (
        <div className="surgir mt-6 space-y-4" role="status">
          <p className="text-lg text-ink-900">
            <b>{acertou ? "Acertou!" : "Não foi dessa vez."}</b> {desafio.explicacao}
          </p>
          <button
            type="button"
            onClick={compartilhar}
            className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-yellow font-bold text-onyx hover:brightness-95"
          >
            <Share2 className="h-5 w-5" aria-hidden="true" /> Desafiar um amigo
          </button>
          <p className="text-center text-sm text-ink-500">
            Amanhã, à meia-noite, tem desafio novo.
          </p>
        </div>
      )}
    </section>
  );
}
