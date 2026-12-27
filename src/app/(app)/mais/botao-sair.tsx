"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Botao } from "@/components/ui/botao";
import { IconeSair } from "@/components/ui/icones";
import { sair } from "@/lib/dados";

export function BotaoSair() {
  const router = useRouter();
  const [estado, setEstado] = useState<"parado" | "saindo" | "erro">("parado");

  async function aoSair() {
    setEstado("saindo");
    try {
      await sair();
      router.replace("/");
    } catch {
      setEstado("erro");
    }
  }

  return (
    <div className="flex flex-col gap-3">
      {estado === "erro" && (
        <p role="alert" className="rounded-xl bg-erro-fundo p-4 text-erro">
          Não foi possível sair. Tente de novo.
        </p>
      )}
      <Botao
        variante="secundario"
        ocupado={estado === "saindo"}
        onClick={aoSair}
        className="self-start"
      >
        <IconeSair className="size-5" />
        Sair da demonstração
      </Botao>
    </div>
  );
}
