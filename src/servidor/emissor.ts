import "server-only";

/* Emissor de notas. Hoje é uma SIMULAÇÃO: nada sai deste servidor.
   Na etapa da API de notas, crie outro objeto com este mesmo formato e leia
   a chave de uma variável de ambiente, só aqui no servidor. */

export type PedidoDeNota = {
  documentoCliente: string;
  descricao: string;
  valorCentavos: number;
};

export interface Emissor {
  /** Pede a emissão. A resposta definitiva vem depois, em consultar. */
  emitir(pedido: PedidoDeNota): Promise<{ protocolo: string }>;
  consultar(protocolo: string): Promise<"aguardando" | "autorizada">;
  cancelar(protocolo: string): Promise<void>;
}

const ESPERA_SIMULADA_MS = 4000;

const emissorSimulado: Emissor = {
  async emitir() {
    // O protocolo guarda a hora do pedido, então nada precisa ser salvo aqui.
    return { protocolo: `simulado-${Date.now()}` };
  },
  async consultar(protocolo) {
    const pedidoEm = Number(protocolo.replace("simulado-", ""));
    return Date.now() - pedidoEm < ESPERA_SIMULADA_MS
      ? "aguardando"
      : "autorizada";
  },
  async cancelar() {},
};

export const emissor: Emissor = emissorSimulado;
