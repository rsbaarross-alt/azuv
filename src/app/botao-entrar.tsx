"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Botao } from "@/components/ui/botao";
import { entrarNaDemonstracao } from "@/lib/dados";

export function BotaoEntrar() {
  const router = useRouter();
  const [estado, setEstado] = useState<"parado" | "entrando" | "erro">(
    "parado",
  );

  async function entrar() {
    setEstado("entrando");
    try {
      await entrarNaDemonstracao();
      router.push("/inicio");
    } catch {
      setEstado("erro");
    }
  }

  return (
    <div className="mt-8 flex flex-col gap-4">
      {estado === "erro" && (
        <p role="alert" className="rounded-xl bg-erro-fundo p-4 text-erro">
          Não foi possível entrar. Este navegador está bloqueando o
          armazenamento de dados. Saia da navegação anônima e tente de novo.
        </p>
      )}
      <Botao ocupado={estado === "entrando"} onClick={entrar}>
        {estado === "entrando" ? "Entrando" : "Entrar na demonstração"}
      </Botao>
    </div>
  );
}
