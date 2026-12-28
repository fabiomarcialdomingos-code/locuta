import { useEffect } from "react";
import { useRouter } from "@tanstack/react-router";
import { hojeISO, msAteMeiaNoite } from "@/lib/dia";

/** Troca o conteúdo sozinho à meia-noite de Brasília, mesmo com a página aberta. */
export function useVirada(dia: string) {
  const router = useRouter();
  useEffect(() => {
    const conferir = () => {
      if (hojeISO() !== dia) void router.invalidate();
    };
    // Dois segundos de folga para o relógio do servidor também ter virado.
    const t = setTimeout(conferir, msAteMeiaNoite() + 2000);
    // Aba que ficou em segundo plano pode perder o horário: confere ao voltar.
    document.addEventListener("visibilitychange", conferir);
    return () => {
      clearTimeout(t);
      document.removeEventListener("visibilitychange", conferir);
    };
  }, [dia, router]);
}
