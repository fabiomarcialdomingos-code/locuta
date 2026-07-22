import { Home, Languages, BookOpen, Lightbulb, ChevronDown } from "lucide-react";

const tabs = [
  { id: "feed", label: "Feed", icon: Home, emoji: "🏠" },
  { id: "tradutor", label: "Tradutor", icon: Languages, emoji: "🔤" },
  { id: "dicionario", label: "Dicionário", icon: BookOpen, emoji: "📖" },
  { id: "sugestoes", label: "Sugestões", icon: Lightbulb, emoji: "💡" },
];

export function Header({ active = "feed" }: { active?: string }) {
  return (
    <header className="bg-ink-900 rounded-[20px] px-5 py-3 md:px-6 md:py-4 text-white">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 lg:flex lg:justify-between">
        {/* Logo */}
        <div className="flex min-w-0 items-center gap-3">
          <div className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-yellow text-2xl">
            😎
          </div>
          <div className="min-w-0">
            <div className="truncate text-xl md:text-2xl font-extrabold leading-tight">
              <span className="text-yellow">Gíria</span>
              <span className="text-white">Fácil</span>
            </div>
            <div className="hidden sm:block text-[11px] text-ink-400">
              A forma que você fala, do seu jeito!
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="hidden lg:flex items-center gap-1">
          {tabs.map((t) => {
            const isActive = t.id === active;
            return (
              <button
                key={t.id}
                className={
                  "flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition " +
                  (isActive
                    ? "bg-yellow text-ink-900 shadow-[inset_0_-3px_0_rgba(0,0,0,0.15)]"
                    : "text-white hover:bg-white/5")
                }
              >
                <span className="text-base leading-none">{t.emoji}</span>
                {t.label}
              </button>
            );
          })}
        </nav>

        {/* Right */}
        <div className="flex items-center gap-3 md:gap-4">
          <div className="hidden md:flex items-center gap-2 pr-3 border-r border-white/10">
            <span className="text-lg">🔥</span>
            <div className="leading-tight">
              <div className="text-sm font-bold">12</div>
              <div className="text-[10px] text-ink-400">Sequência</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white text-xl">
              😎
            </div>
            <div className="hidden sm:block leading-tight">
              <div className="text-[13px] font-bold">Gíria Lover</div>
              <div className="text-[11px] text-ink-400">Nível 5</div>
            </div>
            <ChevronDown className="h-4 w-4 text-ink-400" />
          </div>
        </div>
      </div>

      {/* Mobile nav */}
      <nav className="lg:hidden mt-3 grid grid-cols-4 gap-1">
        {tabs.map((t) => {
          const isActive = t.id === active;
          return (
            <button
              key={t.id}
              className={
                "flex flex-col items-center gap-0.5 px-1 py-2 rounded-lg text-[11px] font-semibold transition " +
                (isActive ? "bg-yellow text-ink-900" : "text-white hover:bg-white/5")
              }
            >
              <span className="text-sm">{t.emoji}</span>
              <span className="truncate max-w-full">{t.label}</span>
            </button>
          );
        })}
      </nav>
    </header>
  );
}
