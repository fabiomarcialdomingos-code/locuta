import { useMemo, useState } from "react";
import {
  BookOpen,
  Search,
  ThumbsUp,
  ChevronDown,
  MapPin,
  ShieldCheck,
  ScrollText,
} from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Link } from "@tanstack/react-router";
import { toast } from "sonner";
import {
  getDictionaryWords,
  getMyDictionaryLikes,
  toggleDictionaryLike,
  type DictionaryWord,
} from "@/lib/dictionary.functions";
import { getAnonId } from "@/lib/anon-id";

const hot = ["Mermão", "Oxente", "Brabo", "Visse", "Trem", "Arretado", "Pô", "Bah"];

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

export function DictionarySection({ inicial }: { inicial: DictionaryWord[] }) {
  const [query, setQuery] = useState("");
  const [showAll, setShowAll] = useState(false);
  const [expandedHistoria, setExpandedHistoria] = useState<Set<string>>(new Set());
  const qc = useQueryClient();
  const anonId = getAnonId();

  const { data: words } = useQuery({
    queryKey: ["dictionary_words"],
    queryFn: () => getDictionaryWords(),
    initialData: inicial,
    staleTime: 60_000,
  });

  const toggleHistoria = (id: string) => {
    setExpandedHistoria((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const getMyLikesFn = useServerFn(getMyDictionaryLikes);
  const { data: likedIds = [] } = useQuery({
    queryKey: ["dictionary_likes", anonId],
    queryFn: () => getMyLikesFn({ data: { anonId } }),
  });
  const liked = useMemo(() => new Set(likedIds), [likedIds]);

  const toggleLikeFn = useServerFn(toggleDictionaryLike);
  const toggleLike = useMutation({
    mutationFn: (wordId: string) => toggleLikeFn({ data: { wordId, anonId } }),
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

  const visible = showAll || query ? filtered : filtered.slice(0, 24);

  return (
    <section className="card-surface soft-shadow rounded-[20px] p-5 md:p-6">
      <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_minmax(240px,320px)] gap-4 items-start mb-4">
        <div className="flex items-start gap-3">
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-green-soft text-green">
            <BookOpen className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-lg md:text-2xl font-extrabold text-ink-900">
              Dicionário de gírias
            </h1>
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
            className="w-full h-11 rounded-xl border border-border bg-surface pl-4 pr-10 text-sm outline-none focus:border-purple focus:ring-2 focus:ring-purple/20"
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

      {visible.length === 0 ? (
        <div className="text-center text-sm text-ink-500 py-6">
          Nenhuma gíria encontrada{query ? ` para "${query}"` : ""}.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {visible.map((w) => {
            const isLiked = w.id !== null && liked.has(w.id);
            const isValidated = Boolean(w.locuta_validated);
            const historiaExpanded = expandedHistoria.has(w.slug);
            const historia = w.locuta_origem?.trim() || null;
            const historiaIsLong = (historia?.length ?? 0) > HISTORIA_PREVIEW_LEN;
            const historiaText =
              historia && historiaIsLong && !historiaExpanded
                ? historia.slice(0, HISTORIA_PREVIEW_LEN).trimEnd() + "…"
                : historia;
            return (
              <div key={w.slug} className="card-surface p-4 flex flex-col gap-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <h3 className="truncate text-base font-extrabold text-ink-900">
                      <Link to="/giria/$slug" params={{ slug: w.slug }} className="hover:underline">
                        {w.word}
                      </Link>
                    </h3>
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
                        onClick={() => toggleHistoria(w.slug)}
                        className="mt-1 font-semibold text-purple hover:underline"
                      >
                        {historiaExpanded ? "Ver menos" : "Ver história completa"}
                      </button>
                    )}
                  </div>
                )}
                {w.id && (
                  <button
                    type="button"
                    onClick={() => toggleLike.mutate(w.id!)}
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
                )}
              </div>
            );
          })}
        </div>
      )}

      {!query && filtered.length > 24 && (
        <button
          type="button"
          onClick={() => setShowAll((s) => !s)}
          className="mt-4 mx-auto flex items-center gap-1 text-xs font-semibold text-ink-500 hover:text-ink-700"
        >
          {showAll ? "Ver menos" : `Ver mais gírias (${filtered.length - 24})`}{" "}
          <ChevronDown className={"h-3.5 w-3.5 transition " + (showAll ? "rotate-180" : "")} />
        </button>
      )}
    </section>
  );
}
