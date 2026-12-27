"use client";

import { useEffect } from "react";
import { Botao } from "@/components/ui/botao";
import { EstadoErro } from "@/components/ui/estados";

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
    <EstadoErro
      titulo="Esta tela não abriu"
      acao={<Botao onClick={() => retry()}>Tentar de novo</Botao>}
    >
      Seus dados continuam salvos neste navegador.
    </EstadoErro>
  );
}
