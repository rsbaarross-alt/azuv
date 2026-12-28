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
export { obterSituacaoDoLimite } from "./limite";
export type { SituacaoDoLimite } from "./limite";
export {
  acompanharNotas,
  cancelarNota,
  emitirNota,
  enviarNotaPorEmail,
  excluirNotaRecusada,
  listarNotasEmitidas,
  listarNotasRecebidas,
  obterNotaEmitida,
  obterNotaRecebida,
} from "./notas";
export {
  desmarcarDasPago,
  desmarcarDeclaracaoEntregue,
  marcarDasPago,
  marcarDeclaracaoEntregue,
  obterObrigacoes,
} from "./obrigacoes";
export type { Obrigacoes } from "./obrigacoes";
export { obterResumo } from "./resumo";
export type { Resumo } from "./resumo";
export { entrarNaDemonstracao, obterSessao, sair } from "./sessao";
export { listarMunicipios, listarServicos } from "./tabelas";
export type { Municipio } from "./tabelas";
export {
  excluirVenda,
  listarVendas,
  obterVenda,
  salvarVenda,
} from "./vendas";
export type * from "./tipos";
