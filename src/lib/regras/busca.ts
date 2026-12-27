import { limparDocumento } from "./documentos";

/** Tira acentos, espaços repetidos e diferença entre maiúsculas e minúsculas. */
export function normalizar(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

/** Procura em textos comuns e em CPF ou CNPJ, com ou sem pontuação. */
export function combina(
  busca: string,
  textos: string[],
  documento = "",
): boolean {
  const procurado = normalizar(busca);
  if (!procurado) return true;
  if (textos.some((texto) => normalizar(texto).includes(procurado))) {
    return true;
  }
  const numero = limparDocumento(busca);
  return numero !== "" && documento.includes(numero);
}
