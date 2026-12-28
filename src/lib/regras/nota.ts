import type { Servico } from "../dados/tipos";

/** Limite do campo xDescServ no leiaute nacional da NFS-e (Anexo I, v1.02). */
export const DESCRICAO_MAXIMA = 2000;

/* Obras (E0370) e eventos (E0390) exigem um grupo de informações a mais na
   nota, que o Azuv ainda não pede. Fonte: Anexo I da NFS-e nacional, v1.02. */
const OBRA_OU_EVENTO =
  /^(0702(01|02)|070401|0705(01|02)|0706(01|02)|070701|070801|071701|071901|1414(03|04)|12|1710)/;

export function erroNoServico(servico: Servico | undefined) {
  if (!servico) return "Escolha o tipo de serviço na lista.";
  if (OBRA_OU_EVENTO.test(servico.codigo)) {
    return "Este serviço exige dados da obra ou do evento, que o Azuv ainda não preenche. Emita pelo Emissor Nacional.";
  }
}

/** "230101" vira "23.01.01". */
export function formatarCodigoServico(codigo: string): string {
  return codigo.replace(/^(\d{2})(\d{2})(\d{2})$/, "$1.$2.$3");
}

export function erroNaDescricao(descricao: string): string | undefined {
  if (!descricao.trim()) return "Descreva o serviço prestado.";
  if (descricao.length > DESCRICAO_MAXIMA) {
    return `Use até ${DESCRICAO_MAXIMA} caracteres.`;
  }
}
