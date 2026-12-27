import type { DadosCliente } from "../regras/cliente";
import { limparDocumento } from "../regras/documentos";
import { gravar, ler } from "./armazenamento";
import type { Cliente, NotaEmitida } from "./tipos";

export class DocumentoRepetido extends Error {}

function lerClientes(): Cliente[] {
  return ler<Cliente[]>("clientes") ?? [];
}

export async function listarClientes(): Promise<Cliente[]> {
  return lerClientes().sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));
}

export async function obterCliente(id: string): Promise<Cliente | null> {
  return lerClientes().find((cliente) => cliente.id === id) ?? null;
}

/** Sem id, cadastra. Com id, altera. Notas já emitidas não mudam. */
export async function salvarCliente(
  dados: DadosCliente,
  id?: string,
): Promise<Cliente> {
  const clientes = lerClientes();
  const cliente: Cliente = {
    id: id ?? crypto.randomUUID(),
    nome: dados.nome.trim(),
    documento: limparDocumento(dados.documento),
    email: dados.email.trim(),
  };
  const outros = clientes.filter((c) => c.id !== cliente.id);
  if (id && outros.length === clientes.length) {
    throw new Error("Cliente não encontrado");
  }
  if (outros.some((c) => c.documento === cliente.documento)) {
    throw new DocumentoRepetido();
  }
  gravar("clientes", [...outros, cliente]);
  return cliente;
}

/** As notas do cliente continuam salvas, com a cópia dos dados dele. */
export async function excluirCliente(id: string): Promise<void> {
  const notas = ler<NotaEmitida[]>("notas-emitidas") ?? [];
  gravar(
    "notas-emitidas",
    notas.map((n) => (n.clienteId === id ? { ...n, clienteId: null } : n)),
  );
  gravar(
    "clientes",
    lerClientes().filter((cliente) => cliente.id !== id),
  );
}
