import { useEffect, useState } from "react";
import { Sun, Moon } from "lucide-react";
import { Link } from "@tanstack/react-router";

const links = [
  { to: "/sobre", label: "Sobre" },
  { to: "/termos", label: "Termos de Uso" },
  { to: "/privacidade", label: "Privacidade" },
  { to: "/contato", label: "Contato" },
] as const;

export function Footer() {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("giria_theme");
    if (saved === "dark") setDark(true);
  }, []);
  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    localStorage.setItem("giria_theme", dark ? "dark" : "light");
  }, [dark]);

  return (
    <footer className="bg-ink-900 rounded-2xl px-5 py-4 md:px-6 text-white">
      <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
        <div className="flex items-center gap-2 text-[12px] text-ink-400">
          <div
            className="grid h-6 w-6 place-items-center rounded-full bg-yellow text-sm"
            aria-hidden="true"
          >
            😎
          </div>
          <span className="font-bold text-white">
            <span className="text-yellow">Gíria</span>Fácil
          </span>
          <span>© 2026 — Feito com 💜 para todos os brasileiros</span>
        </div>
        <div className="flex flex-wrap items-center gap-4 text-[12px] text-ink-400">
          {links.map((l) => (
            <Link key={l.to} to={l.to} className="hover:text-white">
              {l.label}
            </Link>
          ))}
          <span className="text-base" aria-hidden="true">
            🇧🇷
          </span>
          <button
            type="button"
            onClick={() => setDark((d) => !d)}
            aria-label={dark ? "Ativar tema claro" : "Ativar tema escuro"}
            className="grid h-7 w-7 place-items-center rounded-full bg-white/10 hover:bg-white/20"
          >
            {dark ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
          </button>
        </div>
      </div>
    </footer>
  );
}
