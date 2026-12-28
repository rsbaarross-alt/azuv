"use client";

import { useEffect, useId, useRef, useState } from "react";
import { procurar } from "@/lib/regras/busca";
import { Campo } from "./campo";

type Item = { codigo: string; nome: string };

type Props<T extends Item> = {
  rotulo: string;
  itens: T[];
  escolhido: T | undefined;
  aoEscolher: (item: T) => void;
  ajuda?: string;
  erro?: string;
  /** Como mostrar o código. Sem isto, só o nome aparece. */
  formatarCodigo?: (codigo: string) => string;
};

const MAXIMO = 8;

/** Escolha em uma lista grande demais para mostrar inteira: a pessoa escreve
    parte do nome e toca no resultado. */
export function EscolherNaLista<T extends Item>({
  rotulo,
  itens,
  escolhido,
  aoEscolher,
  ajuda,
  erro,
  formatarCodigo,
}: Props<T>) {
  const id = useId();
  const caixa = useRef<HTMLDivElement>(null);
  const [trocando, setTrocando] = useState(false);
  const [busca, setBusca] = useState("");
  const procurando = !escolhido || trocando;

  // O botão tocado some da tela, então o foco vai para o que o substituiu.
  const antes = useRef(procurando);
  useEffect(() => {
    if (antes.current === procurando) return;
    antes.current = procurando;
    caixa.current
      ?.querySelector<HTMLElement>(procurando ? "input" : "button")
      ?.focus();
  }, [procurando]);

  if (!procurando) {
    return (
      <div
        ref={caixa}
        role="group"
        aria-labelledby={id}
        className="flex min-w-0 flex-col gap-1.5"
      >
        <p id={id} className="font-semibold">
          {rotulo}
        </p>
        <div
          className={`flex min-h-12 items-center gap-3 rounded-xl border bg-painel py-1 pr-1 pl-4 ${
            erro ? "border-erro" : "border-secundario/80"
          }`}
        >
          <p className="min-w-0 flex-1 py-1.5 break-words">
            {escolhido.nome}
            {formatarCodigo && (
              <span className="block text-sm text-secundario">
                Código {formatarCodigo(escolhido.codigo)}
              </span>
            )}
          </p>
          <button
            type="button"
            aria-label={`Trocar ${rotulo.toLowerCase()}`}
            aria-describedby={erro ? `${id}-erro` : undefined}
            onClick={() => {
              setBusca("");
              setTrocando(true);
            }}
            className="min-h-11 shrink-0 rounded-lg px-3 font-semibold text-marca hover:bg-suave"
          >
            Trocar
          </button>
        </div>
        {erro && (
          <p
            id={`${id}-erro`}
            role="alert"
            className="text-sm font-medium text-erro"
          >
            {erro}
          </p>
        )}
      </div>
    );
  }

  const achados = procurar(itens, busca);
  const procurou = busca.trim().length >= 2;
  return (
    <div ref={caixa} className="flex min-w-0 flex-col gap-3">
      <Campo
        rotulo={rotulo}
        type="search"
        autoComplete="off"
        value={busca}
        onChange={(e) => setBusca(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") e.preventDefault();
        }}
        ajuda={ajuda}
        // O erro da escolha atual não vale para a que está sendo procurada.
        erro={escolhido ? undefined : erro}
      />
      <p role="status" className="text-sm text-secundario empty:hidden">
        {!procurou
          ? ""
          : achados.length === 0
            ? "Nada encontrado. Tente outra palavra."
            : achados.length > MAXIMO
              ? `Mostrando ${MAXIMO} de ${achados.length}. Escreva mais para achar o seu.`
              : achados.length === 1
                ? "1 resultado"
                : `${achados.length} resultados`}
      </p>
      {achados.length > 0 && (
        <ul
          aria-label={`Resultados para ${rotulo.toLowerCase()}`}
          className="divide-y divide-borda overflow-hidden rounded-xl border border-borda bg-painel"
        >
          {achados.slice(0, MAXIMO).map((item) => (
            <li key={item.codigo}>
              <button
                type="button"
                onClick={() => {
                  aoEscolher(item);
                  setTrocando(false);
                }}
                className="min-h-12 w-full px-4 py-3 text-left break-words -outline-offset-3 hover:bg-suave"
              >
                {item.nome}
                {formatarCodigo && (
                  <span className="block text-sm text-secundario">
                    Código {formatarCodigo(item.codigo)}
                  </span>
                )}
              </button>
            </li>
          ))}
        </ul>
      )}
      {escolhido && (
        <button
          type="button"
          onClick={() => setTrocando(false)}
          className="min-h-11 self-start rounded-lg px-3 font-semibold text-marca hover:bg-suave"
        >
          Manter o atual
        </button>
      )}
    </div>
  );
}
