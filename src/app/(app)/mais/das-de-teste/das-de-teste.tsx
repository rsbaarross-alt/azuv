"use client";

import { useState } from "react";
import { Botao } from "@/components/ui/botao";
import { IconeCerto } from "@/components/ui/icones";
import { MensagemAtencao, MensagemErro } from "@/components/ui/mensagens";
import { formatarData, formatarMes } from "@/lib/regras/datas";
import { formatarReais } from "@/lib/regras/dinheiro";
import { consultarDasDeTeste } from "@/servidor/acao-das-de-teste";

type Resultado = Awaited<ReturnType<typeof consultarDasDeTeste>>;

export function DasDeTeste() {
  const [ocupado, setOcupado] = useState(false);
  const [resultado, setResultado] = useState<Resultado | null>(null);

  async function buscar() {
    setOcupado(true);
    setResultado(null);
    try {
      setResultado(await consultarDasDeTeste());
    } catch {
      setResultado({
        ok: false,
        motivo: "Não foi possível buscar a guia. Tente de novo.",
      });
    }
    setOcupado(false);
  }

  return (
    <>
      <p>
        O Azuv busca uma guia de exemplo na demonstração oficial do Serpro. A
        empresa é fictícia, e a guia é sempre a mesma, de janeiro de 2019.
      </p>
      <Botao ocupado={ocupado} onClick={buscar} className="sm:self-start">
        Buscar guia de exemplo
      </Botao>
      {resultado?.ok && <Guia {...resultado.guia} />}
      {resultado && !resultado.ok && (
        <MensagemErro>{resultado.motivo}</MensagemErro>
      )}
    </>
  );
}

function Guia(guia: Extract<Resultado, { ok: true }>["guia"]) {
  const linhas = [
    ["Mês", formatarMes(guia.competencia)],
    ["Vencimento", formatarData(guia.vencimento)],
    ["Valor original", formatarReais(guia.principalCentavos)],
    ["Multa", formatarReais(guia.multaCentavos)],
    ["Juros", formatarReais(guia.jurosCentavos)],
  ];
  return (
    <section className="flex flex-col gap-4 rounded-2xl border border-borda bg-painel p-4 sm:p-6">
      <p
        role="status"
        className="flex items-center gap-2 font-semibold text-marca-escuro"
      >
        <IconeCerto className="size-5" />O Serpro respondeu
      </p>
      <div>
        <h2 className="text-secundario">Total da guia de exemplo</h2>
        <p className="font-titulo text-3xl font-semibold">
          {formatarReais(guia.totalCentavos)}
        </p>
      </div>
      <dl className="divide-y divide-borda border-t border-borda">
        {linhas.map(([nome, valor]) => (
          <div key={nome} className="flex justify-between gap-4 py-3">
            <dt className="text-secundario">{nome}</dt>
            <dd className="text-right font-semibold">{valor}</dd>
          </div>
        ))}
      </dl>
      <MensagemAtencao>
        Não pague esta guia. Ela é um exemplo do Serpro, não é sua e não entra
        nas suas obrigações.
      </MensagemAtencao>
    </section>
  );
}
