import type { Cliente } from "../dados/tipos";
import { cnpjValido, cpfValido, limparDocumento } from "./documentos";
import { emailValido } from "./empresa";

export type DadosCliente = Omit<Cliente, "id">;
export type ErrosCliente = Partial<Record<keyof DadosCliente, string>>;

export function validarCliente(cliente: DadosCliente): ErrosCliente {
  const erros: ErrosCliente = {};
  if (!cliente.nome.trim()) erros.nome = "Informe o nome do cliente.";

  const documento = limparDocumento(cliente.documento);
  if (!documento) {
    erros.documento = "Informe o CPF ou o CNPJ.";
  } else if (documento.length === 11) {
    if (!cpfValido(documento)) {
      erros.documento = "CPF inválido. Confira os números.";
    }
  } else if (documento.length === 14) {
    if (!cnpjValido(documento)) {
      erros.documento = "CNPJ inválido. Confira as letras e os números.";
    }
  } else {
    erros.documento = "O CPF tem 11 números, e o CNPJ tem 14 caracteres.";
  }

  const email = cliente.email.trim();
  if (email && !emailValido(email)) {
    erros.email = "E-mail inválido. Exemplo: nome@empresa.com.br";
  }
  return erros;
}
