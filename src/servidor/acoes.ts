"use server";

import { cnpjValido, cpfValido } from "@/lib/regras/documentos";
import { emailValido } from "@/lib/regras/empresa";
import { DESCRICAO_MAXIMA, erroNoServico } from "@/lib/regras/nota";
import municipios from "@/lib/tabelas/municipios.json";
import servicos from "@/lib/tabelas/servicos.json";
import { carteiro, type EmailDeNota } from "./email";
import { emissor, type PedidoDeNota } from "./emissor";

/* Funções que o navegador pode chamar, mas que rodam só no servidor.
   Qualquer pessoa pode chamá-las, então tudo o que chega é conferido.
   Quando houver login, confira também aqui quem está pedindo. */

function exigir(condicao: boolean): asserts condicao {
  if (!condicao) throw new Error("Pedido inválido");
}

const codigosDeMunicipio = new Set(municipios.map(([codigo]) => codigo));
const nomesDeServico = new Map(
  servicos.map(([codigo, nome]) => [codigo, nome]),
);

const textoCurto = (valor: unknown) =>
  typeof valor === "string" && valor.length > 0 && valor.length <= 200;

export async function pedirEmissao(pedido: PedidoDeNota) {
  const { codigoMunicipio, codigoServico } = pedido;
  exigir(codigosDeMunicipio.has(codigoMunicipio));
  const nome = nomesDeServico.get(codigoServico);
  exigir(nome !== undefined);
  exigir(!erroNoServico({ codigo: codigoServico, nome }));
  const { documentoCliente, descricao, valorCentavos } = pedido;
  exigir(textoCurto(documentoCliente));
  exigir(cpfValido(documentoCliente) || cnpjValido(documentoCliente));
  exigir(typeof descricao === "string" && descricao.trim().length > 0);
  exigir(descricao.length <= DESCRICAO_MAXIMA);
  exigir(Number.isSafeInteger(valorCentavos) && valorCentavos > 0);
  return emissor.emitir({
    codigoMunicipio,
    codigoServico,
    documentoCliente,
    descricao,
    valorCentavos,
    simularRecusa: pedido.simularRecusa === true,
  });
}

export async function consultarEmissao(protocolo: string) {
  exigir(textoCurto(protocolo));
  return emissor.consultar(protocolo);
}

export async function pedirCancelamento(protocolo: string) {
  exigir(textoCurto(protocolo));
  await emissor.cancelar(protocolo);
}

export async function enviarEmailDaNota(email: EmailDeNota) {
  exigir(textoCurto(email.para) && emailValido(email.para));
  exigir(Number.isSafeInteger(email.numeroDaNota) && email.numeroDaNota > 0);
  await carteiro.enviarNota({
    para: email.para,
    numeroDaNota: email.numeroDaNota,
  });
}
