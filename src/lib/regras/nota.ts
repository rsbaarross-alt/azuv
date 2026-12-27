/** Tamanho escolhido para o Azuv. Confira o da API ao integrar. */
export const DESCRICAO_MAXIMA = 1000;

export function erroNaDescricao(descricao: string): string | undefined {
  if (!descricao.trim()) return "Descreva o serviço prestado.";
  if (descricao.length > DESCRICAO_MAXIMA) {
    return `Use até ${DESCRICAO_MAXIMA} caracteres.`;
  }
}
