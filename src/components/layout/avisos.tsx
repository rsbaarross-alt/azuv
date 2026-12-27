"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { IconeCerto } from "@/components/ui/icones";

const Contexto = createContext<(texto: string) => void>(() => {});

/** Mostra uma mensagem de sucesso que continua visível ao trocar de tela. */
export const useAvisar = () => useContext(Contexto);

export function ProvedorAvisos({ children }: { children: ReactNode }) {
  const [aviso, setAviso] = useState<{ texto: string } | null>(null);
  const avisar = useCallback((texto: string) => setAviso({ texto }), []);

  useEffect(() => {
    if (!aviso) return;
    const relogio = setTimeout(() => setAviso(null), 5000);
    return () => clearTimeout(relogio);
  }, [aviso]);

  return (
    <Contexto value={avisar}>
      {children}
      <div
        role="status"
        className="pointer-events-none fixed inset-x-4 top-[calc(3rem+env(safe-area-inset-top))] z-20 flex justify-center lg:top-auto lg:bottom-8 lg:left-64"
      >
        {aviso && (
          <p className="flex items-center gap-2 rounded-xl bg-texto px-5 py-3.5 font-semibold text-painel shadow-lg">
            <IconeCerto className="size-5 text-certo-claro" />
            {aviso.texto}
          </p>
        )}
      </div>
    </Contexto>
  );
}
