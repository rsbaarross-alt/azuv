/* Único lugar do sistema que conversa com o armazenamento do navegador.
   As telas nunca importam este arquivo: elas usam "@/lib/dados". */

const PREFIXO = "azuv:v1:";

export function ler<T>(chave: string): T | null {
  const texto = window.localStorage.getItem(PREFIXO + chave);
  return texto === null ? null : (JSON.parse(texto) as T);
}

export function gravar<T>(chave: string, valor: T): void {
  window.localStorage.setItem(PREFIXO + chave, JSON.stringify(valor));
}

export function apagar(chave: string): void {
  window.localStorage.removeItem(PREFIXO + chave);
}
