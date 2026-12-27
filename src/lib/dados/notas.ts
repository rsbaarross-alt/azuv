import {
  consultarEmissao,
  enviarEmailDaNota,
  pedirCancelamento,
  pedirEmissao,
} from "../../servidor/acoes";
import { hoje } from "../regras/datas";
import { gravar, ler } from "./armazenamento";
import type { Cliente, NotaEmitida, NotaRecebida } from "./tipos";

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

async function exigirAutorizada(id: string): Promise<NotaEmitida> {
  const nota = await obterNotaEmitida(id);
  if (nota?.situacao !== "autorizada") {
    throw new Error("A nota não está autorizada");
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

export async function emitirNota(pedido: {
  cliente: Cliente;
  descricao: string;
  valorCentavos: number;
}): Promise<NotaEmitida> {
  const { id: clienteId, ...cliente } = pedido.cliente;
  const descricao = pedido.descricao.trim();
  const { valorCentavos } = pedido;
  const { protocolo } = await pedirEmissao({
    documentoCliente: cliente.documento,
    descricao,
    valorCentavos,
  });
  const nota: NotaEmitida = {
    id: crypto.randomUUID(),
    numero: null,
    protocolo,
    data: hoje(),
    clienteId,
    cliente,
    descricao,
    valorCentavos,
    situacao: "aguardando",
  };
  gravar("notas-emitidas", [...lerEmitidas(), nota]);
  return nota;
}

/** Pergunta ao servidor pelas notas que aguardam autorização.
    Devolve true se alguma mudou. */
export async function acompanharNotas(): Promise<boolean> {
  const respostas = await Promise.all(
    lerEmitidas()
      .filter((nota) => nota.situacao === "aguardando")
      .map(async ({ id, protocolo }) => ({
        id,
        situacao: await consultarEmissao(protocolo),
      })),
  );
  const autorizadas = new Set(
    respostas.filter((r) => r.situacao === "autorizada").map((r) => r.id),
  );
  if (autorizadas.size === 0) return false;

  // Lê de novo: as notas podem ter mudado enquanto o servidor respondia.
  const notas = lerEmitidas();
  let ultimo = Math.max(0, ...notas.map((nota) => nota.numero ?? 0));
  gravar(
    "notas-emitidas",
    notas.map((nota) =>
      nota.situacao === "aguardando" && autorizadas.has(nota.id)
        ? { ...nota, situacao: "autorizada", numero: ++ultimo }
        : nota,
    ),
  );
  return true;
}

export async function cancelarNota(id: string): Promise<NotaEmitida> {
  const { protocolo } = await exigirAutorizada(id);
  await pedirCancelamento(protocolo);
  return alterar(id, { situacao: "cancelada" });
}

export async function enviarNotaPorEmail(
  id: string,
  para: string,
): Promise<NotaEmitida> {
  const { numero } = await exigirAutorizada(id);
  await enviarEmailDaNota({ para, numeroDaNota: numero ?? 0 });
  return alterar(id, { envio: { para, data: hoje() } });
}
