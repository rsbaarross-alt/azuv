/* Dinheiro é sempre um número inteiro de centavos: R$ 86,05 = 8605. */

const formato = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

/** "R$ 86,05". O espaço é especial: não deixa o "R$" separar do número. */
export function formatarReais(centavos: number): string {
  return formato.format(centavos / 100);
}

/** "86,05", para campos em que o "R$" já aparece no nome. */
export function formatarValor(centavos: number): string {
  return formatarReais(centavos).replace(/^R\$\s/, "");
}

/** Lê o que a pessoa digitou ("81.000,00", "R$ 86,05", "92.15").
    Devolve centavos, ou null se não for um valor válido. A conta é feita
    com o texto, sem casas decimais, para não perder centavos. */
export function lerReais(texto: string): number | null {
  const limpo = texto.replace(/R\$|\s/g, "");
  let partes: RegExpMatchArray | null;
  if ((partes = limpo.match(/^(\d{1,3}(?:\.\d{3})+|\d+)(?:,(\d{1,2}))?$/))) {
    partes[1] = partes[1].replaceAll(".", "");
  } else if (!(partes = limpo.match(/^(\d+)\.(\d{1,2})$/))) {
    return null;
  }
  const centavos = Number(partes[1] + (partes[2] ?? "").padEnd(2, "0"));
  return Number.isSafeInteger(centavos) ? centavos : null;
}
