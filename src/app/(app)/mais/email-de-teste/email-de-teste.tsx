"use client";

import { useState } from "react";
import { Botao } from "@/components/ui/botao";
import { IconeCerto } from "@/components/ui/icones";
import { MensagemErro } from "@/components/ui/mensagens";
import { enviarEmailDeTeste } from "@/servidor/acao-email-de-teste";

type Resultado = Awaited<ReturnType<typeof enviarEmailDeTeste>>;

export function EmailDeTeste() {
  const [ocupado, setOcupado] = useState(false);
  const [resultado, setResultado] = useState<Resultado | null>(null);

  async function enviar() {
    setOcupado(true);
    setResultado(null);
    try {
      setResultado(await enviarEmailDeTeste());
    } catch {
      setResultado({
        enviado: false,
        motivo:
          "Não foi possível confirmar o envio. Veja se o e-mail chegou antes de tentar de novo.",
      });
    }
    setOcupado(false);
  }

  return (
    <>
      <p>
        O Azuv envia um e-mail de verdade com uma nota fictícia. Ele vai só para
        o endereço que você guardou na Vercel, nunca para um cliente.
      </p>
      <Botao ocupado={ocupado} onClick={enviar} className="sm:self-start">
        Enviar para o meu e-mail
      </Botao>
      {resultado?.enviado && (
        <div
          role="status"
          className="rounded-xl bg-suave p-4 text-marca-escuro"
        >
          <p className="flex items-center gap-2 font-semibold">
            <IconeCerto className="size-5" />O Resend aceitou o e-mail
          </p>
          <p className="mt-1">
            Ele deve chegar em alguns minutos. Se não aparecer, olhe no spam.
          </p>
        </div>
      )}
      {resultado && !resultado.enviado && (
        <MensagemErro>{resultado.motivo}</MensagemErro>
      )}
    </>
  );
}
