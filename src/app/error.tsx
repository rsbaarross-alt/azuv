"use client";

import { useEffect } from "react";
import { AvisoDemonstracao } from "@/components/layout/aviso-demonstracao";
import { Botao } from "@/components/ui/botao";
import { EstadoErro } from "@/components/ui/estados";

/** Falha fora das telas do menu, por exemplo na entrada. */
export default function Erro({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <>
      <AvisoDemonstracao />
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 py-10">
        <EstadoErro
          nivel="h1"
          titulo="O Azuv não abriu"
          acao={<Botao onClick={() => retry()}>Tentar de novo</Botao>}
        >
          Seus dados continuam salvos neste navegador.
        </EstadoErro>
      </main>
    </>
  );
}
