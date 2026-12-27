"use client";

import Link from "next/link";
import { Botao, LinkBotao } from "@/components/ui/botao";
import {
  EstadoCarregando,
  EstadoErro,
  EstadoVazio,
} from "@/components/ui/estados";
import { IconeAvancar, IconeVendas } from "@/components/ui/icones";
import { listarVendas } from "@/lib/dados";
import { anoDe, formatarData, hoje } from "@/lib/regras/datas";
import { formatarReais } from "@/lib/regras/dinheiro";
import { calcularFaturamento } from "@/lib/regras/faturamento";
import { regraDaVendaSemNota } from "@/lib/regras/venda";
import { useDados } from "@/lib/usar-dados";

export function ListaVendas() {
  const consulta = useDados(listarVendas);

  if (consulta.estado === "carregando") return <EstadoCarregando />;
  if (consulta.estado === "erro") {
    return (
      <EstadoErro
        titulo="Não foi possível abrir as vendas"
        acao={<Botao onClick={consulta.tentarDeNovo}>Tentar de novo</Botao>}
      >
        Nada foi apagado. Tente de novo em alguns instantes.
      </EstadoErro>
    );
  }

  const nova = (
    <LinkBotao href="/mais/vendas/nova" className="lg:self-start">
      Nova venda
    </LinkBotao>
  );
  const vendas = consulta.dados;
  if (vendas.length === 0) {
    return (
      <EstadoVazio
        icone={<IconeVendas className="size-7" />}
        titulo="Nenhuma venda registrada"
        acao={nova}
      >
        Registre aqui o que você vendeu sem nota. Também conta no seu limite.
      </EstadoVazio>
    );
  }

  const ano = anoDe(hoje());
  return (
    <>
      {nova}
      <div>
        <p className="text-secundario">Total sem nota em {ano}</p>
        <p className="font-titulo text-3xl font-semibold">
          {formatarReais(calcularFaturamento([], vendas, ano))}
        </p>
      </div>
      <ul className="divide-y divide-borda overflow-hidden rounded-2xl border border-borda bg-painel">
        {vendas.map((venda) => (
          <li key={venda.id}>
            <Link
              href={`/mais/vendas/${venda.id}`}
              className="flex min-h-16 items-center gap-3 p-4 -outline-offset-3 hover:bg-suave"
            >
              <span className="min-w-0 flex-1">
                <span className="line-clamp-2 font-semibold break-words">
                  {venda.descricao}
                </span>
                <span className="block text-secundario">
                  {formatarData(venda.data)}
                </span>
              </span>
              <span className="shrink-0 font-titulo text-lg font-semibold">
                {formatarReais(venda.valorCentavos)}
              </span>
              <IconeAvancar className="size-5 text-secundario" />
            </Link>
          </li>
        ))}
      </ul>
      <p className="text-secundario">{regraDaVendaSemNota(hoje())}</p>
    </>
  );
}
