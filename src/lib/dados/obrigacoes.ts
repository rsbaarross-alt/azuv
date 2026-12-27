import { hoje } from "../regras/datas";
import { calcularFaturamento } from "../regras/faturamento";
import {
  listarDas,
  listarDeclaracoes,
  type Das,
  type Declaracao,
} from "../regras/obrigacoes";
import { gravar, ler } from "./armazenamento";
import { obterConfiguracao } from "./empresa";
import type {
  DasPago,
  DeclaracaoEntregue,
  NotaEmitida,
  VendaSemNota,
} from "./tipos";

/* "Pago" e "entregue" são só anotações da pessoa: nada é pago nem enviado. */

const lerPagos = () => ler<DasPago[]>("das-pagos") ?? [];
const lerEntregues = () => ler<DeclaracaoEntregue[]>("declaracoes") ?? [];

export type Obrigacoes = {
  das: Das[];
  declaracoes: (Declaracao & { faturadoCentavos: number })[];
};

export async function obterObrigacoes(): Promise<Obrigacoes> {
  const { empresa, valores } = await obterConfiguracao();
  const notas = ler<NotaEmitida[]>("notas-emitidas") ?? [];
  const vendas = ler<VendaSemNota[]>("vendas") ?? [];
  const dia = hoje();
  return {
    das: listarDas(empresa.dataAbertura, valores, lerPagos(), dia),
    declaracoes: listarDeclaracoes(
      empresa.dataAbertura,
      valores,
      lerEntregues(),
      dia,
    ).map((d) => ({
      ...d,
      faturadoCentavos: calcularFaturamento(notas, vendas, d.ano),
    })),
  };
}

export async function marcarDasPago(
  competencia: string,
  pagoEm: string,
): Promise<void> {
  const outros = lerPagos().filter((p) => p.competencia !== competencia);
  gravar("das-pagos", [...outros, { competencia, pagoEm }]);
}

export async function desmarcarDasPago(competencia: string): Promise<void> {
  gravar(
    "das-pagos",
    lerPagos().filter((p) => p.competencia !== competencia),
  );
}

export async function marcarDeclaracaoEntregue(
  ano: number,
  entregueEm: string,
): Promise<void> {
  const outras = lerEntregues().filter((d) => d.ano !== ano);
  gravar("declaracoes", [...outras, { ano, entregueEm }]);
}

export async function desmarcarDeclaracaoEntregue(ano: number): Promise<void> {
  gravar(
    "declaracoes",
    lerEntregues().filter((d) => d.ano !== ano),
  );
}
