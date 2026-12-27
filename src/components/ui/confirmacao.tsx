"use client";

import type { ReactNode } from "react";
import { Botao } from "./botao";
import { MensagemErro } from "./mensagens";
import { Janela } from "./janela";

type Props = {
  titulo: string;
  children: ReactNode;
  confirmar: string;
  ocupado?: boolean;
  erro?: string;
  aoConfirmar: () => void;
  aoFechar: () => void;
};

/** Pergunta antes de uma ação que não dá para desfazer. */
export function Confirmacao({
  titulo,
  children,
  confirmar,
  ocupado = false,
  erro,
  aoConfirmar,
  aoFechar,
}: Props) {
  return (
    <Janela titulo={titulo} ocupado={ocupado} aoFechar={aoFechar}>
      <div className="mt-3 text-secundario">{children}</div>
      {erro && <MensagemErro className="mt-4">{erro}</MensagemErro>}
      <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Botao variante="secundario" disabled={ocupado} onClick={aoFechar}>
          Voltar
        </Botao>
        <Botao variante="perigo" ocupado={ocupado} onClick={aoConfirmar}>
          {confirmar}
        </Botao>
      </div>
    </Janela>
  );
}
