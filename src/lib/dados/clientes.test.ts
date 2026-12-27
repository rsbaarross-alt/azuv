import { beforeEach, describe, expect, it, vi } from "vitest";
import { combina } from "../regras/busca";
import { validarCliente } from "../regras/cliente";
import { ler } from "./armazenamento";
import {
  DocumentoRepetido,
  excluirCliente,
  listarClientes,
  obterCliente,
  salvarCliente,
} from "./clientes";
import { garantirExemplos } from "./exemplos";
import type { NotaEmitida } from "./tipos";

beforeEach(() => {
  const memoria = new Map<string, string>();
  vi.stubGlobal("window", {
    localStorage: {
      getItem: (k: string) => memoria.get(k) ?? null,
      setItem: (k: string, v: string) => memoria.set(k, v),
      removeItem: (k: string) => memoria.delete(k),
    },
  });
  garantirExemplos();
});

const novo = {
  nome: " Ótica Teste ",
  documento: "12.abc.345/01de-35",
  email: "",
};

describe("clientes", () => {
  it("cadastra sem pontuação e mantém a ordem alfabética", async () => {
    const cliente = await salvarCliente(novo);
    expect(cliente).toMatchObject({
      nome: "Ótica Teste",
      documento: "12ABC34501DE35",
    });
    expect((await listarClientes()).map((c) => c.nome)).toEqual([
      "Cliente Exemplo da Silva",
      "Loja Fictícia",
      "Ótica Teste",
      "Padaria Modelo",
    ]);
  });

  it("não aceita documento repetido, mas deixa editar o próprio", async () => {
    await expect(
      salvarCliente({ ...novo, documento: "529.982.247-25" }),
    ).rejects.toBeInstanceOf(DocumentoRepetido);
    await salvarCliente({ ...novo, documento: "52998224725" }, "cliente-3");
    expect((await obterCliente("cliente-3"))?.nome).toBe("Ótica Teste");
    expect(await listarClientes()).toHaveLength(3);
  });

  it("não recria um cliente que já foi excluído", async () => {
    await excluirCliente("cliente-1");
    await expect(salvarCliente(novo, "cliente-1")).rejects.toThrow();
  });

  it("mantém as notas ao editar e ao excluir", async () => {
    const notas = () => ler<NotaEmitida[]>("notas-emitidas")!;
    const antes = notas();
    await salvarCliente({ ...novo, nome: "Outro nome" }, "cliente-1");
    expect(notas()).toEqual(antes);

    await excluirCliente("cliente-1");
    expect(await obterCliente("cliente-1")).toBeNull();
    expect(notas().map((n) => n.cliente)).toEqual(antes.map((n) => n.cliente));
    expect(notas().some((n) => n.clienteId === "cliente-1")).toBe(false);
    expect(notas().some((n) => n.clienteId === "cliente-2")).toBe(true);
  });

  it("valida os campos", () => {
    expect(validarCliente(novo)).toEqual({});
    expect(Object.keys(validarCliente({ nome: " ", documento: "", email: "x" })))
      .toEqual(["nome", "documento", "email"]);
    const erro = (documento: string) =>
      validarCliente({ ...novo, documento }).documento;
    expect(erro("529.982.247-24")).toMatch(/^CPF inválido/);
    expect(erro("12.ABC.345/01DE-36")).toMatch(/^CNPJ inválido/);
    expect(erro("123")).toMatch(/11 números/);
  });

  it("busca sem acento e por documento com ou sem pontos", () => {
    const acha = (busca: string) =>
      combina(busca, ["Ótica Teste"], "12ABC34501DE35");
    expect(["otica", "TESTE ", "12.abc.345", "501de", "", "  "].every(acha))
      .toBe(true);
    expect(["padaria", "999", "."].some(acha)).toBe(false);
  });
});
