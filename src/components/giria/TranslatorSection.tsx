import { useMemo, useState } from "react";
import { Languages, Send, Copy, Share2, ChevronDown } from "lucide-react";
import { toast } from "sonner";

const sotaques = [
  { id: "mineires", label: "Mineirês", emoji: "🔺" },
  { id: "carioca", label: "Carioca", emoji: "🏖️" },
  { id: "nordestino", label: "Nordestino", emoji: "🌵" },
  { id: "gaucho", label: "Gaúcho", emoji: "🤠" },
  { id: "paraibes", label: "Paraibês", emoji: "🎯" },
  { id: "amazonida", label: "Amazônida", emoji: "🌿" },
] as const;

type SotaqueId = (typeof sotaques)[number]["id"];

// Simple placeholder rule-based "translations" — swap for AI later.
const translate = (phrase: string, sotaque: SotaqueId) => {
  const p = phrase.trim();
  if (!p) return "";
  switch (sotaque) {
    case "mineires":
      return p
        .replace(/\bvoc[êe]\b/gi, "cê")
        .replace(/\bamigo\b/gi, "uai sô")
        .replace(/tudo bem\??/gi, "cê tá bão?");
    case "carioca":
      return p.replace(/\bamigo\b/gi, "mermão").replace(/tudo bem\??/gi, "suave, irmão?");
    case "nordestino":
      return (
        "Oxente! " + p.replace(/\bamigo\b/gi, "meu rei").replace(/tudo bem\??/gi, "tá bom visse?")
      );
    case "gaucho":
      return "Bah, " + p.replace(/\bamigo\b/gi, "tchê").replace(/tudo bem\??/gi, "tá tri?");
    case "paraibes":
      return p.replace(/\bamigo\b/gi, "mah rapaz").replace(/tudo bem\??/gi, "tá bonito?");
    case "amazonida":
      return p.replace(/\bamigo\b/gi, "maninho").replace(/tudo bem\??/gi, "tá tranquilo, égua?");
  }
};

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    toast.success("Copiado!");
  } catch {
    toast.error("Não foi possível copiar");
  }
}

function shareTo(target: "whatsapp" | "instagram" | "native", text: string) {
  const encoded = encodeURIComponent(text);
  if (target === "whatsapp") {
    window.open(`https://wa.me/?text=${encoded}`, "_blank", "noopener");
  } else if (target === "instagram") {
    copyText(text);
    toast.info("Texto copiado — cole no seu story do Instagram");
  } else if (typeof navigator.share === "function") {
    navigator.share({ text }).catch(() => {});
  } else {
    copyText(text);
  }
}

export function TranslatorSection() {
  const [active, setActive] = useState<SotaqueId>("mineires");
  const [phrase, setPhrase] = useState("E aí amigo, tudo bem?");
  const [submitted, setSubmitted] = useState("E aí amigo, tudo bem?");

  const translated = useMemo(() => translate(submitted, active), [submitted, active]);
  const activeLabel = sotaques.find((s) => s.id === active)?.label ?? "";

  return (
    <section className="card-surface soft-shadow rounded-[20px] p-5 md:p-6">
      <div className="flex items-start gap-3 mb-5">
        <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-purple-soft text-purple">
          <Languages className="h-5 w-5" />
        </div>
        <div>
          <h2 className="text-lg md:text-xl font-extrabold text-ink-900">Tradutor de Frases</h2>
          <p className="text-[13px] text-ink-500">
            Digite uma frase e veja como ela fica em diferentes sotaques
          </p>
        </div>
      </div>

      <form
        className="flex flex-col sm:flex-row gap-3 mb-4"
        onSubmit={(e) => {
          e.preventDefault();
          const t = phrase.trim();
          if (!t) return toast.error("Digite uma frase primeiro");
          setSubmitted(t);
        }}
      >
        <input
          type="text"
          value={phrase}
          onChange={(e) => setPhrase(e.target.value)}
          placeholder="Digite sua frase aqui..."
          className="flex-1 h-14 rounded-xl border border-border bg-white px-4 text-sm text-ink-700 placeholder:text-ink-400 outline-none focus:border-purple focus:ring-2 focus:ring-purple/20"
        />
        <button
          type="submit"
          className="h-14 rounded-xl bg-purple px-6 text-sm font-semibold text-white hover:brightness-95 inline-flex items-center justify-center gap-2"
        >
          Traduzir <Send className="h-4 w-4" />
        </button>
      </form>

      <div className="flex flex-wrap gap-2 mb-5">
        {sotaques.map((s) => {
          const isActive = s.id === active;
          return (
            <button
              type="button"
              key={s.id}
              onClick={() => setActive(s.id)}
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

      <div className="rounded-xl bg-surface-alt p-4 mb-3 relative">
        <div className="text-[11px] text-ink-500 mb-1">Original:</div>
        <div className="text-sm font-semibold text-ink-900 pr-8">{submitted}</div>
        <button
          type="button"
          onClick={() => copyText(submitted)}
          aria-label="Copiar original"
          className="absolute top-3 right-3 text-ink-400 hover:text-ink-700"
        >
          <Copy className="h-4 w-4" />
        </button>
      </div>

      <div className="rounded-xl bg-purple-soft/60 p-4">
        <div className="text-[11px] text-purple font-semibold mb-1">{activeLabel}:</div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="text-base font-bold text-ink-900 flex-1 min-w-[200px]">
            {translated || "—"}
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => copyText(translated)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-white border border-border px-3 py-2 text-xs font-semibold text-ink-700 hover:bg-surface-alt"
            >
              <Copy className="h-4 w-4" /> Copiar
            </button>
            <button
              type="button"
              onClick={() => shareTo("whatsapp", translated)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-white border border-border px-3 py-2 text-xs font-semibold text-ink-700 hover:bg-surface-alt"
            >
              <span aria-hidden="true">🟢</span> WhatsApp
            </button>
            <button
              type="button"
              onClick={() => shareTo("instagram", translated)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-white border border-border px-3 py-2 text-xs font-semibold text-ink-700 hover:bg-surface-alt"
            >
              <span aria-hidden="true">📸</span> Instagram
            </button>
            <button
              type="button"
              onClick={() => shareTo("native", translated)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-white border border-border px-3 py-2 text-xs font-semibold text-ink-700 hover:bg-surface-alt"
            >
              <Share2 className="h-4 w-4" /> Compartilhar
            </button>
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={() => toast.info("Em breve: comparar todos os sotaques lado a lado")}
        className="mt-4 mx-auto flex items-center gap-1 text-xs font-semibold text-ink-500 hover:text-ink-700"
      >
        Ver outras versões <ChevronDown className="h-3.5 w-3.5" />
      </button>
    </section>
  );
}
