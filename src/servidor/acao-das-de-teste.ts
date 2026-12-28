"use server";

import { buscarDasDeTeste } from "./das-de-teste";

/** Não recebe nada do navegador: a empresa é sempre a fictícia do Serpro. */
export async function consultarDasDeTeste() {
  return buscarDasDeTeste();
}
