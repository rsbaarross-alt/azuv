import { anoDe, mesDe } from "./datas";

/* Limite de faturamento do MEI.
   No ano de abertura: valor mensal x meses de atividade, contando o mês de
   abertura inteiro. Valor mensal: R$ 6.750,00 em 2026 e R$ 9.166,67 em 2027
   (Lei Complementar 123/2006, art. 18-A, e Lei Complementar 238/2026). */

export type LimiteDoAno = {
  centavos: number;
  mesesDeAtividade: number;
  proporcional: boolean;
};

export function calcularLimite(
  limiteAnualCentavos: number,
  dataAbertura: string,
  ano: number,
): LimiteDoAno {
  const anoAbertura = anoDe(dataAbertura);
  if (ano > anoAbertura) {
    return {
      centavos: limiteAnualCentavos,
      mesesDeAtividade: 12,
      proporcional: false,
    };
  }
  if (ano < anoAbertura) {
    return { centavos: 0, mesesDeAtividade: 0, proporcional: true };
  }
  const meses = 13 - mesDe(dataAbertura);
  const mensal = Math.round(limiteAnualCentavos / 12);
  return {
    // O arredondamento do valor mensal não pode passar do limite anual.
    centavos: Math.min(mensal * meses, limiteAnualCentavos),
    mesesDeAtividade: meses,
    proporcional: meses < 12,
  };
}

export type NivelLimite = "normal" | "atencao" | "ultrapassado";

/** "atencao" começa exatamente em 80% do limite. */
export function nivelDoLimite(
  faturadoCentavos: number,
  limiteCentavos: number,
): NivelLimite {
  if (faturadoCentavos > limiteCentavos) return "ultrapassado";
  if (faturadoCentavos * 100 >= limiteCentavos * 80) return "atencao";
  return "normal";
}

/** Para avisar antes de emitir uma nota ou registrar uma venda. */
export function vaiUltrapassar(
  faturadoCentavos: number,
  novoValorCentavos: number,
  limiteCentavos: number,
): boolean {
  return faturadoCentavos + novoValorCentavos > limiteCentavos;
}
