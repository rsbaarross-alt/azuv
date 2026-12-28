import type { Servico } from "./tipos";

/* Tabelas oficiais da NFS-e nacional (gov.br/nfse, Documentação Atual):
   - municipios.json: Anexo A v1.00, de 10/12/2025 (códigos do IBGE);
   - servicos.json: Anexo B v1.01, de 22/01/2026 (tributação nacional).
   Só são baixadas nas telas que precisam delas. */

export type Municipio = { codigo: string; nome: string };

const montar = (linhas: string[][]) =>
  linhas.map(([codigo, nome]) => ({ codigo, nome }));

export async function listarMunicipios(): Promise<Municipio[]> {
  return montar((await import("../tabelas/municipios.json")).default);
}

export async function listarServicos(): Promise<Servico[]> {
  return montar((await import("../tabelas/servicos.json")).default);
}
