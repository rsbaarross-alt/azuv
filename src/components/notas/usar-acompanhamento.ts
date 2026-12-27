"use client";

import { useEffect, useRef } from "react";
import { acompanharNotas } from "@/lib/dados";

/** Enquanto houver nota aguardando, pergunta ao servidor de tempos em
    tempos. Se a internet falhar, tenta de novo na próxima vez. */
export function useAcompanhamento(ativo: boolean, aoMudar: () => void) {
  const avisar = useRef(aoMudar);
  useEffect(() => {
    avisar.current = aoMudar;
  });

  useEffect(() => {
    if (!ativo) return;
    let parado = false;
    let relogio: ReturnType<typeof setTimeout>;
    async function perguntar() {
      try {
        if ((await acompanharNotas()) && !parado) avisar.current();
      } catch {
        // Continua aguardando. A próxima tentativa já está marcada.
      }
      if (!parado) relogio = setTimeout(perguntar, 1500);
    }
    relogio = setTimeout(perguntar, 1500);
    return () => {
      parado = true;
      clearTimeout(relogio);
    };
  }, [ativo]);
}
