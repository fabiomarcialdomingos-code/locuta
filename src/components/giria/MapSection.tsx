import { useMemo } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import type { DictionaryWord } from "@/lib/dictionary.functions";
import { BR_STATES, noEstado } from "@/lib/br-states";
import { corDoCalor } from "@/lib/cores";
import type { Uf } from "@/lib/falares";
import { MapaBrasil } from "@/components/locuta/MapaBrasil";

export function MapSection({ girias, uf }: { girias: DictionaryWord[]; uf?: string }) {
  const navigate = useNavigate();
  const porEstado = useMemo(() => {
    const m = new Map<string, number>();
    for (const g of girias) for (const u of g.ufs) m.set(u, (m.get(u) ?? 0) + 1);
    return m;
  }, [girias]);
  const max = Math.max(1, ...porEstado.values());
  const estado = BR_STATES.find((s) => s.uf === uf);
  const lista = estado ? girias.filter((g) => g.ufs.includes(estado.uf)) : [];
  const cores = Object.fromEntries(
    BR_STATES.map((s) => [
      s.uf,
      estado
        ? s.uf === estado.uf
          ? "#ffd21f"
          : "#6a3fc0"
        : corDoCalor((porEstado.get(s.uf) ?? 0) / max),
    ]),
  );
  const ir = (u: Uf) => void navigate({ to: "/mapa/$uf", params: { uf: u } });

  return (
    <section className="grid overflow-hidden rounded-3xl bg-noite text-white shadow-card lg:grid-cols-2">
      <div className="flex items-start justify-center p-4 md:p-8">
        <MapaBrasil
          cores={cores}
          siglas
          onEscolher={ir}
          className="w-full max-w-[500px] lg:sticky lg:top-24"
          descricao="Mapa do Brasil. Use a lista de estados ao lado para escolher."
        />
      </div>
      <div className="p-5 md:p-8">
        <h1 className="text-2xl md:text-3xl">
          {estado ? `Gírias ouvidas ${noEstado(estado.uf)}` : "Mapa das gírias do Brasil"}
        </h1>
        <p className="mt-2 text-white/80">
          {estado
            ? `${lista.length} ${lista.length === 1 ? "gíria marcada" : "gírias marcadas"} neste estado.`
            : "Escolha um estado no mapa ou na lista."}
        </p>
        <nav aria-label="Estados" className="mt-4 flex flex-wrap gap-2">
          {BR_STATES.map((s) => (
            <Link
              key={s.uf}
              to="/mapa/$uf"
              params={{ uf: s.uf }}
              title={s.name}
              aria-label={s.name}
              className="grid h-11 w-11 place-items-center rounded-lg bg-white/10 text-sm font-bold hover:bg-white/25 data-[status=active]:bg-yellow data-[status=active]:text-onyx"
            >
              {s.uf}
            </Link>
          ))}
        </nav>
        {estado && (
          <ul className="mt-6 divide-y divide-white/15">
            {lista.map((g) => (
              <li key={g.slug} className="py-3">
                <Link
                  to="/giria/$slug"
                  params={{ slug: g.slug }}
                  className="text-lg font-bold text-yellow hover:underline"
                >
                  {g.word}
                </Link>
                <p>{g.meaning}</p>
              </li>
            ))}
            {lista.length === 0 && (
              <li className="py-3">
                Ainda não temos gírias deste estado.{" "}
                <Link to="/sugestoes" className="underline">
                  Sugira a primeira
                </Link>
                .
              </li>
            )}
          </ul>
        )}
      </div>
    </section>
  );
}
