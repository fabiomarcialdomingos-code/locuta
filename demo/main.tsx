import { useState } from "react";
import { createRoot } from "react-dom/client";
import { QueryClient } from "@tanstack/react-query";
import { RouterProvider, createMemoryHistory, createRouter } from "@tanstack/react-router";
import { routeTree } from "../src/routeTree.gen";
import css from "../src/styles.css?inline";
import { hojeISO, simularDia, somarDias } from "./dia";

document.head.append(Object.assign(document.createElement("style"), { textContent: css }));

// A moldura <html> só existe no servidor.
(routeTree.options as { shellComponent?: unknown }).shellComponent = undefined;
const router = createRouter({
  routeTree,
  history: createMemoryHistory(),
  context: { queryClient: new QueryClient() },
  scrollRestoration: true,
});

const INICIO = "2026-12-28";
const FIM = "2027-12-31";

function Barra() {
  const [dia, setDia] = useState(() => hojeISO());
  function ir(d: string) {
    if (!d || d < INICIO || d > FIM) return;
    simularDia(d);
    setDia(d);
    void router.invalidate();
  }
  const botao = "grid h-11 w-11 place-items-center rounded-lg bg-white/15 text-xl font-bold";
  return (
    <div className="sticky bottom-0 z-50 flex items-center justify-center gap-2 bg-coral px-3 py-2 text-onyx">
      <label htmlFor="dia" className="font-bold">
        <span className="hidden sm:inline">Testar outro </span>dia:
      </label>
      <button className={botao} aria-label="Dia anterior" onClick={() => ir(somarDias(dia, -1))}>
        ‹
      </button>
      <input
        id="dia"
        type="date"
        min={INICIO}
        max={FIM}
        value={dia}
        onChange={(e) => ir(e.target.value)}
        className="h-11 rounded-lg bg-white px-2 font-semibold"
      />
      <button className={botao} aria-label="Dia seguinte" onClick={() => ir(somarDias(dia, 1))}>
        ›
      </button>
    </div>
  );
}

createRoot(document.getElementById("app")!).render(
  <>
    <RouterProvider router={router} />
    <Barra />
  </>,
);
