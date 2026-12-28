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
  const [dark, setDark] = useState<boolean | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem("giria_theme");
    setDark(saved === "dark");
  }, []);
  useEffect(() => {
    if (dark === null) return;
    document.documentElement.classList.toggle("dark", dark);
    localStorage.setItem("giria_theme", dark ? "dark" : "light");
  }, [dark]);

  return (
    <footer className="mt-6 bg-onyx text-white">
      <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-x-6 gap-y-3 px-4 py-6 text-sm md:px-6">
        <p>
          <span className="font-display font-extrabold text-yellow">locuta</span>
          <span className="ml-3 text-white/75">O jeito de falar de cada canto do Brasil</span>
        </p>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
          {links.map((l) => (
            <Link key={l.to} to={l.to} className="flex min-h-11 items-center hover:underline">
              {l.label}
            </Link>
          ))}
          <button
            type="button"
            onClick={() => setDark((d) => !d)}
            aria-label={dark ? "Ativar tema claro" : "Ativar tema escuro"}
            className="grid h-11 w-11 place-items-center rounded-full bg-white/10 hover:bg-white/20"
          >
            {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
      </div>
    </footer>
  );
}
