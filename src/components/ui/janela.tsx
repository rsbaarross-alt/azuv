"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";

type Props = {
  titulo: string;
  children: ReactNode;
  /** Impede fechar enquanto uma ação está em andamento. */
  ocupado?: boolean;
  aoFechar: () => void;
};

/** Janela por cima da tela. Mostre só enquanto ela estiver aberta. */
export function Janela({ titulo, children, ocupado = false, aoFechar }: Props) {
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
      aria-labelledby={id}
      onCancel={(evento) => {
        evento.preventDefault();
        if (!ocupado) aoFechar();
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl bg-painel p-6 text-texto backdrop:bg-texto/50"
    >
      <h2 id={id} className="text-2xl">
        {titulo}
      </h2>
      {children}
    </dialog>
  );
}
