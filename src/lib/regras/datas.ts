/* Datas são textos "AAAA-MM-DD", sem horário, para não mudarem de dia por
   causa de fuso. "Hoje" é sempre o dia no horário de Brasília. */

export function hoje(agora: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(agora);
}

export function anoDe(data: string): number {
  return Number(data.slice(0, 4));
}

export function mesDe(data: string): number {
  return Number(data.slice(5, 7));
}

export function dataValida(data: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data)) return false;
  const d = new Date(`${data}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().startsWith(data);
}

/** "2026-03" ou "2026-03-16" vira "março de 2026". */
export function formatarMes(data: string): string {
  return new Intl.DateTimeFormat("pt-BR", {
    timeZone: "UTC",
    month: "long",
    year: "numeric",
  }).format(new Date(`${data.slice(0, 7)}-01T00:00:00Z`));
}

/** "2026-03-16" vira "16/03/2026". */
export function formatarData(data: string): string {
  return data.split("-").reverse().join("/");
}
