/** O dia do site vira à meia-noite de Brasília, em qualquer lugar do mundo. */
export const FUSO = "America/Sao_Paulo";

const formato = new Intl.DateTimeFormat("en-CA", {
  timeZone: FUSO,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/** Data de hoje em Brasília, no formato AAAA-MM-DD. */
export function hojeISO(agora: Date = new Date()): string {
  return formato.format(agora);
}

export function somarDias(dia: string, n: number): string {
  return new Date(Date.parse(`${dia}T00:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10);
}

/** Segunda-feira da semana do dia informado. */
export function segundaDaSemana(dia: string): string {
  const semana = new Date(`${dia}T00:00:00Z`).getUTCDay();
  return somarDias(dia, semana === 0 ? -6 : 1 - semana);
}

export function primeiroDoMes(dia: string): string {
  return `${dia.slice(0, 7)}-01`;
}

/** Milissegundos até a próxima virada do dia em Brasília. */
export function msAteMeiaNoite(agora: Date = new Date()): number {
  const partes = new Intl.DateTimeFormat("en-GB", {
    timeZone: FUSO,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(agora);
  const v = (t: string) => Number(partes.find((p) => p.type === t)?.value ?? 0);
  return (86_400 - (v("hour") * 3600 + v("minute") * 60 + v("second"))) * 1000;
}

export function porExtenso(dia: string): string {
  return new Date(`${dia}T12:00:00Z`).toLocaleDateString("pt-BR", {
    timeZone: "UTC",
    weekday: "long",
    day: "numeric",
    month: "long",
  });
}
