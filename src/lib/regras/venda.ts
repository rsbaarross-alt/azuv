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

/* Desde 1º/1/2027, o MEI precisa de documento fiscal também nas vendas para
   pessoa física. Servem a nota comum, uma nota única por mês ou a própria
   declaração anual (DASN-Simei). Até 2026, essas vendas eram dispensadas.
   Fontes: Resolução CGSN 140/2018, art. 106 (redação da Resolução 190/2026) e
   art. 106-C (Resoluções 195/2026 e 196/2026). */
const INICIO_DO_DOCUMENTO_PARA_PESSOA_FISICA = "2027-01-01";

export function regraDaVendaSemNota(data: string): string {
  return data < INICIO_DO_DOCUMENTO_PARA_PESSOA_FISICA
    ? "Até 31/12/2026, a nota é dispensada na venda para pessoa física. Se o cliente tem CNPJ, em geral ela é obrigatória."
    : "Desde 1º/1/2027, a venda para pessoa física também precisa de documento fiscal. A declaração anual (DASN-Simei) pode servir como esse documento. Se o cliente tem CNPJ, emita a nota.";
}
