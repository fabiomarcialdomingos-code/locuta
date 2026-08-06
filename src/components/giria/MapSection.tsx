import { useEffect, useMemo, useState } from "react";
import { MapPin, Search, ThumbsUp, ArrowLeft } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Link } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { getAnonId } from "@/lib/anon-id";
import { BR_STATES } from "@/lib/br-states";

const REGIONS = [
  { id: "N", name: "Norte", color: "fill-green-500", hover: "fill-green-400", states: ["AC", "AP", "AM", "PA", "RO", "RR", "TO"] },
  { id: "NE", name: "Nordeste", color: "fill-yellow-500", hover: "fill-yellow-400", states: ["AL", "BA", "CE", "MA", "PB", "PE", "PI", "RN", "SE"] },
  { id: "CO", name: "Centro-Oeste", color: "fill-orange-500", hover: "fill-orange-400", states: ["DF", "GO", "MT", "MS"] },
  { id: "SE", name: "Sudeste", color: "fill-purple-500", hover: "fill-purple-400", states: ["ES", "MG", "RJ", "SP"] },
  { id: "S", name: "Sul", color: "fill-blue-500", hover: "fill-blue-400", states: ["PR", "RS", "SC"] },
];

const REGION_PATHS: Record<string, string> = {
  N: "M120,60 L220,40 L260,90 L240,160 L180,170 L100,140 Z",
  NE: "M260,90 L360,60 L400,120 L380,210 L300,230 L240,160 Z",
  CO: "M180,170 L240,160 L300,230 L280,300 L200,310 L140,260 Z",
  SE: "M300,230 L380,210 L390,290 L340,340 L280,300 Z",
  S: "M200,310 L280,300 L340,340 L320,400 L220,410 L160,360 Z",
};

const REGION_LABELS: Record<string, { x: number; y: number }> = {
  N: { x: 170, y: 110 },
  NE: { x: 320, y: 150 },
  CO: { x: 220, y: 240 },
  SE: { x: 340, y: 280 },
  S: { x: 250, y: 360 },
};

type Word = {
  id: string;
  word: string;
  region: string;
  state_uf: string | null;
  meaning: string;
  example: string | null;
  likes_count: number;
};

function toneFor(region: string): string {
  const r = region.toLowerCase();
  if (r.includes("carioca")) return "bg-green-soft text-green";
  if (r.includes("nordest")) return "bg-yellow-soft text-orange";
  if (r.includes("gaú") || r.includes("gau")) return "bg-yellow-soft text-orange";
  if (r.includes("mineir")) return "bg-green-soft text-green";
  if (r.includes("paulist")) return "bg-surface-alt text-ink-500";
  return "bg-surface-alt text-ink-500";
}

function fmt(n: number) {
  return n >= 1000 ? (n / 1000).toFixed(1).replace(".0", "") + "k" : String(n);
}

interface Props {
  initialUf?: string;
}

