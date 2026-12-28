import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { Link } from "@tanstack/react-router";
import type { Teste } from "@/lib/agenda";
import { conferirTeste, registrarTeste } from "@/lib/agenda.functions";
import { getAnonId } from "@/lib/anon-id";
import { BR_STATES } from "@/lib/br-states";
import { coresDoCalor } from "@/lib/cores";
import { areaDoEstado, calcular, type Uf } from "@/lib/falares";
import { medir, veioDeCartao } from "@/lib/medir";
import { FRASE_AREA, guardarResultado, lerResultado, type Guardado } from "@/lib/resultado";
import { SITE_URL } from "@/lib/site";
import { Compartilhar } from "./Compartilhar";
import { MapaBrasil } from "./MapaBrasil";
import { BotaoOpcao, Palco } from "./Pagina";

const MAPA = "w-full max-w-[210px] sm:max-w-[400px] lg:max-w-[500px]";

export function TesteSotaque({ teste }: { teste: Teste }) {
  const { perguntas, edicao } = teste;
  const [comecou, setComecou] = useState(false);
  const [respostas, setRespostas] = useState<(number | null)[]>([]);
  const [resultado, setResultado] = useState<Guardado | null>(null);
  const titulo = useRef<HTMLHeadingElement>(null);

  useEffect(() => setResultado(lerResultado()), []);

  const passo = respostas.length;
  const parcial = useMemo(() => calcular(perguntas, respostas), [perguntas, respostas]);

  function comecar() {
    guardarResultado(null);
    setResultado(null);
    setRespostas([]);
    setComecou(true);
    medir("test_start", { edicao, de_cartao: veioDeCartao() });
  }

  function responder(r: number | null) {
    const novas = [...respostas, r];
    setRespostas(novas);
    requestAnimationFrame(() => titulo.current?.focus());
    if (novas.length < perguntas.length) return;

    const final: Guardado = {
      ...calcular(perguntas, novas),
      edicao,
      registro: null,
      ufReal: null,
    };
    setResultado(final);
    guardarResultado(final);
    medir("test_complete", { area: final.areas[0]!.id, de_cartao: veioDeCartao() });
    void registrarTeste({
      data: {
        anonId: getAnonId(),
        edicao,
        respostas: Object.fromEntries(
          perguntas.map((p, i) => [p.id, novas[i] == null ? null : p.opcoes[novas[i]!]!.texto]),
        ),
        areas: final.areas.map((a) => a.id),
        veioDeCartao: veioDeCartao(),
      },
    })
      .then((r) => {
        if (!r) return;
        // A pessoa pode ter dito o estado antes de o registro voltar.
        setResultado((atual) => {
          if (!atual) return atual;
          const novo = { ...atual, registro: r.id };
          guardarResultado(novo);
          if (novo.ufReal) enviarConferencia(r.id, novo.ufReal, novo);
          return novo;
        });
      })
      .catch(() => {});
  }

  function enviarConferencia(id: string, uf: Uf, r: Guardado) {
    void conferirTeste({
      data: { id, anonId: getAnonId(), uf, acertou: acertou(r, uf) },
    }).catch(() => {});
  }

  function dizerEstado(uf: Uf) {
    if (!resultado) return;
    const novo = { ...resultado, ufReal: uf };
    setResultado(novo);
    guardarResultado(novo);
    medir("test_feedback", { uf, acertou: acertou(novo, uf) });
    if (novo.registro) enviarConferencia(novo.registro, uf, novo);
  }

  if (resultado)
    return (
      <TelaResultado
        r={resultado}
        titulo={titulo}
        onEstado={dizerEstado}
        onRefazer={comecar}
        novaEdicao={resultado.edicao !== edicao}
      />
    );

  if (!comecou)
    return (
      <Palco
        mapa={
          <MapaBrasil
            className={MAPA}
            cores={coresDoCalor(CALOR_ABERTURA)}
            descricao="Mapa do Brasil em pontos coloridos"
          />
        }
      >
        <h1 className="text-3xl leading-tight md:text-5xl">De onde é o seu jeito de falar?</h1>
        <p className="mt-4 text-lg">
          São {perguntas.length} perguntas sobre as palavras que você usa em casa. No fim, o mapa
          mostra as três regiões que mais falam como você.
        </p>
        <button
          type="button"
          onClick={comecar}
          className="mt-7 min-h-14 rounded-xl bg-onyx px-6 text-lg font-bold text-white hover:bg-noite-2"
        >
          Começar o teste
        </button>
        <p className="mt-4 text-sm">
          Leva uns 2 minutos, sem cadastro. Pense em como você fala com a família.
        </p>
      </Palco>
    );

  const p = perguntas[passo]!;
  return (
    <Palco
      mapa={
        <MapaBrasil
          className={MAPA}
          cores={passo === 0 ? {} : coresDoCalor(parcial.calor)}
          descricao="Mapa do Brasil, que acende conforme as suas respostas"
        />
      }
    >
      <div className="mb-5 flex items-center gap-3">
        <button
          type="button"
          onClick={() => (passo ? setRespostas(respostas.slice(0, -1)) : setComecou(false))}
          aria-label="Voltar"
          className="grid h-11 w-11 shrink-0 place-items-center rounded-full hover:bg-onyx/10"
        >
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
        </button>
        <div
          role="progressbar"
          aria-label="Andamento do teste"
          aria-valuemin={0}
          aria-valuemax={perguntas.length}
          aria-valuenow={passo}
          className="h-2.5 flex-1 rounded-full bg-onyx/15"
        >
          <div
            className="h-full rounded-full bg-onyx transition-[width]"
            style={{ width: `${(passo / perguntas.length) * 100}%` }}
          />
        </div>
        <span className="text-sm font-bold tabular-nums">
          {passo + 1} de {perguntas.length}
        </span>
      </div>
      <div key={p.id} className="surgir">
        <h2 ref={titulo} tabIndex={-1} className="text-xl leading-tight outline-none md:text-3xl">
          {p.pergunta}
        </h2>
        <div className="mt-5 grid grid-cols-2 gap-2.5">
          {p.opcoes.map((o, i) => (
            <BotaoOpcao key={o.texto} onClick={() => responder(i)}>
              {o.texto}
            </BotaoOpcao>
          ))}
        </div>
        <button
          type="button"
          onClick={() => responder(null)}
          className="mt-3 min-h-11 font-semibold underline underline-offset-4"
        >
          Falo de outro jeito
        </button>
      </div>
    </Palco>
  );
}

