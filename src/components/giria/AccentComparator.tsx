import { useState } from "react";
import { Split, Copy, Share2, Loader2 } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { translatePhrase } from "@/lib/translator.functions";
import { SOTAQUES, TRANSLATOR_MODES, type SotaqueId, type TranslatorMode } from "@/lib/br-states";
import { getAnonId } from "@/lib/anon-id";

const MAX_LEN = 200;

const COMPARE_ACCENT_IDS: SotaqueId[] = [
  "paulista",
  "carioca",
  "baianes",
  "mineires",
  "gaucho",
  "ceara",
];

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    toast.success("Copiado!");
  } catch {
    toast.error("Não foi possível copiar");
  }
}

export function AccentComparator({ initialPhrase }: { initialPhrase?: string }) {
  const [phrase, setPhrase] = useState(initialPhrase?.slice(0, MAX_LEN) || "E aí, beleza?");
  const [mode, setMode] = useState<TranslatorMode>("default");
  const [results, setResults] = useState<
    { accentId: SotaqueId; label: string; emoji: string; text: string }[]
  >([]);
  const translateFn = useServerFn(translatePhrase);
  const anonId = getAnonId();

  const mutation = useMutation({
    mutationFn: async (input: { phrase: string; mode: TranslatorMode }) => {
      const rows = await Promise.all(
        COMPARE_ACCENT_IDS.map(async (accentId) => {
          const sotaque = SOTAQUES.find((s) => s.id === accentId)!;
          const res = await translateFn({
            data: { phrase: input.phrase, accentId, mode: input.mode, anonId },
          });
          return { accentId, label: sotaque.label, emoji: sotaque.emoji, text: res.translated };
        }),
      );
      return rows;
    },
    onSuccess: (rows) => {
      setResults(rows);
      toast.success("Comparação pronta!");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  function shareAll() {
    if (!results.length) return toast.error("Compare primeiro");
    const lines = results.map((r) => `${r.emoji} ${r.label}: ${r.text}`).join("\n");
    const text = `"${phrase.trim()}" em vários sotaques:\n\n${lines}\n\n— Locuta 🇧🇷`;
    if (typeof navigator.share === "function") {
      navigator.share({ title: "Comparador de Sotaques", text }).catch(() => {});
    } else {
      copyText(text);
    }
  }

  const remaining = MAX_LEN - phrase.length;

  return (
    <section className="space-y-5" aria-label="Comparador de sotaques">
      <div className="card-gradient rounded-2xl p-5 md:p-6 shadow-card">
        <div className="flex items-start gap-3 mb-5">
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-purple-soft text-purple">
            <Split className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <h2 className="text-lg md:text-xl font-extrabold text-ink-900">
              Comparador de Sotaques
            </h2>
            <p className="text-[13px] text-ink-500">
              Veja como a mesma frase soa em diferentes cantos do Brasil — de uma só vez.
            </p>
          </div>
        </div>

        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            const t = phrase.trim();
            if (!t) return toast.error("Digite uma frase primeiro");
            mutation.mutate({ phrase: t, mode });
          }}
        >
          <div className="relative">
            <input
              type="text"
              value={phrase}
              onChange={(e) => setPhrase(e.target.value.slice(0, MAX_LEN))}
              maxLength={MAX_LEN}
              placeholder="Digite uma frase para comparar..."
              className="w-full rounded-xl border border-border bg-surface px-4 py-3 text-sm text-ink-900 placeholder:text-ink-300 focus:outline-none focus:ring-2 focus:ring-purple/30"
            />
            <span
              className={`absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold ${remaining < 20 ? "text-red-500" : "text-ink-300"}`}
            >
              {remaining}
            </span>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <select
              value={mode}
              onChange={(e) => setMode(e.target.value as TranslatorMode)}
              className="rounded-xl border border-border bg-surface px-3 py-2.5 text-sm font-semibold text-ink-800 focus:outline-none focus:ring-2 focus:ring-purple/30"
            >
              {TRANSLATOR_MODES.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.emoji} {m.label}
                </option>
              ))}
            </select>
            <button
              type="submit"
              disabled={mutation.isPending}
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-onyx px-5 py-2.5 text-sm font-extrabold text-white shadow-soft hover:bg-onyx/90 disabled:opacity-60"
            >
              {mutation.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Split className="w-4 h-4" />
              )}
              Comparar sotaques
            </button>
          </div>
        </form>
      </div>

      {results.length > 0 && (
        <div className="card-gradient rounded-2xl p-5 md:p-6 shadow-card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base md:text-lg font-extrabold text-ink-900">
              Resultado da comparação
            </h3>
            <div className="flex items-center gap-2">
              <button
                onClick={() =>
                  copyText(results.map((r) => `${r.emoji} ${r.label}: ${r.text}`).join("\n"))
                }
                className="p-2 rounded-lg bg-surface border border-border text-ink-500 hover:text-purple transition-colors"
                title="Copiar comparação"
              >
                <Copy className="w-4 h-4" />
              </button>
              <button
                onClick={shareAll}
                className="p-2 rounded-lg bg-purple text-white hover:bg-purple/90 transition-colors"
                title="Compartilhar"
              >
                <Share2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {results.map((r) => (
              <div
                key={r.accentId}
                className="bg-surface rounded-xl border border-border p-4 shadow-soft hover:shadow-card hover:-translate-y-1 transition-all duration-200"
              >
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-lg" aria-hidden="true">
                    {r.emoji}
                  </span>
                  <span className="text-sm font-extrabold text-ink-900">{r.label}</span>
                </div>
                <p className="text-sm text-ink-700 leading-relaxed">{r.text}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