export function MapSection({ initialUf }: Props) {
  const [selectedUf, setSelectedUf] = useState<string | null>(initialUf ?? null);
  const [query, setQuery] = useState("");
  const [hoverRegion, setHoverRegion] = useState<string | null>(null);
  const qc = useQueryClient();
  const anonId = getAnonId();

  useEffect(() => {
    if (initialUf) setSelectedUf(initialUf);
  }, [initialUf]);

  const { data: words = [], isLoading } = useQuery({
    queryKey: ["dictionary_words"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("dictionary_words")
        .select("id, word, region, state_uf, meaning, example, likes_count")
        .order("likes_count", { ascending: false })
        .order("word", { ascending: true });
      if (error) throw error;
      return data as Word[];
    },
  });

  const { data: likedIds = [] } = useQuery({
    queryKey: ["dictionary_likes", anonId],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("my_dictionary_likes", { _anon_id: anonId });
      if (error) throw error;
      return (data ?? []).map((r: { word_id: string }) => r.word_id);
    },
  });
  const liked = useMemo(() => new Set(likedIds), [likedIds]);

  const toggleLike = useMutation({
    mutationFn: async (wordId: string) => {
      const { error } = await supabase.rpc("toggle_dictionary_like", {
        _word_id: wordId,
        _anon_id: anonId,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["dictionary_words"] });
      qc.invalidateQueries({ queryKey: ["dictionary_likes", anonId] });
    },
    onError: () => toast.error("Não foi possível registrar sua curtida"),
  });

  const countsByUf = useMemo(() => {
    const map = new Map<string, number>();
    for (const w of words) {
      if (w.state_uf) map.set(w.state_uf, (map.get(w.state_uf) ?? 0) + 1);
    }
    return map;
  }, [words]);

  const filtered = useMemo(() => {
    let list = words;
    if (selectedUf) {
      list = list.filter((w) => w.state_uf === selectedUf);
    }
    const q = query.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (w) =>
          w.word.toLowerCase().includes(q) ||
          w.meaning.toLowerCase().includes(q) ||
          w.region.toLowerCase().includes(q) ||
          (w.state_uf && w.state_uf.toLowerCase().includes(q))
      );
    }
    return list;
  }, [words, selectedUf, query]);

  const selectedStateName = useMemo(() => {
    if (!selectedUf) return null;
    return BR_STATES.find((s) => s.uf === selectedUf)?.name ?? selectedUf;
  }, [selectedUf]);

  function selectRegion(regionId: string) {
    const region = REGIONS.find((r) => r.id === regionId);
    if (!region) return;
    // Pick the state with most slang in that region, or first
    let best = region.states[0];
    let bestCount = -1;
    for (const uf of region.states) {
      const c = countsByUf.get(uf) ?? 0;
      if (c > bestCount) {
        bestCount = c;
        best = uf;
      }
    }
    setSelectedUf(best);
  }

  return (
    <section className="space-y-5" aria-label="Mapa de gírias do Brasil">
      <div className="card-gradient rounded-2xl p-5 md:p-6 shadow-card">
        <div className="flex items-center gap-3 mb-4">
          <div className="rounded-xl bg-purple p-2.5 text-white shadow-soft">
            <MapPin className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg md:text-xl font-extrabold text-ink-900">Mapa de Gírias do Brasil</h2>
            <p className="text-xs md:text-sm text-ink-500">Clique em uma região ou estado para descobrir as expressões locais.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
          {/* Map */}
          <div className="bg-surface rounded-xl p-4 border border-border shadow-soft overflow-x-auto">
            <svg viewBox="0 0 450 450" className="w-full h-auto max-h-[420px] mx-auto" role="img" aria-label="Mapa interativo das regiões do Brasil">
              {REGIONS.map((r) => (
                <g key={r.id}>
                  <path
                    d={REGION_PATHS[r.id]}
                    className={`${r.color} stroke-white stroke-2 cursor-pointer transition-all duration-200 ${hoverRegion === r.id ? r.hover : ""}`}
                    onClick={() => selectRegion(r.id)}
                    onMouseEnter={() => setHoverRegion(r.id)}
                    onMouseLeave={() => setHoverRegion(null)}
                  />
                  <text
                    x={REGION_LABELS[r.id].x}
                    y={REGION_LABELS[r.id].y}
                    textAnchor="middle"
                    className="fill-white text-[10px] font-bold pointer-events-none select-none"
                  >
                    {r.name}
                  </text>
                </g>
              ))}
            </svg>
            <p className="text-center text-[11px] text-ink-400 mt-2">Clique em uma região para filtrar</p>
          </div>

          {/* State list */}
          <div className="space-y-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar gíria, estado ou significado..."
                className="w-full rounded-xl border border-border bg-white pl-9 pr-4 py-2.5 text-sm text-ink-900 placeholder:text-ink-300 focus:outline-none focus:ring-2 focus:ring-purple/30"
              />
            </div>

            <div className="bg-surface rounded-xl border border-border p-3 max-h-[340px] overflow-y-auto">
              <h3 className="text-xs font-bold text-ink-500 uppercase tracking-wide mb-2">Estados</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {BR_STATES.map((s) => {
                  const count = countsByUf.get(s.uf) ?? 0;
                  const active = selectedUf === s.uf;
                  return (
                    <button
                      key={s.uf}
                      onClick={() => setSelectedUf(active ? null : s.uf)}
                      className={`text-left rounded-lg px-3 py-2 text-xs font-semibold transition-colors border ${
                        active
                          ? "bg-purple text-white border-purple"
                          : "bg-white text-ink-700 border-border hover:border-purple/40 hover:bg-purple/5"
                      }`}
                    >
                      <span className="block truncate">{s.name}</span>
                      <span className={`text-[10px] ${active ? "text-white/80" : "text-ink-400"}`}>
                        {count} gíria{count === 1 ? "" : "s"}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Results */}
      <div className="card-gradient rounded-2xl p-5 md:p-6 shadow-card">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base md:text-lg font-extrabold text-ink-900">
            {selectedStateName ? `Gírias de ${selectedStateName}` : "Gírias em destaque no Brasil"}
          </h3>
          {selectedUf && (
            <button
              onClick={() => setSelectedUf(null)}
              className="flex items-center gap-1 text-xs font-semibold text-purple hover:underline"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Ver todo o Brasil
            </button>
          )}
        </div>

        {isLoading ? (
          <div className="text-center py-10 text-ink-400 text-sm">Carregando gírias...</div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-10 text-ink-500 text-sm">
            Nenhuma gíria encontrada{selectedStateName ? ` para ${selectedStateName}` : ""}.
            {selectedStateName && (
              <>
                {" "}
                <Link to="/sugestoes" className="text-purple hover:underline font-semibold">
                  Sugira uma gíria da região
                </Link>
              </>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filtered.map((w) => (
              <article
                key={w.id}
                className="bg-surface rounded-xl border border-border p-4 shadow-soft hover:shadow-card hover:-translate-y-1 transition-all duration-200"
              >
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div>
                    <h4 className="text-base font-extrabold text-ink-900">{w.word}</h4>
                    <div className="flex flex-wrap items-center gap-2 mt-1">
                      <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold ${toneFor(w.region)}`}>
                        {w.region}
                      </span>
                      {w.state_uf && (
                        <span className="inline-flex items-center rounded-full bg-surface-alt px-2 py-0.5 text-[10px] font-bold text-ink-500">
                          {w.state_uf}
                        </span>
                      )}
                    </div>
                  </div>
                  <button
                    onClick={() => toggleLike.mutate(w.id)}
                    className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold transition-colors ${
                      liked.has(w.id) ? "bg-purple text-white" : "bg-surface-alt text-ink-500 hover:bg-purple/10"
                    }`}
                    aria-pressed={liked.has(w.id)}
                  >
                    <ThumbsUp className="w-3.5 h-3.5" />
                    {fmt(w.likes_count)}
                  </button>
                </div>
                <p className="text-sm text-ink-700 leading-relaxed mb-2">{w.meaning}</p>
                {w.example && (
                  <p className="text-xs text-ink-500 italic border-l-2 border-purple/30 pl-2">"{w.example}"</p>
                )}
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
