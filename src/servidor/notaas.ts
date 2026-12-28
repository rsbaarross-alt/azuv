import "server-only";
import type { NotaEmitida } from "../lib/dados/tipos";

/* Conferência de notas na Notaas, SEM emitir. O pedido vai sempre com
   dryRun, que só valida o preenchimento (docs.notaas.com.br/quickstart).
   Nunca funciona no site público, mesmo que a chave seja posta lá por engano:
   a versão de teste fica protegida pelo login da Vercel. */

const ENDERECO = "https://platform.notaas.com.br/api/v1/emitir?dryRun=true";
const ESPERA_MAXIMA_MS = 15_000;

export type Conferencia =
  | { resultado: "aprovada"; avisos: string[]; resposta: string }
  | { resultado: "recusada"; motivos: string[]; resposta: string }
  | { resultado: "falha"; motivo: string };

export type NotaParaConferir = Required<
  Pick<NotaEmitida, "cliente" | "servico" | "descricao" | "valorCentavos">
>;

function chaveDeTeste(): string | null {
  if (process.env.VERCEL_ENV === "production") return null;
  return process.env.NOTAAS_API_KEY?.trim() || null;
}

export const conferenciaLigada = () => chaveDeTeste() !== null;

export async function conferirNaNotaas(
  nota: NotaParaConferir,
): Promise<Conferencia> {
  const chave = chaveDeTeste();
  if (!chave) throw new Error("Conferência desligada");

  const { nome, documento } = nota.cliente;
  let status: number;
  let texto: string;
  try {
    const resposta = await fetch(ENDERECO, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-api-key": chave },
      body: JSON.stringify({
        dryRun: true,
        tomador: {
          nome,
          [documento.length === 11 ? "cpf" : "cnpj"]: documento,
        },
        servico: { codigo: nota.servico.codigo, descricao: nota.descricao },
        // MEI não informa alíquota de ISS (regra E0600 da NFS-e nacional), mas
        // a Notaas pede o campo. Zero é o exemplo da especificação dela.
        valores: { total: nota.valorCentavos / 100, aliquotaIss: 0 },
      }),
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(ESPERA_MAXIMA_MS),
    });
    status = resposta.status;
    texto = await resposta.text();
  } catch {
    return {
      resultado: "falha",
      motivo: "A Notaas não respondeu. Tente de novo em alguns instantes.",
    };
  }
  return interpretar(status, texto);
}

export function interpretar(status: number, texto: string): Conferencia {
  if (status === 401 || status === 403) {
    return {
      resultado: "falha",
      motivo:
        "A Notaas não aceitou a chave. Confira se ela foi copiada inteira e se continua ativa.",
    };
  }
  if (status === 429 || status >= 500) {
    return {
      resultado: "falha",
      motivo: "A Notaas está ocupada. Espere um minuto e tente de novo.",
    };
  }

  const resposta = texto.slice(0, 4000);
  const corpo = lerObjeto(texto);
  const reprovou = corpo?.valid === false || corpo?.success === false;
  if (status === 200 && corpo && !reprovou) {
    const avisos = frases(corpo.warnings);
    if (corpo.certificateConfigured === false) {
      avisos.push("Ainda falta o certificado digital para emitir de verdade.");
    }
    return { resultado: "aprovada", avisos, resposta };
  }
  if (corpo && (status === 200 || status === 400 || status === 422)) {
    const motivos = [corpo.error, corpo.message, corpo.errors, corpo.campos]
      .flatMap(frases)
      .filter((frase, i, todas) => todas.indexOf(frase) === i);
    return {
      resultado: "recusada",
      motivos: motivos.length > 0 ? motivos : ["A Notaas não disse o motivo."],
      resposta,
    };
  }
  // Inclui 202, que significaria uma emissão de verdade na fila.
  return {
    resultado: "falha",
    motivo: `A Notaas deu uma resposta inesperada (${status}). Não repita o teste antes de conferir o painel dela.`,
  };
}

function lerObjeto(texto: string): Record<string, unknown> | null {
  try {
    const valor: unknown = JSON.parse(texto);
    return valor && typeof valor === "object" && !Array.isArray(valor)
      ? (valor as Record<string, unknown>)
      : null;
  } catch {
    return null;
  }
}

/** A documentação não fixa o formato dos avisos: pode vir texto, lista ou um
    objeto com o nome de cada campo. */
function frases(valor: unknown): string[] {
  if (typeof valor === "string") return valor.trim() ? [valor.trim()] : [];
  if (Array.isArray(valor)) return valor.flatMap(frases);
  if (valor && typeof valor === "object") {
    return Object.entries(valor).flatMap(([campo, conteudo]) =>
      frases(conteudo).map((frase) => `${campo}: ${frase}`),
    );
  }
  return [];
}
