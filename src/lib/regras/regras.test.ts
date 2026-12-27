import { describe, expect, it } from "vitest";
import {
  clientesExemplo,
  criarMovimentoExemplo,
  empresaExemplo,
  valoresPorAno,
} from "../dados/exemplos";
import { dataValida, formatarData, hoje } from "./datas";
import { formatarReais, formatarValor, lerReais } from "./dinheiro";
import { cnpjValido, cpfValido, formatarDocumento } from "./documentos";
import { validarEmpresa } from "./empresa";
import { calcularFaturamento } from "./faturamento";
import { calcularLimite, nivelDoLimite, vaiUltrapassar } from "./limite";
import { regraDaVendaSemNota } from "./venda";

describe("dinheiro", () => {
  it.each([
    ["81.000,00", 8100000],
    ["R$ 86,05", 8605],
    ["86.05", 8605],
    ["1.234", 123400],
    ["1234,5", 123450],
    ["0,29", 29],
    ["1.110.000,99", 111000099],
  ])("lê %s", (texto, centavos) => expect(lerReais(texto)).toBe(centavos));

  it.each(["", "abc", "-10", "1,234", "1.23.4", "10,", "12.34,56"])(
    "recusa '%s'",
    (texto) => expect(lerReais(texto)).toBeNull(),
  );

  it("mostra em reais", () => {
    expect(formatarReais(8100000)).toBe("R$\u00a081.000,00");
    expect(formatarReais(5)).toBe("R$\u00a00,05");
    expect(formatarValor(8605)).toBe("86,05");
  });
});

describe("CPF e CNPJ", () => {
  it("aceita o exemplo oficial de CNPJ alfanumérico da Receita", () => {
    expect(cnpjValido("12.ABC.345/01DE-35")).toBe(true);
    expect(cnpjValido("12abc34501de35")).toBe(true);
  });
  it("aceita CNPJ só com números", () => {
    // Banco do Brasil, número público usado só para conferir a conta.
    expect(cnpjValido("00.000.000/0001-91")).toBe(true);
  });
  it.each([
    "12.ABC.345/01DE-36",
    "12.ABC.345/01DE-3A",
    "00000000000000",
    "00000000000192",
    "123",
    "",
  ])("recusa CNPJ '%s'", (texto) => expect(cnpjValido(texto)).toBe(false));
  it("confere CPF", () => {
    expect(cpfValido("529.982.247-25")).toBe(true);
    expect(cpfValido("111.444.777-35")).toBe(true);
    expect(cpfValido("529.982.247-24")).toBe(false);
    expect(cpfValido("111.111.111-11")).toBe(false);
    expect(cpfValido("5299822472")).toBe(false);
  });
  it("mostra com pontuação", () => {
    expect(formatarDocumento("12abc34501de35")).toBe("12.ABC.345/01DE-35");
    expect(formatarDocumento("52998224725")).toBe("529.982.247-25");
    expect(formatarDocumento("12AB")).toBe("12AB");
  });
});

describe("datas", () => {
  it("usa o dia de Brasília", () => {
    expect(hoje(new Date("2027-01-01T02:00:00Z"))).toBe("2026-12-31");
    expect(hoje(new Date("2027-01-01T03:00:00Z"))).toBe("2027-01-01");
  });
  it("valida e mostra", () => {
    expect(dataValida("2028-02-29")).toBe(true);
    expect(dataValida("2027-02-29")).toBe(false);
    expect(formatarData("2026-03-16")).toBe("16/03/2026");
  });
});

describe("limite", () => {
  it("é proporcional no ano de abertura, contando o mês inteiro", () => {
    expect(calcularLimite(8100000, "2026-03-31", 2026)).toEqual({
      centavos: 6750000,
      mesesDeAtividade: 10,
      proporcional: true,
    });
    expect(calcularLimite(8100000, "2026-12-31", 2026).centavos).toBe(675000);
    // R$ 9.166,67 x 6 meses, como na Lei Complementar 238/2026.
    expect(calcularLimite(11000000, "2027-07-10", 2027).centavos).toBe(5500002);
  });
  it("é inteiro nos outros anos e para quem abriu em janeiro", () => {
    expect(calcularLimite(11000000, "2026-03-16", 2027).centavos).toBe(11000000);
    expect(calcularLimite(11000000, "2027-01-20", 2027)).toEqual({
      centavos: 11000000,
      mesesDeAtividade: 12,
      proporcional: false,
    });
  });
  it("é zero antes da abertura", () => {
    expect(calcularLimite(8100000, "2027-01-20", 2026).centavos).toBe(0);
  });
  it("avisa a partir de 80%", () => {
    expect(nivelDoLimite(6479999, 8100000)).toBe("normal");
    expect(nivelDoLimite(6480000, 8100000)).toBe("atencao");
    expect(nivelDoLimite(8100000, 8100000)).toBe("atencao");
    expect(nivelDoLimite(8100001, 8100000)).toBe("ultrapassado");
  });
  it("percebe a nota que ultrapassa", () => {
    expect(vaiUltrapassar(8000000, 100000, 8100000)).toBe(false);
    expect(vaiUltrapassar(8000000, 100001, 8100000)).toBe(true);
  });
});

describe("faturamento", () => {
  it("soma vendas e notas autorizadas só do ano pedido", () => {
    const nota = (situacao: "autorizada" | "cancelada" | "aguardando", data = "2026-05-01") => ({
      data,
      situacao,
      valorCentavos: 10000,
    });
    expect(
      calcularFaturamento(
        [
          nota("autorizada"),
          nota("cancelada"),
          nota("aguardando"),
          nota("autorizada", "2025-12-31"),
        ],
        [
          { data: "2026-12-31", valorCentavos: 505 },
          { data: "2027-01-01", valorCentavos: 999 },
        ],
        2026,
      ),
    ).toBe(10505);
  });
});

describe("dados de exemplo", () => {
  const movimento = criarMovimentoExemplo("2026-12-27");
  it("têm documentos válidos", () => {
    expect(validarEmpresa(empresaExemplo)).toEqual({});
    for (const { documento } of [
      ...clientesExemplo,
      ...movimento.recebidas.map((nota) => nota.prestador),
    ]) {
      expect(cpfValido(documento) || cnpjValido(documento), documento).toBe(true);
    }
  });
  it("ficam abaixo do limite de 2026 e não passam de hoje", () => {
    const total = calcularFaturamento(movimento.emitidas, movimento.vendas, 2026);
    const limite = calcularLimite(
      valoresPorAno[0].limiteAnualCentavos,
      empresaExemplo.dataAbertura,
      2026,
    ).centavos;
    expect(Number.isInteger(total)).toBe(true);
    expect(total).toBeGreaterThan(limite / 2);
    expect(nivelDoLimite(total, limite)).toBe("normal");
    expect(movimento.emitidas.some((n) => n.situacao === "cancelada")).toBe(true);
    const cedo = criarMovimentoExemplo("2027-01-19");
    expect(cedo.emitidas.every((n) => n.data <= "2027-01-19")).toBe(true);
    expect(cedo.emitidas.at(-1)?.data).toBe("2027-01-18");
  });
});

describe("venda sem nota", () => {
  it("muda a regra em 1º de janeiro de 2027, pela data da venda", () => {
    expect(regraDaVendaSemNota("2026-12-31")).toContain("dispensada");
    expect(regraDaVendaSemNota("2027-01-01")).toContain("DASN-Simei");
    expect(regraDaVendaSemNota("2027-01-01")).not.toContain("dispensada");
  });
});
