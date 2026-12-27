/* Porta de entrada dos dados. Todas as funções são assíncronas para que a
   troca do navegador pelo Supabase não mude nenhuma tela. */

export { obterConfiguracao, salvarConfiguracao } from "./empresa";
export type { Configuracao } from "./empresa";
export { entrarNaDemonstracao, obterSessao, sair } from "./sessao";
export type { Sessao } from "./sessao";
export type * from "./tipos";
