import type { ReactNode } from "react";
import { IconeAlerta, IconeCerto, IconeInfo } from "./icones";

/* Os quatro estados que toda tela do Azuv precisa ter:
   vazio, carregando, erro e sucesso. */

type EstadoProps = {
  titulo: string;
  children?: ReactNode;
  /** Botão ou link com o próximo passo. */
  acao?: ReactNode;
};

function Quadro({
  icone,
  cor,
  titulo,
  children,
  acao,
  role,
}: EstadoProps & { icone: ReactNode; cor: string; role?: "alert" | "status" }) {
  return (
    <div
      role={role}
      className="flex flex-col items-center rounded-2xl border border-borda bg-painel px-5 py-10 text-center"
    >
      <span
        className={`mb-4 flex size-14 items-center justify-center rounded-2xl ${cor}`}
      >
        {icone}
      </span>
      <h2 className="text-xl">{titulo}</h2>
      {children && (
        <div className="mt-2 max-w-sm text-secundario">{children}</div>
      )}
      {acao && <div className="mt-6">{acao}</div>}
    </div>
  );
}

export function EstadoVazio({
  icone,
  ...resto
}: EstadoProps & { icone?: ReactNode }) {
  return (
    <Quadro
      icone={icone ?? <IconeInfo className="size-7" />}
      cor="bg-suave text-marca"
      {...resto}
    />
  );
}

export function EstadoErro(props: EstadoProps) {
  return (
    <Quadro
      role="alert"
      icone={<IconeAlerta className="size-7" />}
      cor="bg-erro-fundo text-erro"
      {...props}
    />
  );
}

export function EstadoSucesso(props: EstadoProps) {
  return (
    <Quadro
      role="status"
      icone={<IconeCerto className="size-7" />}
      cor="bg-suave text-marca"
      {...props}
    />
  );
}

export function EstadoCarregando({ texto = "Carregando" }: { texto?: string }) {
  return (
    <div role="status" className="flex flex-col gap-4">
      <span className="sr-only">{texto}</span>
      <div className="h-9 w-40 animate-pulse rounded-lg bg-suave" />
      <div className="h-36 animate-pulse rounded-2xl bg-suave" />
      <div className="h-36 animate-pulse rounded-2xl bg-suave" />
    </div>
  );
}
