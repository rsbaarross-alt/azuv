import { describe, expect, it } from "vitest";
import { criarDasPagosExemplo, valoresPorAno } from "../dados/exemplos";
import { formatarMes } from "./datas";
import { pascoa, proximoDiaUtil } from "./dias-uteis";
import {
  listarDas,
  listarDeclaracoes,
  resumirDas,
  vencimentoDoDas,
} from "./obrigacoes";

describe("dias com expediente bancário", () => {
  it("calcula a Páscoa", () => {
    expect([2019, 2024, 2025, 2026, 2027, 2038].map(pascoa)).toEqual([
      "2019-04-21",
      "2024-03-31",
      "2025-04-20",
      "2026-04-05",
      "2027-03-28",
      "2038-04-25",
    ]);
  });
  it.each([
    ["2026-12-20", "2026-12-21", "domingo"],
    ["2026-11-20", "2026-11-23", "feriado na sexta"],
    ["2027-01-20", "2027-01-20", "dia comum"],
    ["2023-02-20", "2023-02-22", "segunda e terça de Carnaval"],
    ["2019-06-20", "2019-06-21", "Corpus Christi"],
    ["2025-04-20", "2025-04-22", "Páscoa e Tiradentes"],
    ["2024-03-29", "2024-04-01", "Sexta-feira da Paixão"],
  ])("%s vai para %s: %s", (de, para) =>
    expect(proximoDiaUtil(de)).toBe(para),
  );
});

describe("DAS", () => {
  const listar = (hoje: string, pagos = criarDasPagosExemplo(hoje)) =>
    listarDas("2026-03-16", valoresPorAno, pagos, hoje);

  it("começa no mês de abertura e vai até o mês atual", () => {
    const das = listar("2026-12-27");
    expect(das[0].competencia).toBe("2026-03");
    expect(das).toHaveLength(10);
    expect(das.map((d) => d.situacao)).toEqual([
      ...Array(8).fill("pago"),
      "atrasado",
      "a-vencer",
    ]);
  });
  it("usa o valor do ano da competência, não o do vencimento", () => {
    const das = listar("2027-01-05");
    expect(das.at(-2)).toMatchObject({
      competencia: "2026-12",
      vencimento: "2027-01-20",
      valorCentavos: 8605,
    });
    expect(das.at(-1)).toMatchObject({
      competencia: "2027-01",
      valorCentavos: 9215,
    });
  });
  it("só atrasa no dia seguinte ao vencimento", () => {
    expect(vencimentoDoDas("2026-11")).toBe("2026-12-21");
    const novembro = (hoje: string) =>
      listar(hoje, []).find((d) => d.competencia === "2026-11")?.situacao;
    expect(novembro("2026-12-21")).toBe("a-vencer");
    expect(novembro("2026-12-22")).toBe("atrasado");
  });
  it("resume o próximo e os atrasados", () => {
    const resumo = resumirDas(listar("2027-01-05"));
    expect(resumo.proximo?.competencia).toBe("2026-12");
    expect(resumo.atrasados).toBe(1);
    expect(resumirDas([])).toEqual({ proximo: null, atrasados: 0 });
  });
  it("não inventa valor nem cobra anos que o Azuv não acompanha", () => {
    const antiga = listarDas("2015-05-01", valoresPorAno, [], "2028-01-10");
    expect(antiga[0].competencia).toBe("2026-01");
    expect(antiga.at(-1)?.valorCentavos).toBeNull();
  });
});

describe("declaração anual", () => {
  const situacao = (hoje: string, entregues: { ano: number; entregueEm: string }[] = []) =>
    listarDeclaracoes("2026-03-16", valoresPorAno, entregues, hoje).map((d) => [
      d.ano,
      d.situacao,
    ]);
  it("segue o prazo de 31 de maio, sem prorrogar", () => {
    expect(situacao("2026-12-27")).toEqual([[2026, "em-andamento"]]);
    expect(situacao("2027-05-31")[1]).toEqual([2026, "a-entregar"]);
    expect(situacao("2027-06-01")[1]).toEqual([2026, "atrasada"]);
    expect(
      situacao("2027-06-01", [{ ano: 2026, entregueEm: "2027-02-01" }])[1],
    ).toEqual([2026, "entregue"]);
  });
});

it("escreve o mês por extenso", () => {
  expect(formatarMes("2026-03")).toBe("março de 2026");
});
