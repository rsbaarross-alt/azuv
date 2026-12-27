import { beforeEach, describe, expect, it, vi } from "vitest";
import { hoje } from "../regras/datas";
import { gravar, ler } from "./armazenamento";
import { clientesExemplo, garantirExemplos } from "./exemplos";
import { obterSituacaoDoLimite } from "./limite";
import {
  acompanharNotas,
  cancelarNota,
  emitirNota,
  enviarNotaPorEmail,
  listarNotasEmitidas,
  obterNotaEmitida,
} from "./notas";

const servidor = vi.hoisted(() => ({
  pedirEmissao: vi.fn(),
  consultarEmissao: vi.fn(),
  pedirCancelamento: vi.fn(),
  enviarEmailDaNota: vi.fn(),
}));
vi.mock("../../servidor/acoes", () => servidor);

beforeEach(() => {
  vi.useFakeTimers({ now: new Date("2026-12-27T15:00:00Z") });
  const memoria = new Map<string, string>();
  vi.stubGlobal("window", {
    localStorage: {
      getItem: (k: string) => memoria.get(k) ?? null,
      setItem: (k: string, v: string) => memoria.set(k, v),
      removeItem: (k: string) => memoria.delete(k),
    },
  });
  garantirExemplos();
  vi.resetAllMocks();
  servidor.pedirEmissao.mockResolvedValue({ protocolo: "p1" });
  servidor.consultarEmissao.mockResolvedValue("aguardando");
});

const emitir = () =>
  emitirNota({
    cliente: clientesExemplo[0],
    descricao: " Teste ",
    valorCentavos: 1234,
  });

describe("notas", () => {
  it("vai de aguardando para autorizada e só então entra no faturamento", async () => {
    const antes = (await obterSituacaoDoLimite()).faturadoCentavos;
    const { id } = await emitir();
    expect(await obterNotaEmitida(id)).toMatchObject({
      situacao: "aguardando",
      numero: null,
      descricao: "Teste",
      data: hoje(),
    });
    expect((await listarNotasEmitidas())[0].id).toBe(id);
    expect(await obterSituacaoDoLimite()).toMatchObject({
      faturadoCentavos: antes,
      aguardandoCentavos: 1234,
    });

    expect(await acompanharNotas()).toBe(false);
    servidor.consultarEmissao.mockResolvedValue("autorizada");
    expect(await acompanharNotas()).toBe(true);
    expect(await obterNotaEmitida(id)).toMatchObject({
      situacao: "autorizada",
      numero: 21,
    });
    expect(await obterSituacaoDoLimite()).toMatchObject({
      faturadoCentavos: antes + 1234,
      aguardandoCentavos: 0,
    });

    await cancelarNota(id);
    expect((await obterSituacaoDoLimite()).faturadoCentavos).toBe(antes);
    await expect(cancelarNota(id)).rejects.toThrow();
    await expect(enviarNotaPorEmail(id, "a@example.com")).rejects.toThrow();
  });

  it("dá números diferentes a notas autorizadas juntas", async () => {
    await emitir();
    await emitir();
    servidor.consultarEmissao.mockResolvedValue("autorizada");
    await Promise.all([acompanharNotas(), acompanharNotas()]);
    const numeros = (await listarNotasEmitidas()).map((n) => n.numero);
    expect(new Set(numeros).size).toBe(22);
    expect(Math.max(...numeros.map(Number))).toBe(22);
  });

  it("não muda nada quando o servidor falha", async () => {
    const antes = ler("notas-emitidas");
    servidor.pedirEmissao.mockRejectedValue(new Error());
    servidor.pedirCancelamento.mockRejectedValue(new Error());
    await expect(emitir()).rejects.toThrow();
    await expect(cancelarNota("nota-1")).rejects.toThrow();
    expect(ler("notas-emitidas")).toEqual(antes);
  });

  it("registra o envio simulado", async () => {
    await enviarNotaPorEmail("nota-1", "a@example.com");
    expect((await obterNotaEmitida("nota-1"))?.envio?.para).toBe("a@example.com");
  });

  it("não inventa limite para ano sem valor", async () => {
    gravar("valores", []);
    expect((await obterSituacaoDoLimite()).limite).toBeNull();
  });
});
