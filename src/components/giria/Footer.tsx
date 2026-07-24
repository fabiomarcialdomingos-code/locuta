import { useEffect, useState } from "react";
import { Sun, Moon } from "lucide-react";
import { toast } from "sonner";

const links = [
  { label: "Sobre", msg: "GíriaFácil — o Brasil todo num tradutor 😎" },
  { label: "Termos de Uso", msg: "Em breve: termos de uso publicados." },
  { label: "Privacidade", msg: "Em breve: política de privacidade publicada." },
  { label: "Contato", msg: "Contato: contato@giriafacil.app" },
];

export function Footer() {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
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
          <span>© 2026 - Feito com 💜 para todos os brasileiros</span>
        </div>
        <div className="flex flex-wrap items-center gap-4 text-[12px] text-ink-400">
          {links.map((l) => (
            <button
              key={l.label}
              type="button"
              onClick={() => toast.info(l.msg)}
              className="hover:text-white"
            >
              {l.label}
            </button>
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
            {dark ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5" />}
          </button>
        </div>
      </div>
    </footer>
  );
}
