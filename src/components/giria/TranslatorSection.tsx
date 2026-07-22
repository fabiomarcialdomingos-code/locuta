import { useState } from "react";
import { Languages, Send, Copy, Share2, ChevronDown } from "lucide-react";

const sotaques = [
  { id: "mineires", label: "Mineirês", emoji: "🔺" },
  { id: "carioca", label: "Carioca", emoji: "🏖️" },
  { id: "nordestino", label: "Nordestino", emoji: "🌵" },
  { id: "gaucho", label: "Gaúcho", emoji: "🤠" },
  { id: "paraibes", label: "Paraibês", emoji: "🎯" },
  { id: "amazonida", label: "Amazônida", emoji: "🌿" },
];

export function TranslatorSection() {
  const [active, setActive] = useState("mineires");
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

      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <input
          type="text"
          placeholder="Digite sua frase aqui..."
          defaultValue="E aí amigo, tudo bem?"
          className="flex-1 h-14 rounded-xl border border-border bg-white px-4 text-sm text-ink-700 placeholder:text-ink-400 outline-none focus:border-purple focus:ring-2 focus:ring-purple/20"
        />
        <button className="h-14 rounded-xl bg-purple px-6 text-sm font-semibold text-white hover:brightness-95 inline-flex items-center justify-center gap-2">
          Traduzir <Send className="h-4 w-4" />
        </button>
      </div>

      <div className="flex flex-wrap gap-2 mb-5">
        {sotaques.map((s) => {
          const isActive = s.id === active;
          return (
            <button
              key={s.id}
              onClick={() => setActive(s.id)}
              className={
                "inline-flex items-center gap-2 rounded-full px-4 py-2 text-[13px] font-semibold transition " +
                (isActive
                  ? "bg-purple-soft text-purple"
                  : "bg-surface-alt text-ink-700 hover:bg-border")
              }
            >
              <span>{s.emoji}</span>
              {s.label}
            </button>
          );
        })}
      </div>

      <div className="rounded-xl bg-surface-alt p-4 mb-3 relative">
        <div className="text-[11px] text-ink-500 mb-1">Original:</div>
        <div className="text-sm font-semibold text-ink-900">E aí amigo, tudo bem?</div>
        <button className="absolute top-3 right-3 text-ink-400 hover:text-ink-700">
          <Copy className="h-4 w-4" />
        </button>
      </div>

      <div className="rounded-xl bg-purple-soft/60 p-4">
        <div className="text-[11px] text-purple font-semibold mb-1">Mineirês:</div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="text-base font-bold text-ink-900 flex-1 min-w-[200px]">
            E aí uai sô, cê tá bão?
          </div>
          <div className="flex flex-wrap gap-2">
            {[
              { label: "Copiar", icon: <Copy className="h-4 w-4" /> },
              { label: "WhatsApp", icon: <span className="text-green">🟢</span> },
              { label: "Instagram", icon: <span>📸</span> },
              { label: "Compartilhar", icon: <Share2 className="h-4 w-4" /> },
            ].map((b) => (
              <button
                key={b.label}
                className="inline-flex items-center gap-1.5 rounded-lg bg-white border border-border px-3 py-2 text-xs font-semibold text-ink-700 hover:bg-surface-alt"
              >
                {b.icon}
                {b.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <button className="mt-4 mx-auto flex items-center gap-1 text-xs font-semibold text-ink-500 hover:text-ink-700">
        Ver outras versões <ChevronDown className="h-3.5 w-3.5" />
      </button>
    </section>
  );
}
