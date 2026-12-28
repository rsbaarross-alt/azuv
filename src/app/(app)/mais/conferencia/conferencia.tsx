"use client";

import { useState } from "react";
import { Botao } from "@/components/ui/botao";
import { IconeCerto } from "@/components/ui/icones";
import { MensagemErro } from "@/components/ui/mensagens";
import { notaDaConferencia as nota } from "@/lib/dados/exemplos";
import { formatarReais } from "@/lib/regras/dinheiro";
import { formatarDocumento } from "@/lib/regras/documentos";
import { formatarCodigoServico } from "@/lib/regras/nota";
import { conferirNotaDeExemplo } from "@/servidor/conferencia";

type Resultado = Awaited<ReturnType<typeof conferirNotaDeExemplo>>;

export function Conferencia() {
  const [ocupado, setOcupado] = useState(false);
  const [resultado, setResultado] = useState<Resultado | null>(null);

  async function conferir() {
    setOcupado(true);
    setResultado(null);
    try {
      setResultado(await conferirNotaDeExemplo());
    } catch {
      setResultado({
        resultado: "falha",
        motivo: "Não foi possível conferir. Veja a internet e tente de novo.",
      });
    }
    setOcupado(false);
  }

  return (
    <>
      <p>
        O Azuv envia esta nota fictícia, e a Notaas responde se o preenchimento
        está certo. Nenhuma nota é emitida.
      </p>
      <dl className="divide-y divide-borda rounded-2xl border border-borda bg-painel px-4 lg:px-6">
        <Dado nome="Cliente">
          {nota.cliente.nome}, {formatarDocumento(nota.cliente.documento)}
        </Dado>
        <Dado nome="Serviço">
          {nota.descricao}, código {formatarCodigoServico(nota.servico.codigo)}
        </Dado>
        <Dado nome="Valor">{formatarReais(nota.valorCentavos)}</Dado>
      </dl>
      <Botao ocupado={ocupado} onClick={conferir} className="sm:self-start">
        Conferir nota fictícia
      </Botao>

      {resultado?.resultado === "falha" && (
        <MensagemErro>{resultado.motivo}</MensagemErro>
      )}
      {resultado?.resultado === "aprovada" && (
        <div
          role="status"
          className="rounded-xl bg-suave p-4 text-marca-escuro"
        >
          <p className="flex items-center gap-2 font-semibold">
            <IconeCerto className="size-5" />
            Preenchimento aprovado. Nada foi emitido.
          </p>
          <Lista itens={resultado.avisos} />
        </div>
      )}
      {resultado?.resultado === "recusada" && (
        <div role="alert" className="rounded-xl bg-erro-fundo p-4 text-erro">
          <p className="font-semibold">A Notaas pediu correções</p>
          <Lista itens={resultado.motivos} />
        </div>
      )}
      {resultado && resultado.resultado !== "falha" && (
        <details className="rounded-2xl border border-borda bg-painel p-4">
          <summary className="flex min-h-11 cursor-pointer items-center font-semibold text-marca">
            Ver resposta completa
          </summary>
          <p className="mt-2 text-sm break-words whitespace-pre-wrap text-secundario">
            {resultado.resposta}
          </p>
        </details>
      )}
    </>
  );
}

function Dado({ nome, children }: { nome: string; children: React.ReactNode }) {
  return (
    <div className="py-4">
      <dt className="text-secundario">{nome}</dt>
      <dd className="font-semibold break-words">{children}</dd>
    </div>
  );
}

function Lista({ itens }: { itens: string[] }) {
  if (itens.length === 0) return null;
  return (
    <ul className="mt-2 list-disc space-y-1 pl-5 break-words">
      {itens.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}
