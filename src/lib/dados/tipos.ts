/* Formato dos dados do Azuv. Valores em centavos e datas "AAAA-MM-DD". */

export type Empresa = {
  nome: string;
  nomeFantasia: string;
  /** Sem pontuação. Pode ter letras. */
  cnpj: string;
  dataAbertura: string;
  email: string;
  cidade: string;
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

export type SituacaoNota = "aguardando" | "autorizada" | "cancelada";

export type NotaEmitida = {
  id: string;
  /** Vazio até a nota ser autorizada. */
  numero: number | null;
  /** Código que o emissor devolve para consultar e cancelar. */
  protocolo: string;
  data: string;
  /** Vazio quando o cliente foi excluído. */
  clienteId: string | null;
  cliente: ParteDaNota;
  descricao: string;
  valorCentavos: number;
  situacao: SituacaoNota;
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
  situacao: Exclude<SituacaoNota, "aguardando">;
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
