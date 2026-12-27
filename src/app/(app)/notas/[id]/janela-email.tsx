"use client";

import { useRef, useState, type FormEvent } from "react";
import { Botao } from "@/components/ui/botao";
import { Campo } from "@/components/ui/campo";
import { Janela } from "@/components/ui/janela";
import { MensagemErro } from "@/components/ui/mensagens";
import { enviarNotaPorEmail, type NotaEmitida } from "@/lib/dados";
import { focarPrimeiroErro } from "@/lib/formulario";
import { emailValido } from "@/lib/regras/empresa";

type Props = {
  nota: NotaEmitida;
  aoFechar: () => void;
  aoEnviar: (nota: NotaEmitida) => void;
};

export function JanelaEmail({ nota, aoFechar, aoEnviar }: Props) {
  const formulario = useRef<HTMLFormElement>(null);
  const [para, setPara] = useState(nota.cliente.email);
  const [situacao, setSituacao] = useState<
    "parado" | "invalido" | "enviando" | "erro"
  >("parado");
  const ocupado = situacao === "enviando";

  async function enviar(evento: FormEvent) {
    evento.preventDefault();
    const endereco = para.trim();
    if (!emailValido(endereco)) {
      setSituacao("invalido");
      focarPrimeiroErro(formulario.current);
      return;
    }
    setSituacao("enviando");
    try {
      aoEnviar(await enviarNotaPorEmail(nota.id, endereco));
    } catch {
      setSituacao("erro");
    }
  }

  return (
    <Janela titulo="Enviar por e-mail" ocupado={ocupado} aoFechar={aoFechar}>
      <form
        ref={formulario}
        noValidate
        onSubmit={enviar}
        className="mt-3 flex flex-col gap-5"
      >
        <p className="text-secundario">
          O envio é simulado: nenhum e-mail sai do Azuv.
        </p>
        <Campo
          rotulo="E-mail do cliente"
          type="email"
          autoComplete="off"
          value={para}
          onChange={(e) => {
            setPara(e.target.value);
            setSituacao("parado");
          }}
          erro={
            situacao === "invalido"
              ? "E-mail inválido. Exemplo: nome@empresa.com.br"
              : undefined
          }
        />
        {situacao === "erro" && (
          <MensagemErro>
            Não foi possível simular o envio. Confira a internet e tente de
            novo.
          </MensagemErro>
        )}
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Botao variante="secundario" disabled={ocupado} onClick={aoFechar}>
            Voltar
          </Botao>
          <Botao type="submit" ocupado={ocupado}>
            Simular envio
          </Botao>
        </div>
      </form>
    </Janela>
  );
}
