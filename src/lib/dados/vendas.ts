import type { DadosVenda } from "../regras/venda";
import { gravar, ler } from "./armazenamento";
import type { VendaSemNota } from "./tipos";

const lerVendas = () => ler<VendaSemNota[]>("vendas") ?? [];

/** Mais novas primeiro. */
export async function listarVendas(): Promise<VendaSemNota[]> {
  return lerVendas().sort((a, b) => b.data.localeCompare(a.data));
}

export async function obterVenda(id: string): Promise<VendaSemNota | null> {
  return lerVendas().find((venda) => venda.id === id) ?? null;
}

/** Sem id, registra. Com id, altera. */
export async function salvarVenda(
  { data, descricao, valorCentavos }: DadosVenda,
  id?: string,
): Promise<VendaSemNota> {
  const vendas = lerVendas();
  const venda: VendaSemNota = {
    id: id ?? crypto.randomUUID(),
    data,
    descricao: descricao.trim(),
    valorCentavos,
  };
  const outras = vendas.filter((v) => v.id !== venda.id);
  if (id && outras.length === vendas.length) {
    throw new Error("Venda não encontrada");
  }
  gravar("vendas", [...outras, venda]);
  return venda;
}

export async function excluirVenda(id: string): Promise<void> {
  gravar(
    "vendas",
    lerVendas().filter((venda) => venda.id !== id),
  );
}
