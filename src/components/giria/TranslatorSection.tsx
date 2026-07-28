import { useEffect, useState } from "react";
import { Languages, Send, Copy, Share2, Loader2 } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";

import { translatePhrase } from "@/lib/translator.functions";
import { SOTAQUES, TRANSLATOR_MODES, type SotaqueId, type TranslatorMode } from "@/lib/br-states";
import { getAnonId } from "@/lib/anon-id";

const MAX_LEN = 200;

const FEATURED_IDS: SotaqueId[] = [
  "paulista",
  "carioca",
  "baianes",
  "mineires",
  "gaucho",
  "ceara",
  "para",
  "brasilia",
];

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    toast.success("Copiado!");
  } catch {
    toast.error("Não foi possível copiar");
  }
}

function shareTo(target: "whatsapp" | "instagram" | "native", text: string) {
  if (!text) return toast.error("Traduza uma frase primeiro");
  const withTag = `${text}\n\n— traduzido no GíriaFácil 🇧🇷`;
  const encoded = encodeURIComponent(withTag);
  if (target === "whatsapp") {
    window.open(`https://wa.me/?text=${encoded}`, "_blank", "noopener");
  } else if (target === "instagram") {
    copyText(withTag);
    toast.info("Texto copiado — cole no seu story do Instagram");
  } else if (typeof navigator.share === "function") {
    navigator.share({ text: withTag }).catch(() => {});
  } else {
    copyText(withTag);
  }
}

