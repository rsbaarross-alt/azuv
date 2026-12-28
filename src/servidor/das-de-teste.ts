import "server-only";
import { dataValida } from "../lib/regras/datas";
import { lerReais } from "../lib/regras/dinheiro";

/* Demonstração oficial do Integra Contador, do Serpro. A empresa é fictícia e
   a resposta é sempre a mesma guia de janeiro de 2019, seja qual for o mês
   pedido. Documentação:
   https://apicenter.estaleiro.serpro.gov.br/documentacao/api-integra-contador/pt/cenarios_trial/cenarios_pgmei/
   Nunca funciona no site público, mesmo que a variável seja posta lá por
   engano: a versão de teste fica protegida pelo login da Vercel. */

const ENDERECO =
  "https://gateway.apiserpro.serpro.gov.br/integra-contador-trial/v1/Emitir";
const EMPRESA_FICTICIA = { numero: "00000000000100", tipo: 2 };
const COMPETENCIA = "201901";
const ESPERA_MAXIMA_MS = 15_000;

/** Datas em "AAAA-MM-DD" (competência em "AAAA-MM") e valores em centavos. */
export type GuiaDeTeste = {
  competencia: string;
  vencimento: string;
  principalCentavos: number;
  multaCentavos: number;
  jurosCentavos: number;
  totalCentavos: number;
};
export type ConsultaDas =
  | { ok: true; guia: GuiaDeTeste }
  | { ok: false; motivo: string };

function chave(): string | null {
  if (process.env.VERCEL_ENV === "production") return null;
  return process.env.SERPRO_CHAVE_DEMONSTRACAO?.trim() || null;
}

export const dasDeTesteLigado = () => chave() !== null;

export async function buscarDasDeTeste(): Promise<ConsultaDas> {
  const atual = chave();
  if (!atual) throw new Error("Teste do DAS desligado");
  let resposta: Response;
  let corpo: unknown;
  try {
    resposta = await fetch(ENDERECO, {
      method: "POST",
      headers: {
        Accept: "text/plain",
        "Content-Type": "application/json",
        Authorization: `Bearer ${atual}`,
      },
      body: JSON.stringify({
        contratante: EMPRESA_FICTICIA,
        autorPedidoDados: EMPRESA_FICTICIA,
        contribuinte: EMPRESA_FICTICIA,
        pedidoDados: {
          idSistema: "PGMEI",
          idServico: "GERARDASCODBARRA22",
          versaoSistema: "1.0",
          dados: JSON.stringify({ periodoApuracao: COMPETENCIA }),
        },
      }),
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(ESPERA_MAXIMA_MS),
    });
    if (!resposta.ok) {
      return { ok: false, motivo: motivoDaFalha(resposta.status) };
    }
    corpo = JSON.parse(await resposta.text());
  } catch (erro) {
    return {
      ok: false,
      motivo:
        erro instanceof SyntaxError
          ? RESPOSTA_ESTRANHA
          : "O Serpro não respondeu. Tente de novo em alguns minutos.",
    };
  }
  const guia = lerGuia(corpo);
  return guia ? { ok: true, guia } : { ok: false, motivo: RESPOSTA_ESTRANHA };
}

const RESPOSTA_ESTRANHA =
  "O Serpro respondeu de um jeito que o Azuv não reconhece. Nenhum valor foi mostrado para não haver engano.";

function motivoDaFalha(status: number): string {
  if (status === 401 || status === 403) {
    return "O Serpro não aceitou a chave de demonstração. Ela pode ter mudado na documentação.";
  }
  if (status === 429) {
    return "O limite da demonstração foi atingido. Tente de novo mais tarde.";
  }
  if (status >= 500) {
    return "O Serpro está com problemas. Tente de novo em alguns minutos.";
  }
  return `O Serpro recusou o pedido (erro ${status}).`;
}

/** Os dados da guia vêm como um texto dentro da resposta. Se faltar algo ou
    a soma não fechar, devolve null em vez de completar com um palpite. */
export function lerGuia(corpo: unknown): GuiaDeTeste | null {
  try {
    const { status, dados } = corpo as { status: unknown; dados: string };
    if (Number(status) !== 200) return null;
    const { periodoApuracao, dataVencimento, valores } =
      JSON.parse(dados)[0].detalhamento[0];
    const competencia = String(periodoApuracao).replace(
      /^(\d{4})(\d{2})$/,
      "$1-$2",
    );
    const vencimento = String(dataVencimento).replace(
      /^(\d{4})(\d{2})(\d{2})$/,
      "$1-$2-$3",
    );
    const [principal, multa, juros, total] = [
      valores.principal,
      valores.multa,
      valores.juros,
      valores.total,
    ].map(centavos);
    if (
      !dataValida(`${competencia}-01`) ||
      !dataValida(vencimento) ||
      principal + multa + juros !== total
    ) {
      return null;
    }
    return {
      competencia,
      vencimento,
      principalCentavos: principal,
      multaCentavos: multa,
      jurosCentavos: juros,
      totalCentavos: total,
    };
  } catch {
    return null;
  }
}

/** O Serpro manda reais com casas decimais (55.9); aqui viram centavos. */
function centavos(valor: unknown): number {
  const lido = typeof valor === "number" ? lerReais(valor.toFixed(2)) : null;
  if (lido === null) throw new Error("Valor inválido");
  return lido;
}
