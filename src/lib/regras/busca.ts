import { limparDocumento } from "./documentos";

/** Tira acentos, espaços repetidos e diferença entre maiúsculas e minúsculas. */
function normalizar(texto: string): string {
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

/** Itens que têm todas as palavras procuradas, em qualquer ordem.
    Os que começam com o texto procurado vêm antes, do nome mais curto ao mais
    longo, para "são paulo" achar primeiro a própria cidade. */
export function procurar<T extends { nome: string; codigo: string }>(
  itens: T[],
  busca: string,
): T[] {
  const texto = normalizar(busca);
  if (texto.length < 2) return [];
  const palavras = texto.split(" ");
  const numero = busca.replace(/\D/g, "");
  const achados = itens
    .map((item) => ({ item, nome: normalizar(item.nome) }))
    .filter(
      ({ item, nome }) =>
        palavras.every((palavra) => nome.includes(palavra)) ||
        (numero.length >= 2 && item.codigo.startsWith(numero)),
    );
  const comeca = ({ nome }: { nome: string }) => nome.startsWith(texto);
  return [
    ...achados
      .filter(comeca)
      .sort((a, b) => a.nome.length - b.nome.length),
    ...achados.filter((achado) => !comeca(achado)),
  ].map(({ item }) => item);
}
