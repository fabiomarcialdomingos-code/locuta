import type { ReactNode } from "react";
import { Header } from "@/components/giria/Header";
import { Footer } from "@/components/giria/Footer";

/** Moldura comum das páginas: barra, conteúdo e rodapé. */
export function Pagina({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-bg">
      <Header />
      <main className="mx-auto w-full max-w-[1200px] flex-1 space-y-6 px-4 py-4 md:px-6 md:py-6">
        {children}
      </main>
      <Footer />
    </div>
  );
}

/** Palco dividido: mapa no violeta, jogo no amarelo. No celular, um embaixo do outro. */
export function Palco({ mapa, children }: { mapa: ReactNode; children: ReactNode }) {
  return (
    <section className="grid overflow-hidden rounded-3xl bg-noite shadow-card lg:min-h-[600px] lg:grid-cols-2">
      <div className="flex flex-col items-center justify-center gap-3 p-4 text-white md:p-8">
        {mapa}
      </div>
      <div className="flex flex-col justify-center bg-yellow p-5 text-onyx md:p-10">{children}</div>
    </section>
  );
}

export function BotaoOpcao({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="min-h-12 rounded-xl border-2 border-onyx bg-yellow px-4 py-2.5 text-left font-bold text-onyx transition hover:bg-onyx hover:text-yellow active:scale-[0.98]"
    >
      {children}
    </button>
  );
}
