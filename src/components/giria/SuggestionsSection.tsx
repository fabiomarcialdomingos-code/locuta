import { useEffect, useState } from "react";
import { Lightbulb, Send, MessageSquare, Languages, Loader2 } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { supabase } from "@/integrations/supabase/client";
import { getAnonId } from "@/lib/anon-id";
import { BR_STATES } from "@/lib/br-states";
import { getCitiesByUf } from "@/lib/locations.functions";

const tabs = [
  { id: "giria", label: "Sugerir Gíria", icon: Lightbulb },
  { id: "piada", label: "Sugerir Piada", icon: MessageSquare },
  { id: "traducao", label: "Sugerir Tradução", icon: Languages },
] as const;

type Kind = (typeof tabs)[number]["id"];

const STATUS_TONE: Record<string, string> = {
  "Em análise": "bg-yellow-soft text-orange",
  Aprovada: "bg-green-soft text-green",
  Rejeitada: "bg-surface-alt text-ink-500",
};

export function SuggestionsSection() {
  const qc = useQueryClient();
  const [active, setActive] = useState<Kind>("giria");
  const [word, setWord] = useState("");
  const [region, setRegion] = useState("");
  const [stateUf, setStateUf] = useState("");
  const [city, setCity] = useState("");
  const [meaning, setMeaning] = useState("");
  const [anonId, setAnonId] = useState("");

  useEffect(() => setAnonId(getAnonId()), []);

  const citiesQuery = useQuery({
    queryKey: ["ibge-cities", stateUf],
    enabled: !!stateUf,
    staleTime: 1000 * 60 * 60,
    retry: 1,
    queryFn: () => getCitiesByUf({ data: { uf: stateUf } }),
  });

  const citiesFailed = !!stateUf && citiesQuery.isError;


  const listQuery = useQuery({
    queryKey: ["suggestions"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("suggestions")
        .select("id, word, region, status, created_at")
        .order("created_at", { ascending: false })
        .limit(5);
      if (error) throw error;
      return data ?? [];
    },
  });

  const mutation = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("suggestions").insert({
        kind: active,
        word: word.trim(),
        region: region || null,
        state_uf: stateUf || null,
        city: city.trim() || null,
        meaning: meaning.trim() || null,
        anon_id: anonId,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Sugestão enviada! Ela aparece na lista após a moderação 💜");

      setWord("");
      setRegion("");
      setStateUf("");
      setCity("");
      setMeaning("");
      qc.invalidateQueries({ queryKey: ["suggestions"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const activeMeta = tabs.find((t) => t.id === active)!;
  const wordLabel =
    active === "giria"
      ? "Qual gíria você quer sugerir?"
      : active === "piada"
        ? "Qual piada você quer sugerir?"
        : "Qual frase/tradução você quer sugerir?";

  return (
    <section className="card-surface soft-shadow rounded-[20px] p-5 md:p-6">
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] gap-6">
        {/* Left */}
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xl" aria-hidden="true">
              💡
            </span>
            <h2 className="text-lg md:text-xl font-extrabold text-ink-900">
              Sugira e Ajude a Crescer!
            </h2>
            <span className="text-xl" aria-hidden="true">
              💡
            </span>
          </div>
          <p className="text-[13px] text-ink-500 mb-4">
            Sua sugestão pode virar destaque no GíriaFácil
          </p>

          <div className="flex flex-wrap gap-2 mb-4">
            {tabs.map((t) => {
              const Icon = t.icon;
              const isActive = t.id === active;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActive(t.id)}
                  aria-pressed={isActive}
                  className={
                    "inline-flex items-center gap-2 rounded-lg px-3 py-2 text-[13px] font-semibold transition " +
                    (isActive
                      ? "bg-orange text-white"
                      : "bg-surface-alt text-ink-700 hover:bg-border")
                  }
                >
                  <Icon className="h-4 w-4" />
                  {t.label}
                </button>
              );
            })}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!word.trim()) return toast.error("Preencha o campo principal");
              if (!anonId) return;
              mutation.mutate();
            }}
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="md:col-span-2">
                <label
                  htmlFor="sug-word"
                  className="block text-[12px] font-semibold text-ink-700 mb-1.5"
                >
                  {wordLabel}
                </label>
                <input
                  id="sug-word"
                  type="text"
                  value={word}
                  onChange={(e) => setWord(e.target.value)}
                  maxLength={80}
                  placeholder={`Digite ${activeMeta.label.toLowerCase().replace("sugerir ", "")} aqui...`}
                  className="w-full h-11 rounded-lg border border-border bg-white px-3 text-sm outline-none focus:border-orange focus:ring-2 focus:ring-orange/20"
                />
              </div>
              <div>
                <label
                  htmlFor="sug-region"
                  className="block text-[12px] font-semibold text-ink-700 mb-1.5"
                >
                  Região
                </label>
                <select
                  id="sug-region"
                  value={region}
                  onChange={(e) => setRegion(e.target.value)}
                  className="w-full h-11 rounded-lg border border-border bg-white px-3 text-sm text-ink-700 outline-none focus:border-orange"
                >
                  <option value="">Selecione a região</option>
                  <option>Sudeste</option>
                  <option>Nordeste</option>
                  <option>Sul</option>
                  <option>Norte</option>
                  <option>Centro-Oeste</option>
                </select>
              </div>
              <div>
                <label
                  htmlFor="sug-uf"
                  className="block text-[12px] font-semibold text-ink-700 mb-1.5"
                >
                  Estado (UF)
                </label>
                <select
                  id="sug-uf"
                  value={stateUf}
                  onChange={(e) => {
                    setStateUf(e.target.value);
                    setCity("");
                  }}
                  className="w-full h-11 rounded-lg border border-border bg-white px-3 text-sm text-ink-700 outline-none focus:border-orange"
                >
                  <option value="">Selecione o estado</option>
                  {BR_STATES.map((s) => (
                    <option key={s.uf} value={s.uf}>
                      {s.uf} — {s.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label
                  htmlFor="sug-city"
                  className="block text-[12px] font-semibold text-ink-700 mb-1.5"
                >
                  Cidade (opcional)
                </label>
                {citiesFailed ? (
                  <>
                    <input
                      id="sug-city"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="Digite a cidade"
                      className="w-full h-11 rounded-lg border border-border bg-white px-3 text-sm text-ink-700 outline-none focus:border-orange"
                    />
                    <p className="mt-1 text-[11px] text-ink-500">
                      Não foi possível carregar a lista de cidades — digite o nome.
                    </p>
                  </>
                ) : (
                  <select
                    id="sug-city"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    disabled={!stateUf || citiesQuery.isLoading}
                    className="w-full h-11 rounded-lg border border-border bg-white px-3 text-sm text-ink-700 outline-none focus:border-orange disabled:opacity-60"
                  >
                    <option value="">
                      {!stateUf
                        ? "Selecione o estado primeiro"
                        : citiesQuery.isLoading
                          ? "Carregando cidades..."
                          : "Selecione a cidade"}
                    </option>
                    {(citiesQuery.data ?? []).map((c: string) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                )}

              </div>
              <div className="md:col-span-2">
                <label
                  htmlFor="sug-meaning"
                  className="block text-[12px] font-semibold text-ink-700 mb-1.5"
                >
                  Significado {active === "piada" ? "(contexto)" : ""}
                </label>
                <input
                  id="sug-meaning"
                  type="text"
                  value={meaning}
                  onChange={(e) => setMeaning(e.target.value)}
                  maxLength={280}
                  placeholder="O que significa? Quando usar?"
                  className="w-full h-11 rounded-lg border border-border bg-white px-3 text-sm outline-none focus:border-orange focus:ring-2 focus:ring-orange/20"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={mutation.isPending}
              className="mt-4 inline-flex items-center gap-2 rounded-lg bg-orange px-5 py-2.5 text-sm font-semibold text-white hover:brightness-95 disabled:opacity-60"
            >
              {mutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
              Enviar sugestão
            </button>
          </form>
        </div>

        {/* Right */}
        <div className="card-surface p-4 md:p-5">
          <h3 className="text-sm font-extrabold text-ink-900 mb-4">Últimas sugestões enviadas</h3>
          <div className="space-y-3">
            {(listQuery.data ?? []).length === 0 && (
              <div className="text-[12px] text-ink-500">
                Nenhuma sugestão ainda. Seja o primeiro!
              </div>
            )}
            {listQuery.data?.map((r) => (
              <div
                key={r.id}
                className="grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-3 pb-3 border-b border-border last:border-0"
              >
                <div className="text-sm font-semibold text-ink-900 truncate">{r.word}</div>
                <div className="text-xs text-ink-500">{r.region ?? "—"}</div>
                <span
                  className={
                    "rounded-full px-2.5 py-1 text-[10px] font-semibold " +
                    (STATUS_TONE[r.status] ?? STATUS_TONE["Em análise"])
                  }
                >
                  {r.status}
                </span>
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={() => qc.invalidateQueries({ queryKey: ["suggestions"] })}
            className="mt-4 w-full rounded-lg border border-border py-2 text-xs font-semibold text-ink-700 hover:bg-surface-alt"
          >
            Atualizar lista
          </button>
        </div>
      </div>
    </section>
  );
}
