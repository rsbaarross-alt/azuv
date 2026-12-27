import type { DasPago, DeclaracaoEntregue, ValoresDoAno } from "../dados/tipos";
import { anoDe } from "./datas";
import { proximoDiaUtil } from "./dias-uteis";

/* DAS: devido desde o mês de abertura, mesmo sem faturamento. Vence no dia 20
   do mês seguinte ou, sem expediente bancário, no próximo dia útil.
   Fonte: Manual do PGMEI, Receita Federal.
   Declaração anual: até 31 de maio do ano seguinte, mesmo que não seja dia
   útil, e obrigatória também para quem não faturou.
   Fonte: Perguntas e Respostas do MEI, Receita Federal. */

/** Competência é o mês a que o DAS se refere: "AAAA-MM". */
export function proximaCompetencia(competencia: string): string {
  const [ano, mes] = competencia.split("-").map(Number);
  return mes === 12
    ? `${ano + 1}-01`
    : `${ano}-${String(mes + 1).padStart(2, "0")}`;
}

export function vencimentoDoDas(competencia: string): string {
  return proximoDiaUtil(`${proximaCompetencia(competencia)}-20`);
}

export type Das = {
  competencia: string;
  vencimento: string;
  /** Vazio quando o valor do ano ainda não foi informado. */
  valorCentavos: number | null;
  situacao: "pago" | "a-vencer" | "atrasado";
  pagoEm?: string;
};

/** Do mês de abertura até o mês atual, do mais antigo ao mais novo.
    Só acompanha a partir do primeiro ano com valores informados. */
export function listarDas(
  dataAbertura: string,
  valores: ValoresDoAno[],
  pagos: DasPago[],
  dataDeHoje: string,
): Das[] {
  const primeiroAno = Math.min(
    anoDe(dataDeHoje),
    ...valores.map((v) => v.ano),
  );
  const abertura = dataAbertura.slice(0, 7);
  const inicio = `${primeiroAno}-01`;
  const lista: Das[] = [];
  for (
    let competencia = abertura > inicio ? abertura : inicio;
    competencia <= dataDeHoje.slice(0, 7);
    competencia = proximaCompetencia(competencia)
  ) {
    const pago = pagos.find((p) => p.competencia === competencia);
    const vencimento = vencimentoDoDas(competencia);
    lista.push({
      competencia,
      vencimento,
      valorCentavos:
        valores.find((v) => v.ano === anoDe(competencia))?.dasMensalCentavos ??
        null,
      situacao: pago
        ? "pago"
        : vencimento < dataDeHoje
          ? "atrasado"
          : "a-vencer",
      pagoEm: pago?.pagoEm,
    });
  }
  return lista;
}

/** Próximo a vencer e quantos já estão atrasados. Recebe a lista em ordem. */
export function resumirDas(das: Das[]) {
  return {
    proximo: das.find((item) => item.situacao === "a-vencer") ?? null,
    atrasados: das.filter((item) => item.situacao === "atrasado").length,
  };
}

export type Declaracao = {
  /** Ano do faturamento declarado. */
  ano: number;
  prazo: string;
  situacao: "em-andamento" | "a-entregar" | "atrasada" | "entregue";
  entregueEm?: string;
};

/** Do ano atual ao mais antigo acompanhado. */
export function listarDeclaracoes(
  dataAbertura: string,
  valores: ValoresDoAno[],
  entregues: DeclaracaoEntregue[],
  dataDeHoje: string,
): Declaracao[] {
  const anoAtual = anoDe(dataDeHoje);
  const primeiroAno = Math.max(
    anoDe(dataAbertura),
    Math.min(anoAtual, ...valores.map((v) => v.ano)),
  );
  const lista: Declaracao[] = [];
  for (let ano = anoAtual; ano >= primeiroAno; ano--) {
    const prazo = `${ano + 1}-05-31`;
    const entregue = entregues.find((d) => d.ano === ano);
    lista.push({
      ano,
      prazo,
      situacao:
        ano === anoAtual
          ? "em-andamento"
          : entregue
            ? "entregue"
            : prazo < dataDeHoje
              ? "atrasada"
              : "a-entregar",
      entregueEm: entregue?.entregueEm,
    });
  }
  return lista;
}
