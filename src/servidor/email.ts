import "server-only";

/* Envio de e-mail. Hoje é uma SIMULAÇÃO: nenhum e-mail é enviado.
   A chave do serviço real deve vir de uma variável de ambiente. */

export type EmailDeNota = { para: string; numeroDaNota: number };

export interface Carteiro {
  enviarNota(email: EmailDeNota): Promise<void>;
}

const carteiroSimulado: Carteiro = {
  async enviarNota() {},
};

export const carteiro: Carteiro = carteiroSimulado;
