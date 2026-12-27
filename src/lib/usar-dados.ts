"use client";

import { useCallback, useEffect, useState } from "react";

type Estado<T> =
  | { estado: "carregando" }
  | { estado: "erro" }
  | { estado: "pronto"; dados: T };

/** Busca dados para uma tela e controla carregando, erro e pronto.
    Passe uma função fixa, como as de "@/lib/dados". */
export function useDados<T>(buscar: () => Promise<T>) {
  const [resultado, setResultado] = useState<Estado<T>>({
    estado: "carregando",
  });
  const [tentativa, setTentativa] = useState(0);

  useEffect(() => {
    let cancelado = false;
    buscar()
      .then((dados) => {
        if (!cancelado) setResultado({ estado: "pronto", dados });
      })
      .catch(() => {
        if (!cancelado) setResultado({ estado: "erro" });
      });
    return () => {
      cancelado = true;
    };
  }, [buscar, tentativa]);

  const tentarDeNovo = useCallback(() => {
    setResultado({ estado: "carregando" });
    setTentativa((n) => n + 1);
  }, []);

  /** Troca os dados na tela sem passar por "carregando". */
  const trocar = useCallback(
    (dados: T) => setResultado({ estado: "pronto", dados }),
    [],
  );

  return { ...resultado, tentarDeNovo, trocar };
}