export function TranslatorSection({ initialPhrase }: { initialPhrase?: string }) {
  const [accentId, setAccentId] = useState<SotaqueId>("carioca");
  const [showAllAccents, setShowAllAccents] = useState(false);
  const [mode, setMode] = useState<TranslatorMode>("default");
  const [phrase, setPhrase] = useState(initialPhrase?.slice(0, MAX_LEN) || "E aí amigo, tudo bem?");
  const [original, setOriginal] = useState("");
  const [translated, setTranslated] = useState("");
  const [source, setSource] = useState<"seed" | "ai" | "cache" | null>(null);
  const [anonId, setAnonId] = useState("");
  const [lastPhrase, setLastPhrase] = useState<string | null>(null);

  useEffect(() => setAnonId(getAnonId()), []);

  const translateFn = useServerFn(translatePhrase);
  const mutation = useMutation({
    mutationFn: (input: { phrase: string; accentId: SotaqueId; mode: TranslatorMode }) =>
      translateFn({ data: { ...input, anonId } }),
    onSuccess: (res, vars) => {
      setOriginal(vars.phrase);
      setTranslated(res.translated);
      setSource(res.source);
      setLastPhrase(vars.phrase);
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const mutate = mutation.mutate;
  const isPending = mutation.isPending;

  // Re-traduz automaticamente ao trocar sotaque/modo (sem precisar clicar de novo).
  useEffect(() => {
    if (!lastPhrase || !anonId || isPending) return;
    if (phrase.trim() !== lastPhrase) return;
    mutate({ phrase: lastPhrase, accentId, mode });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accentId, mode]);


  const activeLabel = SOTAQUES.find((s) => s.id === accentId)?.label ?? "";
  const remaining = MAX_LEN - phrase.length;

  return (
    <section className="card-surface soft-shadow rounded-[20px] p-5 md:p-6">
      <div className="flex items-start gap-3 mb-5">
        <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-purple-soft text-purple">
          <Languages className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <h2 className="text-lg md:text-xl font-extrabold text-ink-900">Tradutor de Frases</h2>
          <p className="text-[13px] text-ink-500">
            Digite uma frase e traduza para o sotaque brasileiro que quiser — com ajuda de IA
          </p>
        </div>
      </div>

      <form
        className="flex flex-col gap-2 mb-4"
        onSubmit={(e) => {
          e.preventDefault();
          const t = phrase.trim();
          if (!t) return toast.error("Digite uma frase primeiro");
          if (!anonId) return toast.error("Aguarde um instante e tente de novo");
          mutation.mutate({ phrase: t, accentId, mode });
        }}
      >
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1 relative">
            <input
              type="text"
              value={phrase}
              onChange={(e) => setPhrase(e.target.value.slice(0, MAX_LEN))}
              maxLength={MAX_LEN}
              placeholder="Digite sua frase aqui... (máx. 200 caracteres)"
              className="w-full h-14 rounded-xl border border-border bg-white px-4 pr-16 text-sm text-ink-700 placeholder:text-ink-400 outline-none focus:border-purple focus:ring-2 focus:ring-purple/20"
              aria-label="Frase original"
            />
            <span
              className={
                "absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-semibold " +
                (remaining < 20 ? "text-orange" : "text-ink-400")
              }
              aria-live="polite"
            >
              {remaining}
            </span>
          </div>
          <button
            type="submit"
            disabled={mutation.isPending}
            className="h-14 rounded-xl bg-purple px-6 text-sm font-semibold text-white hover:brightness-95 disabled:opacity-60 inline-flex items-center justify-center gap-2"
          >
            {mutation.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
            Traduzir
          </button>
        </div>
      </form>

      <div className="mb-3">
        <div className="text-[11px] font-semibold text-ink-500 mb-1.5 uppercase tracking-wide">
          Sotaque
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {FEATURED_IDS.map((id) => {
            const s = SOTAQUES.find((x) => x.id === id)!;
            const isActive = s.id === accentId;
            return (
              <button
                type="button"
                key={s.id}
                onClick={() => setAccentId(s.id)}
                className={
                  "inline-flex items-center gap-2 rounded-full px-4 py-2 text-[13px] font-semibold transition " +
                  (isActive
                    ? "bg-purple-soft text-purple"
                    : "bg-surface-alt text-ink-700 hover:bg-border")
                }
              >
                <span aria-hidden="true">{s.emoji}</span>
                {s.label}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setShowAllAccents((v) => !v)}
            className={
              "inline-flex items-center gap-2 rounded-full px-4 py-2 text-[13px] font-semibold transition ml-auto " +
              (showAllAccents
                ? "bg-ink-900 text-white hover:bg-ink-700"
                : "bg-white border border-purple text-purple hover:bg-purple-soft")
            }
            aria-expanded={showAllAccents}
          >
            {showAllAccents ? "Ver menos" : "Ver mais sotaques 🇧🇷"}
          </button>
        </div>

        <div
          className={`grid transition-all duration-300 ease-out ${
            showAllAccents ? "grid-rows-[1fr] mt-3" : "grid-rows-[0fr]"
          }`}
        >
          <div className="overflow-hidden flex flex-wrap gap-2">
            {SOTAQUES.filter((s) => !FEATURED_IDS.includes(s.id)).map((s) => {
              const isActive = s.id === accentId;
              return (
                <button
                  type="button"
                  key={s.id}
                  onClick={() => setAccentId(s.id)}
                  className={
                    "inline-flex items-center gap-2 rounded-full px-4 py-2 text-[13px] font-semibold transition " +
                    (isActive
                      ? "bg-purple-soft text-purple"
                      : "bg-surface-alt text-ink-700 hover:bg-border")
                  }
                >
                  <span aria-hidden="true">{s.emoji}</span>
                  {s.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="mb-5">
        <div className="text-[11px] font-semibold text-ink-500 mb-1.5 uppercase tracking-wide">
          Modo
        </div>
        <div className="flex flex-wrap gap-2">
          {TRANSLATOR_MODES.map((m) => {
            const isActive = m.id === mode;
            return (
              <button
                type="button"
                key={m.id}
                onClick={() => setMode(m.id)}
                className={
                  "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[12px] font-semibold transition " +
                  (isActive
                    ? "bg-ink-900 text-white"
                    : "bg-surface-alt text-ink-700 hover:bg-border")
                }
              >
                <span aria-hidden="true">{m.emoji}</span>
                {m.label}
              </button>
            );
          })}
        </div>
      </div>

      {original && (
        <div className="rounded-xl bg-surface-alt p-4 mb-3 relative">
          <div className="text-[11px] text-ink-500 mb-1">Original:</div>
          <div className="text-sm font-semibold text-ink-900 pr-8">{original}</div>
          <button
            type="button"
            onClick={() => copyText(original)}
            aria-label="Copiar original"
            className="absolute top-3 right-3 text-ink-400 hover:text-ink-700"
          >
            <Copy className="h-4 w-4" />
          </button>
        </div>
      )}

      <div className="rounded-xl bg-purple-soft/60 p-4 min-h-[96px]">
        <div className="flex items-center justify-between mb-1">
          <div className="text-[11px] text-purple font-semibold">{activeLabel}:</div>
          {source && (
            <span className="text-[10px] font-semibold uppercase tracking-wide text-purple/70">
              {source === "ai" ? "🤖 IA" : source === "cache" ? "⚡ cache" : "📚 curado"}
            </span>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="text-base font-bold text-ink-900 flex-1 min-w-[200px]">
            {mutation.isPending ? "Traduzindo..." : translated || "Sua tradução vai aparecer aqui."}
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => copyText(translated)}
              disabled={!translated}
              className="inline-flex items-center gap-1.5 rounded-lg bg-white border border-border px-3 py-2 text-xs font-semibold text-ink-700 hover:bg-surface-alt disabled:opacity-50"
            >
              <Copy className="h-4 w-4" /> Copiar
            </button>
            <button
              type="button"
              onClick={() => shareTo("whatsapp", translated)}
              disabled={!translated}
              className="inline-flex items-center gap-1.5 rounded-lg bg-white border border-border px-3 py-2 text-xs font-semibold text-ink-700 hover:bg-surface-alt disabled:opacity-50"
            >
              <span aria-hidden="true">🟢</span> WhatsApp
            </button>
            <button
              type="button"
              onClick={() => shareTo("instagram", translated)}
              disabled={!translated}
              className="inline-flex items-center gap-1.5 rounded-lg bg-white border border-border px-3 py-2 text-xs font-semibold text-ink-700 hover:bg-surface-alt disabled:opacity-50"
            >
              <span aria-hidden="true">📸</span> Instagram
            </button>
            <button
              type="button"
              onClick={() => shareTo("native", translated)}
              disabled={!translated}
              className="inline-flex items-center gap-1.5 rounded-lg bg-white border border-border px-3 py-2 text-xs font-semibold text-ink-700 hover:bg-surface-alt disabled:opacity-50"
            >
              <Share2 className="h-4 w-4" /> Compartilhar
            </button>
          </div>
        </div>
      </div>

      <p className="mt-3 text-[11px] text-ink-400 text-center">
        Limite: 20 traduções por dia · máx. 200 caracteres por frase
      </p>
    </section>
  );
}
