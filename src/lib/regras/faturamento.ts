import type { NotaEmitida, VendaSemNota } from "../dados/tipos";
import { anoDe } from "./datas";

/** Soma do ano: notas autorizadas mais vendas sem nota.
    Notas canceladas, ou ainda aguardando autorização, não entram. */
export function calcularFaturamento(
  notas: Pick<NotaEmitida, "data" | "situacao" | "valorCentavos">[],
  vendas: Pick<VendaSemNota, "data" | "valorCentavos">[],
  ano: number,
): number {
  const contam = [
    ...notas.filter((nota) => nota.situacao === "autorizada"),
    ...vendas,
  ];
  return contam
    .filter((item) => anoDe(item.data) === ano)
    .reduce((soma, item) => soma + item.valorCentavos, 0);
}
