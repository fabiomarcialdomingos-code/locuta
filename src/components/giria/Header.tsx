import { Link } from "@tanstack/react-router";
import { Home, Languages, BookOpen, Lightbulb } from "lucide-react";

type Tab = {
  to: "/" | "/ferramentas";
  hash?: string;
  label: string;
  emoji: string;
  Icon: typeof Home;
  exact?: boolean;
};

const tabs: Tab[] = [
  { to: "/", label: "Home", emoji: "🏠", Icon: Home, exact: true },
  { to: "/ferramentas", hash: "tradutor", label: "Tradutor", emoji: "🔤", Icon: Languages },
  { to: "/ferramentas", hash: "dicionario", label: "Dicionário", emoji: "📖", Icon: BookOpen },
  { to: "/ferramentas", hash: "sugestoes", label: "Sugestões", emoji: "💡", Icon: Lightbulb },
];

export function Header() {
  return (
    <header className="bg-ink-900 rounded-[20px] px-5 py-3 md:px-6 md:py-4 text-white sticky top-2 z-40">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 lg:flex lg:justify-between">
        <Link to="/" className="flex min-w-0 items-center gap-3">
          <div
            className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-yellow text-2xl"
            aria-hidden="true"
          >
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
        </Link>

        <nav className="hidden lg:flex items-center gap-1" aria-label="Navegação principal">
          {tabs.map((t) => (
            <Link
              key={`${t.to}#${t.hash ?? ""}`}
              to={t.to}
              hash={t.hash}
              activeOptions={{ exact: t.exact ?? false, includeHash: !!t.hash }}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition text-white hover:bg-white/5 data-[status=active]:bg-yellow data-[status=active]:text-ink-900"
            >
              <span className="text-base leading-none" aria-hidden="true">
                {t.emoji}
              </span>
              {t.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2 text-[11px] text-ink-400">
          <span aria-hidden="true">🇧🇷</span>
          <span className="hidden sm:inline">Anônimo</span>
        </div>
      </div>

      <nav className="lg:hidden mt-3 grid grid-cols-4 gap-1" aria-label="Navegação mobile">
        {tabs.map((t) => (
          <Link
            key={`m-${t.to}#${t.hash ?? ""}`}
            to={t.to}
            hash={t.hash}
            activeOptions={{ exact: t.exact ?? false, includeHash: !!t.hash }}
            className="flex flex-col items-center gap-0.5 px-1 py-2 rounded-lg text-[11px] font-semibold transition text-white hover:bg-white/5 data-[status=active]:bg-yellow data-[status=active]:text-ink-900"
          >
            <span className="text-sm" aria-hidden="true">
              {t.emoji}
            </span>
            <span className="truncate max-w-full">{t.label}</span>
          </Link>
        ))}
      </nav>
    </header>
  );
}
