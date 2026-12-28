import { useEffect, useRef } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { Menu } from "lucide-react";

const PRINCIPAIS = [
  { to: "/hoje", label: "Pergunta do dia" },
  { to: "/teste", label: "Meu sotaque" },
  { to: "/desafio", label: "Desafio" },
] as const;

const OUTRAS = [
  { to: "/tradutor", label: "Tradutor" },
  { to: "/dicionario", label: "Dicionário" },
  { to: "/mapa", label: "Mapa das gírias" },
  { to: "/comparar", label: "Comparar sotaques" },
  { to: "/sugestoes", label: "Sugerir uma gíria" },
] as const;

export function Header() {
  const menu = useRef<HTMLDetailsElement>(null);
  const caminho = useRouterState({ select: (s) => s.location.pathname });
  useEffect(() => {
    if (menu.current) menu.current.open = false;
  }, [caminho]);

  const item =
    "flex min-h-11 items-center rounded-lg px-3 font-semibold text-white hover:bg-white/10 data-[status=active]:bg-yellow data-[status=active]:text-onyx";

  return (
    <header className="sticky top-0 z-40 bg-onyx text-white">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between px-4 md:px-6">
        <Link to="/" className="font-display text-2xl font-extrabold text-yellow">
          locuta
        </Link>
        <div className="flex items-center gap-1">
          <nav className="hidden items-center gap-1 md:flex" aria-label="Principal">
            {PRINCIPAIS.map((t) => (
              <Link key={t.to} to={t.to} className={item}>
                {t.label}
              </Link>
            ))}
          </nav>
          <details ref={menu} className="relative">
            <summary
              className={`${item} cursor-pointer list-none gap-2 [&::-webkit-details-marker]:hidden`}
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
              <span className="md:hidden">Menu</span>
              <span className="hidden md:inline">Mais</span>
            </summary>
            <nav
              className="absolute right-0 mt-2 w-60 rounded-2xl border border-white/15 bg-onyx p-2 shadow-card"
              aria-label="Mais páginas"
            >
              <div className="md:hidden">
                {PRINCIPAIS.map((t) => (
                  <Link key={t.to} to={t.to} className={item}>
                    {t.label}
                  </Link>
                ))}
              </div>
              {OUTRAS.map((t) => (
                <Link key={t.to} to={t.to} className={item}>
                  {t.label}
                </Link>
              ))}
            </nav>
          </details>
        </div>
      </div>
    </header>
  );
}
