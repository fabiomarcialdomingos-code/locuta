import { hojeISO as real } from "../src/lib/dia";
export * from "../src/lib/dia";

let simulado: string | null = null;
export const simularDia = (d: string) => (simulado = d);
export const hojeISO = (agora?: Date) => simulado ?? real(agora);
