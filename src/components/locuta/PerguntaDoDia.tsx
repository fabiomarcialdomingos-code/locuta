import { useEffect, useRef, useState } from "react";
import { Flame } from "lucide-react";
import type { PerguntaDoDia as Pergunta } from "@/lib/agenda";
import { responderPergunta, type Placar } from "@/lib/agenda.functions";
import { getAnonId } from "@/lib/anon-id";
import { BR_STATES } from "@/lib/br-states";
import { PALETA, coresDasOpcoes } from "@/lib/cores";
import { porExtenso } from "@/lib/dia";
import { ROTULO_RARIDADE, UFS, parcelaNacional, raridade, type Uf } from "@/lib/falares";
import { lerJogada, salvarJogada, sequencia } from "@/lib/jogada";
import { medir } from "@/lib/medir";
import { SITE_URL } from "@/lib/site";
import { lerResultado } from "@/lib/resultado";
import { Compartilhar } from "./Compartilhar";
import { MapaBrasil } from "./MapaBrasil";
import { BotaoOpcao, Palco } from "./Pagina";

const nomeUf = (uf: Uf) => BR_STATES.find((s) => s.uf === uf)!.name;
/** Só troca a estimativa pela contagem real quando há gente suficiente. */
const MINIMO_REAL = 50;

type Guardado = { id: string; opcao: string; palpite: Uf | null };

function emDez(p: number) {
  const n = Math.round(p * 10);
  if (n < 1) return "menos de 1 em cada 10 brasileiros";
  return n >= 10 ? "quase todo brasileiro" : `cerca de ${n} em cada 10 brasileiros`;
}

