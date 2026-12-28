"use server";

import { mandarEmailDeTeste } from "./email-de-teste";

/** Não recebe nada do navegador: nem o destino, nem o texto. */
export async function enviarEmailDeTeste() {
  return mandarEmailDeTeste();
}
