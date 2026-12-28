import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { criarMovimentoExemplo } from "../lib/dados/exemplos";
import {
  conferenciaLigada,
  conferirNaNotaas,
  interpretar,
  type NotaParaConferir,
} from "./notaas";

vi.mock("server-only", () => ({}));

const nota = criarMovimentoExemplo("2026-04-01")
  .emitidas[0] as NotaParaConferir;
const buscar = vi.fn();

beforeEach(() => {
  vi.stubGlobal("fetch", buscar);
  vi.stubEnv("NOTAAS_API_KEY", "chave-de-mentira");
  vi.stubEnv("VERCEL_ENV", "preview");
  buscar.mockReset();
  buscar.mockImplementation(async () => new Response("{}"));
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("conferência na Notaas", () => {
  it("nunca funciona no site público nem sem chave", async () => {
    expect(conferenciaLigada()).toBe(true);
    vi.stubEnv("VERCEL_ENV", "production");
    expect(conferenciaLigada()).toBe(false);
    await expect(conferirNaNotaas(nota)).rejects.toThrow();
    vi.stubEnv("VERCEL_ENV", "preview");
    vi.stubEnv("NOTAAS_API_KEY", " ");
    expect(conferenciaLigada()).toBe(false);
    await expect(conferirNaNotaas(nota)).rejects.toThrow();
    expect(buscar).not.toHaveBeenCalled();
  });

  it("pede sempre só a validação, com valor em reais", async () => {
    await conferirNaNotaas(nota);
    const [endereco, opcoes] = buscar.mock.calls[0];
    expect(new URL(endereco).searchParams.get("dryRun")).toBe("true");
    expect(JSON.parse(opcoes.body)).toEqual({
      dryRun: true,
      tomador: { nome: nota.cliente.nome, cnpj: nota.cliente.documento },
      servico: { codigo: "230101", descricao: nota.descricao },
      valores: { total: nota.valorCentavos / 100, aliquotaIss: 0 },
    });
  });

  it("trata a falta de resposta", async () => {
    buscar.mockRejectedValue(new Error());
    expect((await conferirNaNotaas(nota)).resultado).toBe("falha");
  });

  it("entende cada tipo de resposta", () => {
    const ler = (status: number, corpo: unknown) =>
      interpretar(status, JSON.stringify(corpo));
    expect(
      ler(200, { certificateConfigured: false, warnings: ["Atenção"] }),
    ).toMatchObject({
      resultado: "aprovada",
      avisos: ["Atenção", expect.stringContaining("certificado")],
    });
    expect(ler(200, { valid: false, errors: ["x"] })).toMatchObject({
      resultado: "recusada",
      motivos: ["x"],
    });
    expect(
      ler(400, { error: "Inválido", campos: { "tomador.cnpj": ["dígito"] } }),
    ).toMatchObject({
      resultado: "recusada",
      motivos: ["Inválido", "tomador.cnpj: dígito"],
    });
    expect(ler(422, {}).resultado).toBe("recusada");
    for (const status of [202, 401, 403, 404, 429, 500]) {
      expect(ler(status, { queued: true }).resultado, `${status}`).toBe(
        "falha",
      );
    }
    expect(interpretar(200, "<html>").resultado).toBe("falha");
  });
});
