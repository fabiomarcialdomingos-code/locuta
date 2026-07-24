import { useMemo, useState } from "react";
import { BookOpen, Search, ThumbsUp, ChevronDown } from "lucide-react";
import { toast } from "sonner";

const hot = ["Mermão", "Oxente", "Brabo", "Visse", "Trem", "Arretado", "Pô", "Bah"];

type Word = {
  word: string;
  region: string;
  tone: string;
  def: string;
  example: string;
  likes: number;
};

const initialWords: Word[] = [
  {
    word: "Mermão",
    region: "Carioca",
    tone: "bg-green-soft text-green",
    def: "Forma carinhosa de chamar alguém. Usado entre amigos.",
    example: "E aí mermão, beleza?",
    likes: 1200,
  },
  {
    word: "Oxente",
    region: "Nordestino",
    tone: "bg-green-soft text-green",
    def: "Expressão de surpresa ou espanto.",
    example: "Oxente! Que isso?",
    likes: 982,
  },
  {
    word: "Brabo",
    region: "Geral",
    tone: "bg-surface-alt text-ink-500",
    def: "Algo muito bom, impressionante.",
    example: "Esse jogo foi brabo!",
    likes: 1500,
  },
  {
    word: "Bah",
    region: "Gaúcho",
    tone: "bg-yellow-soft text-orange",
    def: "Expressão de admiração, surpresa ou concordância.",
    example: "Bah, que baita ideia!",
    likes: 875,
  },
];

function fmt(n: number) {
  return n >= 1000 ? (n / 1000).toFixed(1).replace(".0", "") + "k" : String(n);
}

export function DictionarySection() {
  const [query, setQuery] = useState("");
  const [words, setWords] = useState(initialWords);
  const [liked, setLiked] = useState<Set<string>>(new Set());

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return words;
    return words.filter((w) => w.word.toLowerCase().includes(q) || w.def.toLowerCase().includes(q));
  }, [words, query]);

  const toggleLike = (word: string) => {
    setLiked((prev) => {
      const next = new Set(prev);
      if (next.has(word)) next.delete(word);
      else next.add(word);
      return next;
    });
    setWords((prev) =>
      prev.map((w) =>
        w.word === word ? { ...w, likes: w.likes + (liked.has(word) ? -1 : 1) } : w,
      ),
    );
  };

  return (
    <section className="card-surface soft-shadow rounded-[20px] p-5 md:p-6">
      <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_minmax(240px,320px)] gap-4 items-start mb-4">
        <div className="flex items-start gap-3">
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-green-soft text-green">
            <BookOpen className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg md:text-xl font-extrabold text-ink-900">Dicionário de Gírias</h2>
            <p className="text-[13px] text-ink-500">Busque o significado das gírias</p>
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
            placeholder="Buscar gíria..."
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

      {filtered.length === 0 ? (
        <div className="text-center text-sm text-ink-500 py-6">
          Nenhuma gíria encontrada para "{query}".
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {filtered.map((w) => {
            const isLiked = liked.has(w.word);
            return (
              <div key={w.word} className="card-surface p-4 flex flex-col gap-2">
                <div className="flex items-start justify-between gap-2">
                  <h4 className="text-base font-extrabold text-ink-900">{w.word}</h4>
                  <span
                    className={"rounded-full px-2.5 py-0.5 text-[10px] font-semibold " + w.tone}
                  >
                    {w.region}
                  </span>
                </div>
                <p className="text-[13px] text-ink-700 leading-relaxed">{w.def}</p>
                <p className="text-[12px] italic text-ink-500">Exemplo: {w.example}</p>
                <button
                  type="button"
                  onClick={() => toggleLike(w.word)}
                  aria-pressed={isLiked}
                  className={
                    "pt-2 mt-auto flex items-center gap-1.5 text-[12px] transition " +
                    (isLiked ? "text-purple font-semibold" : "text-ink-500 hover:text-ink-700")
                  }
                >
                  <ThumbsUp className="h-3.5 w-3.5" />
                  {fmt(w.likes)}
                </button>
              </div>
            );
          })}
        </div>
      )}

      <button
        type="button"
        onClick={() => toast.info("Em breve: dicionário completo com todas as regiões")}
        className="mt-4 mx-auto flex items-center gap-1 text-xs font-semibold text-ink-500 hover:text-ink-700"
      >
        Ver mais gírias <ChevronDown className="h-3.5 w-3.5" />
      </button>
    </section>
  );
}
