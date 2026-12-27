/* CPF e CNPJ, inclusive o CNPJ alfanumérico.
   Regra oficial: cada caractere vale o código ASCII menos 48 ("0" = 0,
   "A" = 17) e os dois últimos são dígitos verificadores (módulo 11).
   Fonte: Receita Federal, Perguntas e Respostas, CNPJ Alfanumérico. */

/** Tira pontos, barra, traço e espaços, e passa letras para maiúsculas. */
export function limparDocumento(texto: string): string {
  return texto.replace(/[.\-/\s]/g, "").toUpperCase();
}

function digito(base: string, pesoMaximo: number): number {
  let soma = 0;
  let peso = 2;
  for (let i = base.length - 1; i >= 0; i--) {
    soma += (base.charCodeAt(i) - 48) * peso;
    peso = peso === pesoMaximo ? 2 : peso + 1;
  }
  const resto = soma % 11;
  return resto < 2 ? 0 : 11 - resto;
}

function digitosConferem(documento: string, pesoMaximo: number): boolean {
  const base = documento.slice(0, -2);
  const primeiro = digito(base, pesoMaximo);
  const segundo = digito(base + primeiro, pesoMaximo);
  return documento.endsWith(`${primeiro}${segundo}`);
}

export function cpfValido(texto: string): boolean {
  const cpf = limparDocumento(texto);
  // CPFs com todos os números iguais passam na conta, mas não existem.
  if (!/^\d{11}$/.test(cpf) || /^(\d)\1+$/.test(cpf)) return false;
  return digitosConferem(cpf, 11);
}

export function cnpjValido(texto: string): boolean {
  const cnpj = limparDocumento(texto);
  if (!/^[0-9A-Z]{12}\d{2}$/.test(cnpj) || /^0+$/.test(cnpj)) return false;
  return digitosConferem(cnpj, 9);
}

/** Mostra com pontuação. Se estiver incompleto, devolve como foi digitado. */
export function formatarDocumento(texto: string): string {
  const d = limparDocumento(texto);
  if (/^\d{11}$/.test(d)) {
    return d.replace(/(.{3})(.{3})(.{3})(.{2})/, "$1.$2.$3-$4");
  }
  if (/^[0-9A-Z]{12}\d{2}$/.test(d)) {
    return d.replace(/(.{2})(.{3})(.{3})(.{4})(.{2})/, "$1.$2.$3/$4-$5");
  }
  return texto;
}