const acertou = (r: Guardado, uf: Uf) => r.areas.some((a) => a.id === areaDoEstado(uf)?.id);

function TelaResultado({
  r,
  titulo,
  onEstado,
  onRefazer,
  novaEdicao,
}: {
  r: Guardado;
  titulo: React.RefObject<HTMLHeadingElement | null>;
  onEstado: (uf: Uf) => void;
  onRefazer: () => void;
  novaEdicao: boolean;
}) {
  const [primeira, ...outras] = r.areas;
  const cores = coresDoCalor(r.calor);
  return (
    <Palco
      mapa={
        <>
          <MapaBrasil
            className={MAPA}
            cores={cores}
            siglas
            descricao={`Mapa do seu jeito de falar. Mais forte em ${r.areas.map((a) => a.nome).join("; ")}.`}
          />
          <p className="text-sm text-white/80">Quanto mais amarelo, mais parecido com você.</p>
        </>
      }
    >
      <div className="surgir space-y-5">
        <div>
          <p className="font-bold">Você fala como quem é</p>
          <h1
            ref={titulo}
            tabIndex={-1}
            className="mt-1 text-3xl leading-tight outline-none md:text-4xl"
          >
            {primeira!.origem}
          </h1>
          <p className="mt-3 text-lg">{FRASE_AREA[primeira!.id]}</p>
        </div>
        <p className="text-lg">
          Também combina com a fala <b>{outras.map((a) => a.origem).join(", e ")}</b>.
        </p>
        <Compartilhar
          tipo="teste"
          rotulo="Mostrar no WhatsApp"
          texto={`Deu que eu falo como quem é ${primeira!.origem}. E você, fala como quem?`}
          url={`${SITE_URL}/resultado/${primeira!.id}?de=cartao`}
          cartao={{
            chamada: "Eu falo como quem é",
            titulo: primeira!.origem,
            linhas: [`Também combina com: ${outras.map((a) => a.nome).join("; ")}.`, "E você?"],
            cores,
          }}
        />
        {r.ufReal ? (
          <p className="rounded-xl bg-onyx p-4 text-white" role="status">
            {acertou(r, r.ufReal)
              ? "Acertamos! Obrigado, isso ajuda a afinar o teste."
              : "Desta vez erramos. Obrigado, a sua resposta corrige o mapa."}
          </p>
        ) : (
          <label className="block rounded-xl border-2 border-onyx p-4 font-bold">
            Acertamos? Conte onde você cresceu
            <select
              defaultValue=""
              onChange={(e) => onEstado(e.target.value as Uf)}
              className="mt-2 h-12 w-full rounded-lg bg-white px-3 font-semibold text-onyx"
            >
              <option value="" disabled>
                Escolha o estado
              </option>
              {BR_STATES.map((s) => (
                <option key={s.uf} value={s.uf}>
                  {s.name}
                </option>
              ))}
            </select>
          </label>
        )}
        <div className="flex flex-wrap gap-x-5 gap-y-2 font-semibold">
          <Link to="/hoje" className="flex min-h-11 items-center underline underline-offset-4">
            Responder à pergunta de hoje
          </Link>
          <button
            type="button"
            onClick={onRefazer}
            className="min-h-11 underline underline-offset-4"
          >
            {novaEdicao ? "Fazer a edição nova do mês" : "Refazer o teste"}
          </button>
        </div>
      </div>
    </Palco>
  );
}

/** Desenho da capa: uma mancha de cor que atravessa o país. */
const CALOR_ABERTURA = {
  AC: 0.1,
  AL: 0.95,
  AM: 0.2,
  AP: 0.35,
  BA: 0.8,
  CE: 0.95,
  DF: 0.55,
  ES: 0.6,
  GO: 0.45,
  MA: 0.65,
  MG: 0.6,
  MS: 0.2,
  MT: 0.2,
  PA: 0.4,
  PB: 1,
  PE: 0.95,
  PI: 0.8,
  PR: 0.25,
  RJ: 0.5,
  RN: 1,
  RO: 0.1,
  RR: 0.15,
  RS: 0.05,
  SC: 0.15,
  SE: 0.9,
  SP: 0.35,
  TO: 0.5,
} satisfies Record<Uf, number>;
