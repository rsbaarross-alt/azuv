/* Formato dos dados do Azuv. Valores em centavos e datas "AAAA-MM-DD". */

export type Empresa = {
  nome: string;
  nomeFantasia: string;
  /** Sem pontuação. Pode ter letras. */
  cnpj: string;
  dataAbertura: string;
  email: string;
  /** Nome para mostrar, com o estado: "São Paulo, SP". */
  cidade: string;
  /** Código do IBGE, exigido na nota. Vazio até a pessoa escolher. */
  codigoMunicipio: string;
};

/** Valores que o governo muda de um ano para o outro. */
export type ValoresDoAno = {
  ano: number;
  limiteAnualCentavos: number;
  /** DAS de cada mês de competência deste ano. */
  dasMensalCentavos: number;
};

export type Cliente = {
  id: string;
  nome: string;
  /** CPF ou CNPJ, sem pontuação. */
  documento: string;
  email: string;
};

/** Cópia dos dados da outra parte: a nota não muda se o cliente mudar. */
export type ParteDaNota = Pick<Cliente, "nome" | "documento" | "email">;

export type SituacaoNota =
  | "aguardando"
  | "autorizada"
  | "cancelada"
  | "recusada";

/** Item da lista nacional de serviços. O código tem 6 números. */
export type Servico = { codigo: string; nome: string };

/** Por que o sistema nacional não aceitou a nota. */
export type Recusa = { codigo: string; motivo: string };

export type NotaEmitida = {
  id: string;
  /** Vazio enquanto a nota não é autorizada. */
  numero: number | null;
  /** Código que o emissor devolve para consultar e cancelar. */
  protocolo: string;
  data: string;
  /** Vazio quando o cliente foi excluído. */
  clienteId: string | null;
  cliente: ParteDaNota;
  /** Falta só nas notas criadas antes de o Azuv pedir o código. */
  servico?: Servico;
  descricao: string;
  valorCentavos: number;
  situacao: SituacaoNota;
  /** Só existe quando a situação é "recusada". */
  recusa?: Recusa;
  /** Último envio por e-mail (simulado). */
  envio?: { para: string; data: string };
};

export type NotaRecebida = {
  id: string;
  numero: number;
  data: string;
  prestador: ParteDaNota;
  descricao: string;
  valorCentavos: number;
  situacao: Exclude<SituacaoNota, "aguardando" | "recusada">;
};

export type VendaSemNota = {
  id: string;
  data: string;
  descricao: string;
  valorCentavos: number;
};

/** Competência é o mês a que o DAS se refere: "AAAA-MM". */
export type DasPago = { competencia: string; pagoEm: string };

export type DeclaracaoEntregue = { ano: number; entregueEm: string };
