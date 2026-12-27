import { LinkBotao } from "@/components/ui/botao";
import { IconeAlerta, IconeCerto } from "@/components/ui/icones";
import type { Resumo } from "@/lib/dados";
import { formatarData, formatarMes, hoje } from "@/lib/regras/datas";
import { formatarReais } from "@/lib/regras/dinheiro";

export function CartaoDas({ proximo, atrasados }: Resumo["das"]) {
  return (
    <section className="flex flex-col gap-4 rounded-2xl border border-borda bg-painel p-4 lg:p-5">
      <div>
        <h2 className="text-lg">Próximo DAS</h2>
        {proximo ? (
          <>
            <p className="mt-1 font-titulo text-3xl font-semibold">
              {proximo.valorCentavos === null
                ? "Valor não informado"
                : formatarReais(proximo.valorCentavos)}
            </p>
            <p className="mt-1 text-secundario">
              {proximo.vencimento === hoje()
                ? "Vence hoje"
                : `Vence em ${formatarData(proximo.vencimento)}`}
              , referente a {formatarMes(proximo.competencia)}
            </p>
          </>
        ) : (
          <p className="mt-2 flex items-center gap-2 text-secundario">
            <IconeCerto className="size-5 text-marca" />
            Nenhum DAS a vencer agora.
          </p>
        )}
      </div>
      {atrasados > 0 && (
        <p className="flex items-center gap-2 rounded-xl bg-erro-fundo p-3 font-semibold text-erro">
          <IconeAlerta className="size-5" />
          {atrasados === 1 ? "1 DAS atrasado" : `${atrasados} DAS atrasados`}
        </p>
      )}
      <LinkBotao href="/obrigacoes" variante="secundario" className="mt-auto">
        Ver obrigações
      </LinkBotao>
    </section>
  );
}
