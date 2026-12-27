"use client";

import { useState, type ReactNode } from "react";
import { Botao } from "@/components/ui/botao";
import { MensagemErro } from "@/components/ui/mensagens";

const cores = {
  atencao: "bg-atencao-fundo text-atencao",
  erro: "bg-erro-fundo text-erro",
  certo: "bg-suave text-marca-escuro",
  neutro: "bg-fundo text-secundario",
};

type Props = {
  titulo: string;
  etiqueta: { nome: string; cor: keyof typeof cores };
  valor: ReactNode;
  children: ReactNode;
  acao?: ReactNode;
};

/** Um DAS ou uma declaração. */
export function Cartao({ titulo, etiqueta, valor, children, acao }: Props) {
  return (
    <li className="flex flex-col gap-4 rounded-2xl border border-borda bg-painel p-4 sm:flex-row sm:items-center sm:justify-between lg:p-5">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <h3 className="text-lg first-letter:uppercase">{titulo}</h3>
          <span
            className={`rounded-lg px-2.5 py-1 text-sm font-semibold ${cores[etiqueta.cor]}`}
          >
            {etiqueta.nome}
          </span>
        </div>
        <p className="mt-1 font-titulo text-2xl font-semibold">{valor}</p>
        <div className="mt-1 text-secundario">{children}</div>
      </div>
      {acao && <div className="shrink-0">{acao}</div>}
    </li>
  );
}

/** Desfaz uma marcação. Se falhar, avisa e deixa tentar de novo. */
export function BotaoDesfazer({
  descricao,
  aoDesfazer,
}: {
  /** Para leitores de tela: "Desfazer pagamento de março de 2026". */
  descricao: string;
  aoDesfazer: () => Promise<void>;
}) {
  const [situacao, setSituacao] = useState<"parado" | "salvando" | "erro">(
    "parado",
  );
  return (
    <div className="flex flex-col gap-2">
      <Botao
        variante="secundario"
        aria-label={descricao}
        ocupado={situacao === "salvando"}
        className="w-full"
        onClick={async () => {
          setSituacao("salvando");
          try {
            await aoDesfazer();
            setSituacao("parado");
          } catch {
            setSituacao("erro");
          }
        }}
      >
        Desfazer
      </Botao>
      {situacao === "erro" && (
        <MensagemErro>Não foi possível desfazer. Tente de novo.</MensagemErro>
      )}
    </div>
  );
}
