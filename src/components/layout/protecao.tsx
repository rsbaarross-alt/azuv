"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { Botao } from "@/components/ui/botao";
import { EstadoCarregando, EstadoErro } from "@/components/ui/estados";
import { obterSessao } from "@/lib/dados";

/** Só mostra a tela para quem já entrou; os outros voltam para a entrada. */
export function Protecao({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [estado, setEstado] = useState<"carregando" | "pronto" | "erro">(
    "carregando",
  );

  useEffect(() => {
    let cancelado = false;
    obterSessao()
      .then((sessao) => {
        if (cancelado) return;
        if (sessao) setEstado("pronto");
        else router.replace("/");
      })
      .catch(() => {
        if (!cancelado) setEstado("erro");
      });
    return () => {
      cancelado = true;
    };
  }, [router]);

  if (estado === "carregando") return <EstadoCarregando />;
  if (estado === "erro") {
    return (
      <EstadoErro
        titulo="Não foi possível abrir seus dados"
        acao={
          <Botao onClick={() => window.location.reload()}>
            Tentar de novo
          </Botao>
        }
      >
        Este navegador pode estar bloqueando o armazenamento de dados. Saia da
        navegação anônima ou libere os dados do site.
      </EstadoErro>
    );
  }
  return children;
}
