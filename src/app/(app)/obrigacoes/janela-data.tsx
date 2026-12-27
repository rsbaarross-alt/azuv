"use client";

import { useRef, useState, type FormEvent } from "react";
import { Botao } from "@/components/ui/botao";
import { Campo } from "@/components/ui/campo";
import { Janela } from "@/components/ui/janela";
import { MensagemErro } from "@/components/ui/mensagens";
import { focarPrimeiroErro } from "@/lib/formulario";
import { dataValida, hoje } from "@/lib/regras/datas";

export type PedidoDeData = {
  titulo: string;
  texto: string;
  rotulo: string;
  confirmar: string;
  aoConfirmar: (data: string) => Promise<void>;
};

export function JanelaData({
  pedido,
  aoFechar,
}: {
  pedido: PedidoDeData;
  aoFechar: () => void;
}) {
  const formulario = useRef<HTMLFormElement>(null);
  const [data, setData] = useState(hoje());
  const [situacao, setSituacao] = useState<
    "parado" | "invalida" | "salvando" | "erro"
  >("parado");
  const ocupado = situacao === "salvando";

  async function confirmar(evento: FormEvent) {
    evento.preventDefault();
    if (!dataValida(data) || data > hoje()) {
      setSituacao("invalida");
      focarPrimeiroErro(formulario.current);
      return;
    }
    setSituacao("salvando");
    try {
      await pedido.aoConfirmar(data);
      aoFechar();
    } catch {
      setSituacao("erro");
    }
  }

  return (
    <Janela titulo={pedido.titulo} ocupado={ocupado} aoFechar={aoFechar}>
      <form
        ref={formulario}
        noValidate
        onSubmit={confirmar}
        className="mt-3 flex flex-col gap-5"
      >
        <p className="text-secundario">{pedido.texto}</p>
        <Campo
          rotulo={pedido.rotulo}
          type="date"
          max={hoje()}
          value={data}
          onChange={(e) => {
            setData(e.target.value);
            setSituacao("parado");
          }}
          erro={
            situacao === "invalida"
              ? "Informe uma data de hoje ou anterior."
              : undefined
          }
        />
        {situacao === "erro" && (
          <MensagemErro>Não foi possível salvar. Tente de novo.</MensagemErro>
        )}
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Botao variante="secundario" disabled={ocupado} onClick={aoFechar}>
            Voltar
          </Botao>
          <Botao type="submit" ocupado={ocupado}>
            {pedido.confirmar}
          </Botao>
        </div>
      </form>
    </Janela>
  );
}
