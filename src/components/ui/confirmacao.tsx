"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { Botao } from "./botao";

type Props = {
  titulo: string;
  children: ReactNode;
  confirmar: string;
  ocupado?: boolean;
  erro?: string;
  aoConfirmar: () => void;
  aoFechar: () => void;
};

/** Pergunta antes de uma ação que não dá para desfazer.
    Mostre na tela só enquanto a pergunta estiver aberta. */
export function Confirmacao({
  titulo,
  children,
  confirmar,
  ocupado = false,
  erro,
  aoConfirmar,
  aoFechar,
}: Props) {
  const janela = useRef<HTMLDialogElement>(null);
  const id = useId();

  useEffect(() => {
    const atual = janela.current;
    atual?.showModal();
    return () => atual?.close();
  }, []);

  return (
    <dialog
      ref={janela}
      aria-labelledby={`${id}-titulo`}
      aria-describedby={`${id}-texto`}
      onCancel={(evento) => {
        evento.preventDefault();
        if (!ocupado) aoFechar();
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl bg-painel p-6 text-texto backdrop:bg-texto/50"
    >
      <h2 id={`${id}-titulo`} className="text-2xl">
        {titulo}
      </h2>
      <div id={`${id}-texto`} className="mt-3 text-secundario">
        {children}
      </div>
      {erro && (
        <p role="alert" className="mt-4 rounded-xl bg-erro-fundo p-4 text-erro">
          {erro}
        </p>
      )}
      <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Botao variante="secundario" disabled={ocupado} onClick={aoFechar}>
          Voltar
        </Botao>
        <Botao variante="perigo" ocupado={ocupado} onClick={aoConfirmar}>
          {confirmar}
        </Botao>
      </div>
    </dialog>
  );
}
