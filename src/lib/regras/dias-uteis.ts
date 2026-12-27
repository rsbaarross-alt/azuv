/* Dias com expediente bancário no Brasil.
   Não há expediente em fins de semana, feriados nacionais, segunda e terça
   de Carnaval, Sexta-feira da Paixão e Corpus Christi (Resolução CMN 4.880).
   Feriados só da cidade ou do estado não entram nesta conta. */

const FERIADOS_FIXOS = [
  "01-01",
  "04-21",
  "05-01",
  "09-07",
  "10-12",
  "11-02",
  "11-15",
  "11-20",
  "12-25",
];

export function somarDias(data: string, dias: number): string {
  const d = new Date(`${data}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + dias);
  return d.toISOString().slice(0, 10);
}

/** Domingo de Páscoa (cálculo gregoriano de Meeus). */
export function pascoa(ano: number): string {
  const a = ano % 19;
  const b = Math.floor(ano / 100);
  const d = b - Math.floor(b / 4) - Math.floor((8 * b + 13) / 25);
  const h = (19 * a + d + 15) % 30;
  const i =
    h -
    Math.floor(h / 28) *
      (1 -
        Math.floor(h / 28) *
          Math.floor(29 / (h + 1)) *
          Math.floor((21 - a) / 11));
  const j =
    (ano + Math.floor(ano / 4) + i + 2 - b + Math.floor(b / 4)) % 7;
  const l = i - j;
  const mes = 3 + Math.floor((l + 40) / 44);
  const dia = l + 28 - 31 * Math.floor(mes / 4);
  return `${ano}-${String(mes).padStart(2, "0")}-${String(dia).padStart(2, "0")}`;
}

export function temExpedienteBancario(data: string): boolean {
  const diaDaSemana = new Date(`${data}T00:00:00Z`).getUTCDay();
  if (diaDaSemana === 0 || diaDaSemana === 6) return false;
  if (FERIADOS_FIXOS.includes(data.slice(5))) return false;
  const domingo = pascoa(Number(data.slice(0, 4)));
  // Carnaval (-48 e -47), Sexta-feira da Paixão (-2), Corpus Christi (+60).
  return ![-48, -47, -2, 60].some((dias) => somarDias(domingo, dias) === data);
}

/** A própria data, ou o próximo dia com expediente bancário. */
export function proximoDiaUtil(data: string): string {
  let dia = data;
  while (!temExpedienteBancario(dia)) dia = somarDias(dia, 1);
  return dia;
}
