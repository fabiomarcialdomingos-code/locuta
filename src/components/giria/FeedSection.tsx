import { Send } from "lucide-react";

const jokes = [
  { n: 1, text: "Fui começar dieta hoje... mas achei melhor começar amanhã pra não ir com pressa." },
  { n: 2, text: "O cara era tão preguiçoso que bocejava antes de dormir." },
  { n: 3, text: "Abri a geladeira só pra ver se a luz tava funcionando... missão cumprida." },
];

const votes = [
  { label: "Mano", pct: 42, checked: true },
  { label: "Mermão", pct: 28 },
  { label: "Meu rei", pct: 18 },
  { label: "Tchê", pct: 12 },
];

const ranking = [
  { pos: 1, label: "Mano", pct: "42%", bg: "bg-yellow" },
  { pos: 2, label: "Mermão", pct: "28%", bg: "bg-ink-400" },
  { pos: 3, label: "Meu rei", pct: "18%", bg: "bg-orange" },
];

export function FeedSection() {
  return (
    <section className="card-surface soft-shadow rounded-[20px] p-5 md:p-6 space-y-5">
      {/* Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.9fr)_minmax(0,1fr)] gap-5">
        {/* Piadas */}
        <div>
          <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 mb-4">
            <span className="text-2xl row-span-2 sm:row-span-1">🔥</span>
            <h2 className="text-lg md:text-xl font-extrabold text-ink-900 truncate">Piadas do dia</h2>
            <button className="row-span-2 sm:row-span-1 rounded-full border border-border px-3 py-1.5 text-xs font-semibold text-ink-700 hover:bg-surface-alt shrink-0">
              Ver todas
            </button>
            <span className="text-xs md:text-sm text-ink-500 col-start-2 sm:col-start-2">
              21 de julho de 2026
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {jokes.map((j) => (
              <div
                key={j.n}
                className="card-surface p-4 flex flex-col gap-3 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_8px_24px_rgba(0,0,0,0.08)] hover:border-purple/40 group"
              >
                <div className="flex items-start justify-between">
                  <div className="grid h-7 w-7 place-items-center rounded-full bg-ink-900 text-white text-xs font-bold transition-colors duration-300 group-hover:bg-purple">
                    {j.n}
                  </div>
                  <span className="text-xl transition-transform duration-300 group-hover:scale-110">😂</span>
                </div>
                <p className="text-[13px] leading-relaxed text-ink-700 min-h-[70px] transition-colors duration-300 group-hover:text-ink-900">
                  {j.text}
                </p>
                <button className="mt-auto w-full rounded-[10px] bg-yellow px-3 py-2.5 text-[13px] font-bold text-ink-900 hover:brightness-95 transition">
                  Traduzir piada
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Votação */}
        <div className="card-surface p-4 md:p-5">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xl">🗳️</span>
            <h3 className="text-base md:text-lg font-extrabold text-ink-900">Votação do dia</h3>
          </div>
          <p className="text-[13px] text-ink-500 mb-4">Como você chama "amigo"?</p>
          <div className="space-y-3">
            {votes.map((v) => (
              <div key={v.label} className="flex items-center gap-3">
                <span
                  className={
                    "grid h-4 w-4 shrink-0 place-items-center rounded-full border-2 " +
                    (v.checked ? "border-green" : "border-ink-400")
                  }
                >
                  {v.checked && <span className="h-2 w-2 rounded-full bg-green" />}
                </span>
                <span className="w-16 text-[13px] font-semibold text-ink-700">{v.label}</span>
                <div className="flex-1 h-1.5 rounded-full bg-surface-alt overflow-hidden">
                  <div
                    className="h-full rounded-full bg-green"
                    style={{ width: `${v.pct}%` }}
                  />
                </div>
                <span className="w-9 text-right text-[12px] font-semibold text-ink-500">
                  {v.pct}%
                </span>
              </div>
            ))}
          </div>
          <div className="mt-4 pt-3 border-t border-border text-[11px] text-ink-400 text-right">
            Total de votos: 12.458
          </div>
        </div>
      </div>

      {/* Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Interaja */}
        <div className="card-surface p-4 md:p-5">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-lg">💬</span>
            <h3 className="font-extrabold text-ink-900">Interaja!</h3>
          </div>
          <p className="text-[13px] text-ink-500 mb-3">
            Como você fala "pessoa chata" na sua região?
          </p>
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Digite sua resposta..."
              className="flex-1 h-11 rounded-[10px] border border-border bg-white px-3 text-sm text-ink-700 placeholder:text-ink-400 outline-none focus:border-purple focus:ring-2 focus:ring-purple/20"
            />
            <button className="shrink-0 rounded-[10px] bg-purple px-4 text-sm font-semibold text-white hover:brightness-95 inline-flex items-center gap-2 whitespace-nowrap h-11">
              <span className="hidden sm:inline">Enviar resposta</span>
              <Send className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Ranking */}
        <div className="card-surface p-4 md:p-5">
          <div className="flex items-center gap-2 mb-4">
            <span className="text-lg">🏆</span>
            <h3 className="font-extrabold text-ink-900">Ranking do dia</h3>
            <a href="#" className="ml-auto text-xs font-semibold text-purple hover:underline">
              Ver ranking completo
            </a>
          </div>
          <div className="grid grid-cols-3 gap-3">
            {ranking.map((r) => (
              <div key={r.pos} className="flex flex-col items-center gap-2">
                <div
                  className={
                    "grid h-10 w-10 place-items-center rounded-full text-sm font-bold text-white " +
                    r.bg
                  }
                >
                  {r.pos}
                </div>
                <div className="text-[13px] font-bold text-ink-900">{r.label}</div>
                <div className="text-[11px] text-ink-500">{r.pct}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
