import { resumirDas, type Das } from "../regras/obrigacoes";
import { obterConfiguracao } from "./empresa";
import { obterSituacaoDoLimite, type SituacaoDoLimite } from "./limite";
import { listarNotasEmitidas } from "./notas";
import { obterObrigacoes } from "./obrigacoes";
import type { NotaEmitida } from "./tipos";

const QUANTIDADE_DE_NOTAS = 3;

export type Resumo = {
  nomeDaEmpresa: string;
  das: { proximo: Das | null; atrasados: number };
  limite: SituacaoDoLimite;
  ultimasNotas: NotaEmitida[];
};

/** Tudo o que a tela Início mostra. */
export async function obterResumo(): Promise<Resumo> {
  const [{ empresa }, limite, { das }, notas] = await Promise.all([
    obterConfiguracao(),
    obterSituacaoDoLimite(),
    obterObrigacoes(),
    listarNotasEmitidas(),
  ]);
  return {
    nomeDaEmpresa: empresa.nomeFantasia.trim() || empresa.nome,
    das: resumirDas(das),
    limite,
    ultimasNotas: notas.slice(0, QUANTIDADE_DE_NOTAS),
  };
}