export function PerguntaDoDia({ dia, pergunta }: { dia: string; pergunta: Pergunta }) {
  const [opcao, setOpcao] = useState<number | null>(null);
  const [palpite, setPalpite] = useState<Uf | null>(null);
  const [dias, setDias] = useState(0);
  const [placar, setPlacar] = useState<Placar | null>(null);
  const titulo = useRef<HTMLHeadingElement>(null);

  // Quem já respondeu hoje volta para onde parou.
  useEffect(() => {
    const j = lerJogada<Guardado>("pergunta");
    setDias(sequencia(j, dia));
    const valida = j?.dia === dia && j.dados.id === pergunta.id;
    const i = valida ? pergunta.opcoes.findIndex((o) => o.texto === j.dados.opcao) : -1;
    setOpcao(i >= 0 ? i : null);
    setPalpite(i >= 0 ? j!.dados.palpite : null);
    setPlacar(null);
  }, [dia, pergunta]);

  const ehPalavra = pergunta.tipo === "palavra";
  const { palavra, certa, ufs, opcoes: estados } = pergunta.palpite;
  const acertou = palpite === certa;
  const minha = opcao === null ? null : pergunta.opcoes[opcao]!;
  const terminou = minha !== null && palpite !== null;

  const parcelas =
    placar && placar.total >= MINIMO_REAL
      ? pergunta.opcoes.map((o) => (placar.opcoes[o.texto] ?? 0) / placar.total)
      : parcelaNacional(pergunta.opcoes);
  const real = Boolean(placar && placar.total >= MINIMO_REAL);

  function focar() {
    requestAnimationFrame(() => titulo.current?.focus());
  }

  function responder(i: number) {
    setOpcao(i);
    salvarJogada<Guardado>("pergunta", dia, {
      id: pergunta.id,
      opcao: pergunta.opcoes[i]!.texto,
      palpite: null,
    });
    focar();
  }

  function adivinhar(uf: Uf) {
    setPalpite(uf);
    const j = salvarJogada<Guardado>("pergunta", dia, {
      id: pergunta.id,
      opcao: minha!.texto,
      palpite: uf,
    });
    setDias(j.seguidos);
    medir("daily_answer", { pergunta: pergunta.id, acertou: uf === certa, seguidos: j.seguidos });
    void responderPergunta({
      data: {
        dia,
        perguntaId: pergunta.id,
        opcao: minha!.texto,
        acertouPalpite: uf === certa,
        uf: lerResultado()?.ufReal ?? null,
        anonId: getAnonId(),
      },
    })
      .then(setPlacar)
      .catch(() => {});
    focar();
  }

  const cores: Partial<Record<Uf, string>> = terminou
    ? ehPalavra
      ? Object.fromEntries(ufs.map((u) => [u, PALETA[0]]))
      : coresDasOpcoes(pergunta.opcoes)
    : !ehPalavra && minha
      ? Object.fromEntries(
          UFS.filter((u) => (minha.uf[u] ?? 0) >= 40 || minha.geral).map((u) => [u, PALETA[0]]),
        )
      : {};

  const convite = ehPalavra
    ? `Você sabe de onde é "${palavra}"? Eu ${acertou ? "acertei" : "errei"} a pergunta de hoje do Locuta.`
    : `Eu falo "${minha?.texto}". E você? Responda à pergunta de hoje do Locuta.`;

  return (
    <Palco
      mapa={
        <>
          <MapaBrasil
            cores={cores}
            siglas={terminou}
            className={`w-full sm:max-w-[400px] lg:max-w-[500px] ${terminou ? "max-w-[320px]" : "max-w-[210px]"}`}
            descricao={
              terminou
                ? `Mapa do Brasil. "${palavra}" é mais ouvida em ${ufs.map(nomeUf).join(", ")}.`
                : "Mapa do Brasil, que acende conforme as respostas"
            }
          />
          {terminou && !ehPalavra && (
            <ul className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-sm">
              {pergunta.opcoes.map((o, i) => (
                <li key={o.texto} className="flex items-center gap-1.5">
                  <span
                    className="h-3 w-3 rounded-full"
                    style={{ background: PALETA[i % PALETA.length] }}
                  />
                  {o.texto}
                </li>
              ))}
            </ul>
          )}
          {terminou && (
            <p className="text-center text-sm text-white/80">
              {ehPalavra
                ? "Aceso: onde a palavra é mais marcante."
                : "A palavra mais marcante de cada estado. Apagado: ainda sem dado."}
            </p>
          )}
        </>
      }
    >
      <div className="mb-4 flex items-center justify-between gap-3 text-sm font-bold">
        <span>Pergunta de {porExtenso(dia)}</span>
        {dias > 0 && (
          <span className="flex shrink-0 items-center gap-1 rounded-full bg-onyx px-3 py-1 text-yellow">
            <Flame className="h-4 w-4" aria-hidden="true" />
            {dias} {dias === 1 ? "dia" : "dias seguidos"}
          </span>
        )}
      </div>

      {opcao === null && (
        <div className="surgir">
          <h1
            ref={titulo}
            tabIndex={-1}
            className="text-2xl leading-tight outline-none md:text-4xl"
          >
            {pergunta.pergunta}
          </h1>
          <div className="mt-6 grid gap-2.5 sm:grid-cols-2">
            {pergunta.opcoes.map((o, i) => (
              <BotaoOpcao key={o.texto} onClick={() => responder(i)}>
                {o.texto}
              </BotaoOpcao>
            ))}
          </div>
        </div>
      )}

      {minha && !palpite && (
        <div className="surgir" key="palpite">
          {!ehPalavra && (
            <p className="mb-6 rounded-xl bg-onyx p-4 text-white">
              <b className="text-yellow">{ROTULO_RARIDADE[raridade(parcelas[opcao!]!)]}.</b> Pela
              nossa estimativa, {emDez(parcelas[opcao!]!)} também diriam "{minha.texto}".
            </p>
          )}
          <h2
            ref={titulo}
            tabIndex={-1}
            className="text-2xl leading-tight outline-none md:text-3xl"
          >
            Onde se ouve "{palavra}"?
          </h2>
          <div className="mt-6 grid gap-2.5 sm:grid-cols-2">
            {estados.map((uf) => (
              <BotaoOpcao key={uf} onClick={() => adivinhar(uf)}>
                {nomeUf(uf)}
              </BotaoOpcao>
            ))}
          </div>
        </div>
      )}

      {terminou && (
        <div className="surgir space-y-5" key="fim">
          <h2
            ref={titulo}
            tabIndex={-1}
            className="text-2xl leading-tight outline-none md:text-3xl"
          >
            {acertou ? "Acertou!" : `Era ${nomeUf(certa)}.`}
          </h2>
          {ehPalavra ? (
            <div className="space-y-2 text-lg">
              <p>
                <b>{palavra.charAt(0).toUpperCase() + palavra.slice(1)}:</b> {pergunta.significado}.
              </p>
              <p className="italic">"{pergunta.exemplo}"</p>
              <p>Mais ouvida em: {ufs.map(nomeUf).join(", ")}.</p>
            </div>
          ) : (
            <>
              <p className="text-lg">
                "{palavra}" é mais ouvida em: {ufs.map(nomeUf).join(", ")}.
                {pergunta.nota && ` ${pergunta.nota}`}
              </p>
              <ul className="space-y-1.5" aria-label="Quanto cada palavra é usada no país">
                {pergunta.opcoes
                  .map((o, i) => ({ ...o, p: parcelas[i]!, i }))
                  .sort((a, b) => b.p - a.p)
                  .slice(0, 5)
                  .map((o) => (
                    <li key={o.texto} className="grid grid-cols-[9rem_1fr_3rem] items-center gap-2">
                      <span className={o.i === opcao ? "truncate font-extrabold" : "truncate"}>
                        {o.texto}
                      </span>
                      <span className="h-3 rounded-full bg-onyx/15">
                        <span
                          className="block h-3 rounded-full bg-onyx"
                          style={{ width: `${Math.max(3, o.p * 100)}%` }}
                        />
                      </span>
                      <span className="text-right tabular-nums">{Math.round(o.p * 100)}%</span>
                    </li>
                  ))}
              </ul>
              <p className="text-sm">
                {real
                  ? `Resultado de ${placar!.total.toLocaleString("pt-BR")} respostas no Locuta.`
                  : pergunta.pesquisa
                    ? "Estimativa do Locuta, apoiada em pesquisas do Atlas Linguístico do Brasil."
                    : "Estimativa do Locuta. As respostas de vocês vão corrigindo o mapa."}
              </p>
            </>
          )}
          <Compartilhar
            tipo="pergunta"
            rotulo="Perguntar aos amigos"
            texto={convite}
            url={`${SITE_URL}/hoje?de=amigo`}
            cartao={{
              chamada: "Pergunta do dia",
              titulo: ehPalavra ? `De onde é "${palavra}"?` : pergunta.pergunta,
              linhas: ehPalavra
                ? ["Eu já dei o meu palpite. E você?"]
                : [`Eu falo "${minha.texto}". E você?`],
              // O cartão não entrega a resposta.
              cores: {},
            }}
          />
          <p className="text-sm font-semibold">Amanhã, à meia-noite, tem pergunta nova.</p>
        </div>
      )}
    </Palco>
  );
}
