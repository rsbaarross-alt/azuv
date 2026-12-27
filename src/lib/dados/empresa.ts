import { limparDocumento } from "../regras/documentos";
import { gravar, ler } from "./armazenamento";
import type { Empresa, ValoresDoAno } from "./tipos";

export type Configuracao = { empresa: Empresa; valores: ValoresDoAno[] };

export async function obterConfiguracao(): Promise<Configuracao> {
  const empresa = ler<Empresa>("empresa");
  const valores = ler<ValoresDoAno[]>("valores");
  if (!empresa || !valores) throw new Error("Dados da empresa não encontrados");
  return { empresa, valores };
}

export async function salvarConfiguracao({
  empresa,
  valores,
}: Configuracao): Promise<Configuracao> {
  const nova: Configuracao = {
    empresa: { ...empresa, cnpj: limparDocumento(empresa.cnpj) },
    valores: [...valores].sort((a, b) => a.ano - b.ano),
  };
  gravar("empresa", nova.empresa);
  gravar("valores", nova.valores);
  return nova;
}
