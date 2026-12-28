import agendaJson from "@/content/agenda-2027.json";
import { doDia, type Agenda, type Conteudo, type Tipo } from "./agenda";

const reserva = agendaJson as unknown as Agenda;

/**
 * Lê do banco o conteúdo programado. Se o banco falhar ou não tiver a data, usa
 * a cópia que vai junto do site: a página nunca fica sem conteúdo.
 */
export async function buscarAgenda<K extends Tipo>(
  pedidos: { tipo: K; dia: string }[],
): Promise<{ [T in K]: Conteudo[T] | null }> {
  const doBanco = new Map<string, unknown>();
  try {
    const { sql } = await import("@/lib/db.server");
    const linhas = await sql`
      SELECT a.tipo, a.conteudo
      FROM site_agenda a
      JOIN unnest(${pedidos.map((p) => p.tipo)}::text[], ${pedidos.map((p) => p.dia)}::date[])
        AS p(tipo, dia) ON a.tipo = p.tipo AND a.dia = p.dia
    `;
    for (const l of linhas as { tipo: string; conteudo: unknown }[])
      doBanco.set(l.tipo, l.conteudo);
  } catch (e) {
    console.error("Agenda: banco indisponível, usando a cópia do site.", e);
  }
  return Object.fromEntries(
    pedidos.map(({ tipo, dia }) => [
      tipo,
      doBanco.get(tipo) ?? doDia<unknown>(reserva[tipo] as Record<string, unknown>, dia),
    ]),
  ) as { [T in K]: Conteudo[T] | null };
}
