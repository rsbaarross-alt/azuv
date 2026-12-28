import {
  consultarEmissao,
  enviarEmailDaNota,
  pedirCancelamento,
  pedirEmissao,
} from "../../servidor/acoes";
import { hoje } from "../regras/datas";
import { gravar, ler } from "./armazenamento";
import { obterConfiguracao } from "./empresa";
import type { Cliente, NotaEmitida, NotaRecebida, Servico } from "./tipos";

const lerEmitidas = () => ler<NotaEmitida[]>("notas-emitidas") ?? [];
const lerRecebidas = () => ler<NotaRecebida[]>("notas-recebidas") ?? [];

/** Mais novas primeiro. Notas ainda sem número ficam no topo do dia. */
function ordenar<T extends { data: string; numero: number | null }>(
  notas: T[],
): T[] {
  return notas.sort(
    (a, b) =>
      b.data.localeCompare(a.data) ||
      (b.numero ?? Infinity) - (a.numero ?? Infinity) ||
      0,
  );
}

function alterar(id: string, mudanca: Partial<NotaEmitida>): NotaEmitida {
  const notas = lerEmitidas();
  const posicao = notas.findIndex((nota) => nota.id === id);
  if (posicao < 0) throw new Error("Nota não encontrada");
  notas[posicao] = { ...notas[posicao], ...mudanca };
  gravar("notas-emitidas", notas);
  return notas[posicao];
}

async function exigirSituacao(
  id: string,
  situacao: "autorizada" | "recusada",
): Promise<NotaEmitida> {
  const nota = await obterNotaEmitida(id);
  if (nota?.situacao !== situacao) {
    throw new Error(`A nota não está ${situacao}`);
  }
  return nota;
}

export async function listarNotasEmitidas(): Promise<NotaEmitida[]> {
  return ordenar(lerEmitidas());
}

export async function listarNotasRecebidas(): Promise<NotaRecebida[]> {
  return ordenar(lerRecebidas());
}

export async function obterNotaEmitida(
  id: string,
): Promise<NotaEmitida | null> {
  return lerEmitidas().find((nota) => nota.id === id) ?? null;
}

export async function obterNotaRecebida(
  id: string,
): Promise<NotaRecebida | null> {
  return lerRecebidas().find((nota) => nota.id === id) ?? null;
}

export type PedidoDeEmissao = {
  cliente: Cliente;
  servico: Servico;
  descricao: string;
  valorCentavos: number;
  /** Nota recusada que este pedido corrige. Ela é trocada pela nova. */
  corrigirId?: string;
  /** Só na demonstração: pede para o emissor simulado recusar. */
  simularRecusa?: boolean;
};

export async function emitirNota(
  pedido: PedidoDeEmissao,
): Promise<NotaEmitida> {
  const { id: clienteId, ...cliente } = pedido.cliente;
  const descricao = pedido.descricao.trim();
  const { servico, valorCentavos, corrigirId } = pedido;
  if (corrigirId) await exigirSituacao(corrigirId, "recusada");
  const { empresa } = await obterConfiguracao();
  const { protocolo } = await pedirEmissao({
    codigoMunicipio: empresa.codigoMunicipio,
    codigoServico: servico.codigo,
    documentoCliente: cliente.documento,
    descricao,
    valorCentavos,
    simularRecusa: pedido.simularRecusa ?? false,
  });
  const nota: NotaEmitida = {
    id: corrigirId ?? crypto.randomUUID(),
    numero: null,
    protocolo,
    data: hoje(),
    clienteId,
    cliente,
    servico,
    descricao,
    valorCentavos,
    situacao: "aguardando",
  };
  gravar("notas-emitidas", [
    ...lerEmitidas().filter(({ id }) => id !== nota.id),
    nota,
  ]);
  return nota;
}

/** Pergunta ao servidor pelas notas que aguardam autorização.
    Devolve true se alguma mudou. */
export async function acompanharNotas(): Promise<boolean> {
  const respostas = await Promise.all(
    lerEmitidas()
      .filter((nota) => nota.situacao === "aguardando")
      .map(async ({ protocolo }) => ({
        protocolo,
        resposta: await consultarEmissao(protocolo),
      })),
  );
  // Pelo protocolo, e não pela nota: ela pode ter sido corrigida e reenviada.
  const prontas = new Map(
    respostas
      .filter(({ resposta }) => resposta.situacao !== "aguardando")
      .map(({ protocolo, resposta }) => [protocolo, resposta]),
  );
  if (prontas.size === 0) return false;

  // Lê de novo: as notas podem ter mudado enquanto o servidor respondia.
  const notas = lerEmitidas();
  let ultimo = Math.max(0, ...notas.map((nota) => nota.numero ?? 0));
  gravar(
    "notas-emitidas",
    notas.map((nota): NotaEmitida => {
      const resposta =
        nota.situacao === "aguardando" && prontas.get(nota.protocolo);
      if (!resposta) return nota;
      if (resposta.situacao === "recusada") {
        return { ...nota, situacao: "recusada", recusa: resposta.recusa };
      }
      return { ...nota, situacao: "autorizada", numero: ++ultimo };
    }),
  );
  return true;
}

export async function cancelarNota(id: string): Promise<NotaEmitida> {
  const { protocolo } = await exigirSituacao(id, "autorizada");
  await pedirCancelamento(protocolo);
  return alterar(id, { situacao: "cancelada" });
}

/** Uma nota recusada nunca existiu para o governo, então pode ser apagada. */
export async function excluirNotaRecusada(id: string): Promise<void> {
  await exigirSituacao(id, "recusada");
  gravar(
    "notas-emitidas",
    lerEmitidas().filter((nota) => nota.id !== id),
  );
}

export async function enviarNotaPorEmail(
  id: string,
  para: string,
): Promise<NotaEmitida> {
  const { numero } = await exigirSituacao(id, "autorizada");
  await enviarEmailDaNota({ para, numeroDaNota: numero ?? 0 });
  return alterar(id, { envio: { para, data: hoje() } });
}
