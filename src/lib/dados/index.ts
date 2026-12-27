/* Porta de entrada dos dados. Todas as funções são assíncronas para que a
   troca do navegador pelo Supabase não mude nenhuma tela. */

export {
  DocumentoRepetido,
  excluirCliente,
  listarClientes,
  obterCliente,
  salvarCliente,
} from "./clientes";
export { obterConfiguracao, salvarConfiguracao } from "./empresa";
export type { Configuracao } from "./empresa";
export { entrarNaDemonstracao, obterSessao, sair } from "./sessao";
export type { Sessao } from "./sessao";
export type * from "./tipos";
