import "server-only";
import type { Recusa } from "../lib/dados/tipos";

/* Emissor de notas. Hoje é uma SIMULAÇÃO: nada sai deste servidor.
   Na etapa da API de notas, crie outro objeto com este mesmo formato e leia
   a chave de uma variável de ambiente, só aqui no servidor. */

export type PedidoDeNota = {
  /** Código do IBGE da cidade da empresa. */
  codigoMunicipio: string;
  /** Código de tributação nacional, com 6 números. */
  codigoServico: string;
  documentoCliente: string;
  descricao: string;
  valorCentavos: number;
  /** Só o emissor simulado usa. O de verdade deve ignorar. */
  simularRecusa: boolean;
};

export type RespostaDoEmissor =
  | { situacao: "aguardando" }
  | { situacao: "autorizada" }
  | { situacao: "recusada"; recusa: Recusa };

export interface Emissor {
  /** Pede a emissão. A resposta definitiva vem depois, em consultar. */
  emitir(pedido: PedidoDeNota): Promise<{ protocolo: string }>;
  consultar(protocolo: string): Promise<RespostaDoEmissor>;
  cancelar(protocolo: string): Promise<void>;
}

/* Uma recusa que existe na tabela oficial de regras (Anexo I, v1.02), escrita
   em linguagem simples. */
const RECUSA_DE_EXEMPLO: Recusa = {
  codigo: "E0160",
  motivo:
    "A situação da empresa no Simples Nacional não está de acordo com o cadastro do governo.",
};

const ESPERA_SIMULADA_MS = 4000;

const emissorSimulado: Emissor = {
  async emitir({ simularRecusa }) {
    // O protocolo guarda a hora e o resultado, então nada é salvo aqui. A
    // parte final deixa cada protocolo único.
    const tipo = simularRecusa ? "recusar" : "autorizar";
    return {
      protocolo: `simulado-${tipo}-${Date.now()}-${crypto.randomUUID()}`,
    };
  },
  async consultar(protocolo) {
    // Antes, o protocolo era só "simulado-hora".
    const [, tipo, hora = tipo] = protocolo.split("-");
    if (Date.now() - Number(hora) < ESPERA_SIMULADA_MS) {
      return { situacao: "aguardando" };
    }
    return tipo === "recusar"
      ? { situacao: "recusada", recusa: RECUSA_DE_EXEMPLO }
      : { situacao: "autorizada" };
  },
  async cancelar() {},
};

export const emissor: Emissor = emissorSimulado;
