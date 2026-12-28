import type { Empresa } from "../dados/tipos";
import { dataValida, hoje } from "./datas";
import { cnpjValido } from "./documentos";

export function emailValido(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export type ErrosEmpresa = Partial<Record<keyof Empresa, string>>;

export function validarEmpresa(empresa: Empresa): ErrosEmpresa {
  const erros: ErrosEmpresa = {};
  if (!empresa.nome.trim()) erros.nome = "Informe o nome da empresa.";
  if (!cnpjValido(empresa.cnpj)) {
    erros.cnpj = "CNPJ inválido. Confira os 14 caracteres.";
  }
  if (!dataValida(empresa.dataAbertura)) {
    erros.dataAbertura = "Informe a data de abertura.";
  } else if (empresa.dataAbertura > hoje()) {
    erros.dataAbertura = "A data de abertura não pode ser no futuro.";
  }
  if (!emailValido(empresa.email)) {
    erros.email = "E-mail inválido. Exemplo: nome@empresa.com.br";
  }
  if (!/^\d{7}$/.test(empresa.codigoMunicipio)) {
    erros.codigoMunicipio = "Escolha a cidade na lista.";
  }
  return erros;
}
