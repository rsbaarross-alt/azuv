import type { ReactNode } from "react";
import { IconeAlerta } from "./icones";

type Props = { children: ReactNode; className?: string };

export function MensagemErro({ children, className = "" }: Props) {
  return (
    <p
      role="alert"
      className={`rounded-xl bg-erro-fundo p-4 text-erro ${className}`}
    >
      {children}
    </p>
  );
}

export function MensagemAtencao({ children, className = "" }: Props) {
  return (
    <div
      role="status"
      className={`flex gap-3 rounded-xl bg-atencao-fundo p-4 text-atencao ${className}`}
    >
      <IconeAlerta className="size-6" />
      <div className="min-w-0">{children}</div>
    </div>
  );
}
