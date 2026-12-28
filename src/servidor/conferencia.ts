"use server";

import { notaDaConferencia } from "@/lib/dados/exemplos";
import { conferirNaNotaas } from "./notaas";

/** Não recebe nada do navegador: só a nota fictícia pode ser enviada. */
export async function conferirNotaDeExemplo() {
  return conferirNaNotaas(notaDaConferencia);
}
