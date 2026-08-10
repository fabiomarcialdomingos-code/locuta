import { useMemo, useState } from "react";
import { BookOpen, Search, ThumbsUp, ChevronDown, MapPin, ShieldCheck, ScrollText } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { getAnonId } from "@/lib/anon-id";

const hot = ["Mermão", "Oxente", "Brabo", "Visse", "Trem", "Arretado", "Pô", "Bah"];

type Word = {
  id: string;
  word: string;
  region: string;
  state_uf: string | null;
  meaning: string;
  example: string | null;
  likes_count: number;
  locuta_confidence: number | null;
  locuta_origem: string | null;
  locuta_validated: boolean | null;
};

const HISTORIA_PREVIEW_LEN = 130;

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

export function DictionarySection() {
  const [query, setQuery] = useState("");
  const [showAll, setShowAll] = useState(false);
  const [expandedHistoria, setExpandedHistoria] = useState<Set<string>>(new Set());
  const qc = useQueryClient();
  const anonId = getAnonId();

  const { data: words = [], isLoading } = useQuery({
    queryKey: ["dictionary_words"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("dictionary_words")
        .select(
          "id, word, region, state_uf, meaning, example, likes_count, locuta_confidence, locuta_origem, locuta_validated",
        )
        .order("likes_count", { ascending: false })
        .order("word", { ascending: true });
      if (error) throw error;
      return data as Word[];
    },
  });

  const toggleHistoria = (id: string) => {
    setExpandedHistoria((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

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

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return words;
    return words.filter(
      (w) =>
        w.word.toLowerCase().includes(q) ||
        w.meaning.toLowerCase().includes(q) ||
        w.region.toLowerCase().includes(q),
    );
  }, [words, query]);

  const visible = showAll || query ? filtered : filtered.slice(0, 8);

  return (
    <section className="card-surface soft-shadow rounded-[20px] p-5 md:p-6">
      <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_minmax(240px,320px)] gap-4 items-start mb-4">
        <div className="flex items-start gap-3">
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-green-soft text-green">
            <BookOpen className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg md:text-xl font-extrabold text-ink-900">Dicionário de Gírias</h2>
            <p className="text-[13px] text-ink-500">Busque o significado e a origem das gírias</p>
          </div>
        </div>
        <div className="relative">
          <label htmlFor="dict-search" className="sr-only">
            Buscar gíria
          </label>
          <input
            id="dict-search"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar gíria, significado ou região..."
            className="w-full h-11 rounded-xl border border-border bg-white pl-4 pr-10 text-sm outline-none focus:border-purple focus:ring-2 focus:ring-purple/20"
          />
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-400" />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 mb-5">
        <span className="text-[13px] font-semibold text-ink-700 mr-1">Gírias em alta:</span>
        {hot.map((w) => (
          <button
            key={w}
            type="button"
            onClick={() => setQuery(w)}
            className="rounded-full bg-surface-alt px-3 py-1.5 text-xs font-semibold text-ink-700 hover:bg-border"
          >
            {w}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="text-center text-sm text-ink-500 py-6">Carregando gírias...</div>
      ) : visible.length === 0 ? (
        <div className="text-center text-sm text-ink-500 py-6">
          Nenhuma gíria encontrada{query ? ` para "${query}"` : ""}.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {visible.map((w) => {
            const isLiked = liked.has(w.id);
            const isValidated = Boolean(w.locuta_validated);
            const historiaExpanded = expandedHistoria.has(w.id);
            const historia = w.locuta_origem?.trim() || null;
            const historiaIsLong = (historia?.length ?? 0) > HISTORIA_PREVIEW_LEN;
            const historiaText =
              historia && historiaIsLong && !historiaExpanded
                ? historia.slice(0, HISTORIA_PREVIEW_LEN).trimEnd() + "…"
                : historia;
            return (
              <div key={w.id} className="card-surface p-4 flex flex-col gap-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <h4 className="text-base font-extrabold text-ink-900 truncate">{w.word}</h4>
                    {isValidated && (
                      <span
                        title={
                          w.locuta_confidence != null
                            ? `Verificado pelo LOCUTA — ${w.locuta_confidence}% de confiança na classificação`
                            : "Verificado pelo LOCUTA"
                        }
                        className="inline-flex shrink-0 items-center gap-0.5 rounded-full bg-purple-soft px-2 py-0.5 text-[10px] font-semibold text-purple"
                      >
                        <ShieldCheck className="h-3 w-3" />
                        Verificado
                      </span>
                    )}
                  </div>
                  <span
                    className={
                      "shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-semibold " +
                      toneFor(w.region)
                    }
                  >
                    {w.region}
                  </span>
                </div>
                {w.state_uf && (
                  <div className="flex items-center gap-1 text-[11px] text-ink-500">
                    <MapPin className="h-3 w-3" />
                    <span>Origem: {w.state_uf}</span>
                  </div>
                )}
                <p className="text-[13px] text-ink-700 leading-relaxed">{w.meaning}</p>
                {w.example && (
                  <p className="text-[12px] italic text-ink-500">Exemplo: {w.example}</p>
                )}
                {historiaText && (
                  <div className="rounded-lg bg-surface-alt p-2.5 text-[12px] text-ink-500">
                    <div className="mb-1 flex items-center gap-1 font-semibold text-ink-700">
                      <ScrollText className="h-3 w-3" />
                      <span>História</span>
                    </div>
                    <p className="leading-relaxed">{historiaText}</p>
                    {historiaIsLong && (
                      <button
                        type="button"
                        onClick={() => toggleHistoria(w.id)}
                        className="mt-1 font-semibold text-purple hover:underline"
                      >
                        {historiaExpanded ? "Ver menos" : "Ver história completa"}
                      </button>
                    )}
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => toggleLike.mutate(w.id)}
                  disabled={toggleLike.isPending}
                  aria-pressed={isLiked}
                  className={
                    "pt-2 mt-auto flex items-center gap-1.5 text-[12px] transition disabled:opacity-60 " +
                    (isLiked ? "text-purple font-semibold" : "text-ink-500 hover:text-ink-700")
                  }
                >
                  <ThumbsUp className="h-3.5 w-3.5" />
                  {fmt(w.likes_count)}
                </button>
              </div>
            );
          })}
        </div>
      )}

      {!query && filtered.length > 8 && (
        <button
          type="button"
          onClick={() => setShowAll((s) => !s)}
          className="mt-4 mx-auto flex items-center gap-1 text-xs font-semibold text-ink-500 hover:text-ink-700"
        >
          {showAll ? "Ver menos" : `Ver mais gírias (${filtered.length - 8})`}{" "}
          <ChevronDown className={"h-3.5 w-3.5 transition " + (showAll ? "rotate-180" : "")} />
        </button>
      )}
    </section>
  );
}
