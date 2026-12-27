import type { VendaSemNota } from "../dados/tipos";
import { dataValida, hoje } from "./datas";
import { erroNaDescricao } from "./nota";

export type DadosVenda = Omit<VendaSemNota, "id">;
export type ErrosVenda = Partial<Record<keyof DadosVenda, string>>;

export function validarVenda(venda: DadosVenda): ErrosVenda {
  const erros: ErrosVenda = {};
  if (!dataValida(venda.data)) erros.data = "Informe a data da venda.";
  else if (venda.data > hoje()) erros.data = "A data não pode ser no futuro.";
  if (erroNaDescricao(venda.descricao)) {
    erros.descricao = "Diga o que foi vendido.";
  }
  if (!Number.isSafeInteger(venda.valorCentavos) || venda.valorCentavos <= 0) {
    erros.valorCentavos =
      "Informe um valor maior que zero. Exemplo: 1.234,56";
  }
  return erros;
}
