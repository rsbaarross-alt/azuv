import "server-only";
import { formatarReais } from "../lib/regras/dinheiro";
import { emailValido } from "../lib/regras/empresa";
import { formatarCodigoServico } from "../lib/regras/nota";
import { notaDoEmail } from "../lib/dados/exemplos";

/* E-mail de verdade, pelo Resend, só para testar. Leva sempre a mesma nota
   fictícia e vai sempre para o endereço guardado em EMAIL_DE_TESTE.
   Nunca funciona no site público, mesmo que as variáveis sejam postas lá por
   engano: a versão de teste fica protegida pelo login da Vercel. */

const ENDERECO = "https://api.resend.com/emails";
/** Remetente do próprio Resend, que só entrega ao dono da conta. */
const REMETENTE = "Azuv <onboarding@resend.dev>";
const ESPERA_MAXIMA_MS = 15_000;

export type Envio = { enviado: true } | { enviado: false; motivo: string };

function configuracao(): { chave: string; para: string } | null {
  if (process.env.VERCEL_ENV === "production") return null;
  const chave = process.env.RESEND_API_KEY?.trim();
  const para = process.env.EMAIL_DE_TESTE?.trim();
  return chave && para && emailValido(para) ? { chave, para } : null;
}

export const emailDeTesteLigado = () => configuracao() !== null;

export async function mandarEmailDeTeste(): Promise<Envio> {
  const atual = configuracao();
  if (!atual) throw new Error("E-mail de teste desligado");
  try {
    const resposta = await fetch(ENDERECO, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${atual.chave}`,
      },
      body: JSON.stringify({
        from: REMETENTE,
        to: [atual.para],
        ...montarMensagem(),
      }),
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(ESPERA_MAXIMA_MS),
    });
    return resposta.ok
      ? { enviado: true }
      : { enviado: false, motivo: motivoDaFalha(resposta.status) };
  } catch {
    // Pode ter saído mesmo assim, se só a resposta se perdeu.
    return {
      enviado: false,
      motivo:
        "O Resend não respondeu. Veja se o e-mail chegou antes de tentar de novo.",
    };
  }
}

function motivoDaFalha(status: number): string {
  if (status === 401) {
    return "O Resend não aceitou a chave. Confira se ela foi copiada inteira e se continua ativa.";
  }
  if (status === 403) {
    return "O Resend não autorizou o envio. O endereço guardado precisa ser o mesmo da sua conta no Resend, e a chave precisa estar ativa.";
  }
  if (status === 429) {
    return "O limite de envios do Resend foi atingido. Tente de novo mais tarde.";
  }
  if (status >= 500) {
    return "O Resend está com problemas. Tente de novo em alguns minutos.";
  }
  return `O Resend recusou o e-mail (erro ${status}).`;
}

const escapar = (texto: string) =>
  texto.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export function montarMensagem() {
  const { cliente, servico, descricao, valorCentavos } = notaDoEmail;
  const titulo = "Nota de demonstração do Azuv";
  const aviso = "Este é um teste. A nota é fictícia e não tem valor fiscal.";
  const linhas = [
    ["Cliente", cliente.nome],
    ["Serviço", descricao],
    ["Código", formatarCodigoServico(servico.codigo)],
    ["Valor", formatarReais(valorCentavos)],
  ];
  const tabela = linhas
    .map(
      ([nome, valor]) =>
        `<tr><td style="padding:8px 16px 8px 0;color:#55637D">${escapar(nome)}</td><td style="padding:8px 0;font-weight:bold">${escapar(valor)}</td></tr>`,
    )
    .join("");
  return {
    subject: `[Teste] ${titulo}`,
    text: [
      titulo,
      aviso,
      linhas.map(([nome, valor]) => `${nome}: ${valor}`).join("\n"),
    ].join("\n\n"),
    html: `<!doctype html><html lang="pt-BR"><body style="margin:0;padding:24px;background:#F6F9FF;color:#101F3D;font-family:Arial,sans-serif;font-size:16px;line-height:1.5"><div style="max-width:480px;margin:0 auto;padding:24px;background:#FFFFFF;border:1px solid #DAE2F0;border-radius:16px"><h1 style="margin:0 0 16px;font-size:22px">${titulo}</h1><p style="margin:0 0 16px;padding:12px 16px;background:#FFF1D6;color:#8A5200;border-radius:12px">${aviso}</p><table role="presentation" style="border-collapse:collapse">${tabela}</table></div></body></html>`,
  };
}
