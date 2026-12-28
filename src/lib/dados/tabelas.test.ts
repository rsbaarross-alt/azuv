import { describe, expect, it } from "vitest";
import { procurar } from "../regras/busca";
import { erroNoServico, formatarCodigoServico } from "../regras/nota";
import { criarMovimentoExemplo, empresaExemplo } from "./exemplos";
import { listarMunicipios, listarServicos } from "./tabelas";

describe("tabelas oficiais", () => {
  it("têm todos os códigos, sem repetir", async () => {
    const municipios = await listarMunicipios();
    const servicos = await listarServicos();
    expect(new Set(municipios.map((m) => m.codigo)).size).toBe(5570);
    expect(new Set(servicos.map((s) => s.codigo)).size).toBe(338);
    expect(municipios.every((m) => /^\d{7}$/.test(m.codigo))).toBe(true);
    expect(servicos.every((s) => /^\d{6}$/.test(s.codigo) && s.nome)).toBe(
      true,
    );
    expect(municipios).toContainEqual({
      codigo: empresaExemplo.codigoMunicipio,
      nome: empresaExemplo.cidade,
    });
    expect(servicos).toContainEqual(
      criarMovimentoExemplo("2026-04-01").emitidas[0].servico,
    );
  });

  it("acham pelo nome sem acento, em qualquer ordem, ou pelo código", async () => {
    const municipios = await listarMunicipios();
    expect(procurar(municipios, "sao paulo")[0].nome).toBe("São Paulo, SP");
    const servicos = await listarServicos();
    const codigos = (busca: string) =>
      procurar(servicos, busca).map((s) => s.codigo);
    expect(codigos("VISUAL comunicacao")).toEqual(["230101"]);
    expect(codigos("23.01.01")).toEqual(["230101"]);
    expect(codigos("a")).toEqual([]);
    expect(codigos("xyzxyz")).toEqual([]);
  });
});

describe("serviço da nota", () => {
  const erro = (codigo: string) => erroNoServico({ codigo, nome: "x" });
  it("não aceita obra nem evento, que pedem dados a mais", () => {
    expect(erroNoServico(undefined)).toBeTruthy();
    for (const codigo of ["070201", "070502", "141404", "120101", "171001"]) {
      expect(erro(codigo), codigo).toBeTruthy();
    }
    for (const codigo of ["230101", "070203", "141401", "171101", "060101"]) {
      expect(erro(codigo), codigo).toBeUndefined();
    }
  });
  it("mostra o código com pontos", () => {
    expect(formatarCodigoServico("010101")).toBe("01.01.01");
  });
});
