import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { buscarDasDeTeste, dasDeTesteLigado, lerGuia } from "./das-de-teste";

vi.mock("server-only", () => ({}));
const buscar = vi.fn();

/** Mesmo formato que a demonstração devolveu em 28/12/2026. */
function resposta(valores = {}, detalhe = {}) {
  return {
    status: "200",
    dados: JSON.stringify([
      {
        cnpjCompleto: "00000000000100",
        detalhamento: [
          {
            periodoApuracao: "201901",
            dataVencimento: "20190220",
            valores: {
              principal: 55.9,
              multa: 11.18,
              juros: 10.71,
              total: 77.79,
              ...valores,
            },
            ...detalhe,
          },
        ],
      },
    ]),
  };
}

beforeEach(() => {
  vi.stubGlobal("fetch", buscar);
  vi.stubEnv("SERPRO_CHAVE_DEMONSTRACAO", "chave-de-mentira");
  vi.stubEnv("VERCEL_ENV", "preview");
  buscar.mockReset();
  buscar.mockImplementation(async () => Response.json(resposta()));
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("DAS na demonstração do Serpro", () => {
  it("fica desligado no site público ou sem chave", async () => {
    expect(dasDeTesteLigado()).toBe(true);
    vi.stubEnv("VERCEL_ENV", "production");
    expect(dasDeTesteLigado()).toBe(false);
    await expect(buscarDasDeTeste()).rejects.toThrow();
    vi.stubEnv("VERCEL_ENV", "preview");
    vi.stubEnv("SERPRO_CHAVE_DEMONSTRACAO", " ");
    expect(dasDeTesteLigado()).toBe(false);
    await expect(buscarDasDeTeste()).rejects.toThrow();
    expect(buscar).not.toHaveBeenCalled();
  });

  it("pede só a empresa fictícia e lê a guia em centavos", async () => {
    expect(await buscarDasDeTeste()).toEqual({
      ok: true,
      guia: {
        competencia: "2019-01",
        vencimento: "2019-02-20",
        principalCentavos: 5590,
        multaCentavos: 1118,
        jurosCentavos: 1071,
        totalCentavos: 7779,
      },
    });
    const [endereco, pedido] = buscar.mock.calls[0];
    expect(endereco).toContain("/integra-contador-trial/");
    const corpo = JSON.parse(pedido.body);
    for (const quem of ["contratante", "autorPedidoDados", "contribuinte"]) {
      expect(corpo[quem].numero).toBe("00000000000100");
    }
  });

  it("não mostra guia incompleta ou com soma errada", () => {
    for (const corpo of [
      null,
      {},
      { ...resposta(), status: "400" },
      { status: "200", dados: "[]" },
      resposta({ total: 77.8 }),
      resposta({ juros: null }),
      resposta({ juros: -10.71 }),
      resposta({}, { dataVencimento: "20190231" }),
      resposta({}, { periodoApuracao: "Diversos" }),
    ]) {
      expect(lerGuia(corpo), JSON.stringify(corpo)).toBeNull();
    }
  });

  it("explica as falhas", async () => {
    for (const status of [400, 401, 403, 429, 500]) {
      buscar.mockResolvedValue(new Response("{}", { status }));
      expect(await buscarDasDeTeste()).toMatchObject({ ok: false });
    }
    buscar.mockResolvedValue(new Response("<html>"));
    expect(await buscarDasDeTeste()).toMatchObject({
      ok: false,
      motivo: expect.stringContaining("não reconhece"),
    });
    buscar.mockRejectedValue(new Error());
    expect(await buscarDasDeTeste()).toMatchObject({
      ok: false,
      motivo: expect.stringContaining("não respondeu"),
    });
  });
});
