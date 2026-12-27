import { anoDe, hoje } from "../regras/datas";
import { calcularFaturamento } from "../regras/faturamento";
import { calcularLimite, type LimiteDoAno } from "../regras/limite";
import { ler } from "./armazenamento";
import { obterConfiguracao } from "./empresa";
import type { NotaEmitida, VendaSemNota } from "./tipos";

export type SituacaoDoLimite = {
  ano: number;
  /** Notas autorizadas mais vendas sem nota. */
  faturadoCentavos: number;
  /** Notas que ainda aguardam autorização e podem entrar no faturamento. */
  aguardandoCentavos: number;
  /** Vazio quando o limite do ano ainda não foi informado. */
  limite: LimiteDoAno | null;
};

export async function obterSituacaoDoLimite(): Promise<SituacaoDoLimite> {
  const ano = anoDe(hoje());
  const { empresa, valores } = await obterConfiguracao();
  const notas = ler<NotaEmitida[]>("notas-emitidas") ?? [];
  const vendas = ler<VendaSemNota[]>("vendas") ?? [];
  const doAno = valores.find((v) => v.ano === ano);
  return {
    ano,
    faturadoCentavos: calcularFaturamento(notas, vendas, ano),
    aguardandoCentavos: notas
      .filter((n) => n.situacao === "aguardando" && anoDe(n.data) === ano)
      .reduce((soma, n) => soma + n.valorCentavos, 0),
    limite: doAno
      ? calcularLimite(doAno.limiteAnualCentavos, empresa.dataAbertura, ano)
      : null,
  };
}
