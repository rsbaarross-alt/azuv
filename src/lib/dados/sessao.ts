import { apagar, gravar, ler } from "./armazenamento";
import { garantirExemplos } from "./exemplos";

/* Sessão de demonstração: não há senha nem proteção real.
   Será trocada pelo login do Supabase em uma etapa futura. */

export type Sessao = { tipo: "demonstracao"; iniciadaEm: string };

const CHAVE = "sessao";

export async function obterSessao(): Promise<Sessao | null> {
  const sessao = ler<Sessao>(CHAVE);
  if (sessao) garantirExemplos();
  return sessao;
}

export async function entrarNaDemonstracao(): Promise<Sessao> {
  garantirExemplos();
  const sessao: Sessao = {
    tipo: "demonstracao",
    iniciadaEm: new Date().toISOString(),
  };
  gravar(CHAVE, sessao);
  return sessao;
}

export async function sair(): Promise<void> {
  apagar(CHAVE);
}
