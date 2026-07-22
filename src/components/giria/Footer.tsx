import { Sun } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-ink-900 rounded-2xl px-5 py-4 md:px-6 text-white">
      <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
        <div className="flex items-center gap-2 text-[12px] text-ink-400">
          <div className="grid h-6 w-6 place-items-center rounded-full bg-yellow text-sm">😎</div>
          <span className="font-bold text-white">
            <span className="text-yellow">Gíria</span>Fácil
          </span>
          <span>© 2026 - Feito com 💜 para todos os brasileiros</span>
        </div>
        <div className="flex flex-wrap items-center gap-4 text-[12px] text-ink-400">
          <a href="#" className="hover:text-white">Sobre</a>
          <a href="#" className="hover:text-white">Termos de Uso</a>
          <a href="#" className="hover:text-white">Privacidade</a>
          <a href="#" className="hover:text-white">Contato</a>
          <span className="text-base">🇧🇷</span>
          <button className="grid h-7 w-7 place-items-center rounded-full bg-white/10 hover:bg-white/20">
            <Sun className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </footer>
  );
}
