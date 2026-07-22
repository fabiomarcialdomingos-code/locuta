import { useState } from "react";
import { Lightbulb, Send, MessageSquare, Languages } from "lucide-react";

const tabs = [
  { id: "giria", label: "Sugerir Gíria", icon: Lightbulb },
  { id: "piada", label: "Sugerir Piada", icon: MessageSquare },
  { id: "trad", label: "Sugerir Tradução", icon: Languages },
];

const recent = [
  { word: "Brota", state: "SP", status: "Em análise", tone: "bg-yellow-soft text-orange" },
  { word: "Cabrunco", state: "BA", status: "Aprovada", tone: "bg-green-soft text-green" },
  { word: "Tchutchuca", state: "RJ", status: "Em análise", tone: "bg-yellow-soft text-orange" },
];

export function SuggestionsSection() {
  const [active, setActive] = useState("giria");
  return (
    <section className="card-surface soft-shadow rounded-[20px] p-5 md:p-6">
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] gap-6">
        {/* Left */}
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xl">💡</span>
            <h2 className="text-lg md:text-xl font-extrabold text-ink-900">
              Sugira e Ajude a Crescer!
            </h2>
            <span className="text-xl">💡</span>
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
                  onClick={() => setActive(t.id)}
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

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <label className="block text-[12px] font-semibold text-ink-700 mb-1.5">
                Qual gíria você quer sugerir?
              </label>
              <input
                type="text"
                placeholder="Digite a gíria aqui..."
                className="w-full h-11 rounded-lg border border-border bg-white px-3 text-sm outline-none focus:border-orange focus:ring-2 focus:ring-orange/20"
              />
            </div>
            <div>
              <label className="block text-[12px] font-semibold text-ink-700 mb-1.5">
                De qual região?
              </label>
              <select className="w-full h-11 rounded-lg border border-border bg-white px-3 text-sm text-ink-500 outline-none focus:border-orange">
                <option>Selecione a região</option>
                <option>Sudeste</option>
                <option>Nordeste</option>
                <option>Sul</option>
                <option>Norte</option>
                <option>Centro-Oeste</option>
              </select>
            </div>
            <div>
              <label className="block text-[12px] font-semibold text-ink-700 mb-1.5">
                Significado da gíria
              </label>
              <input
                type="text"
                placeholder="O que significa? Quando usar?"
                className="w-full h-11 rounded-lg border border-border bg-white px-3 text-sm outline-none focus:border-orange focus:ring-2 focus:ring-orange/20"
              />
            </div>
          </div>

          <button className="mt-4 inline-flex items-center gap-2 rounded-lg bg-orange px-5 py-2.5 text-sm font-semibold text-white hover:brightness-95">
            <Send className="h-4 w-4" />
            Enviar sugestão
          </button>
        </div>

        {/* Right */}
        <div className="card-surface p-4 md:p-5">
          <h3 className="text-sm font-extrabold text-ink-900 mb-4">Últimas sugestões enviadas</h3>
          <div className="space-y-3">
            {recent.map((r) => (
              <div
                key={r.word}
                className="grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-3 pb-3 border-b border-border last:border-0"
              >
                <div className="text-sm font-semibold text-ink-900 truncate">{r.word}</div>
                <div className="text-xs text-ink-500">{r.state}</div>
                <span
                  className={"rounded-full px-2.5 py-1 text-[10px] font-semibold " + r.tone}
                >
                  {r.status}
                </span>
              </div>
            ))}
          </div>
          <button className="mt-4 w-full rounded-lg border border-border py-2 text-xs font-semibold text-ink-700 hover:bg-surface-alt">
            Ver todas as sugestões
          </button>
        </div>
      </div>
    </section>
  );
}
