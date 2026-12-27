import Link from "next/link";
import { Botao } from "@/components/ui/botao";
import { EstadoSucesso, EstadoVazio } from "@/components/ui/estados";
import { IconeObrigacoes } from "@/components/ui/icones";
import { MensagemAtencao } from "@/components/ui/mensagens";
import { desmarcarDasPago, marcarDasPago } from "@/lib/dados";
import { anoDe, formatarData, formatarMes, hoje } from "@/lib/regras/datas";
import { formatarReais } from "@/lib/regras/dinheiro";
import type { Das } from "@/lib/regras/obrigacoes";
import { BotaoDesfazer, Cartao } from "./cartao";
import type { AcoesObrigacoes } from "./tela-obrigacoes";

const etiquetas = {
  pago: { nome: "Pago", cor: "certo" },
  "a-vencer": { nome: "A vencer", cor: "atencao" },
  atrasado: { nome: "Atrasado", cor: "erro" },
} as const;

function valorDoDas({ competencia, valorCentavos }: Das) {
  if (valorCentavos !== null) return formatarReais(valorCentavos);
  return (
    <Link
      href="/mais/empresa"
      className="inline-flex min-h-11 items-center text-base text-marca underline"
    >
      Informar o valor de {anoDe(competencia)}
    </Link>
  );
}

export function ListaDas({
  das,
  acoes,
}: {
  das: Das[];
  acoes: AcoesObrigacoes;
}) {
  if (das.length === 0) {
    return (
      <EstadoVazio
        icone={<IconeObrigacoes className="size-7" />}
        titulo="Nenhum DAS por enquanto"
      >
        Confira a data de abertura em Dados da empresa.
      </EstadoVazio>
    );
  }
  const abertos = das.filter((item) => item.situacao !== "pago");
  const pagos = das.filter((item) => item.situacao === "pago").reverse();
  const atrasados = abertos.filter((item) => item.situacao === "atrasado");

  const marcar = (item: Das) => {
    const mes = formatarMes(item.competencia);
    acoes.pedirData({
      titulo: "Marcar DAS como pago",
      texto: `DAS de ${mes}. É só uma anotação: o Azuv não faz o pagamento.`,
      rotulo: "Data do pagamento",
      confirmar: "Marcar como pago",
      aoConfirmar: (data) =>
        acoes.executar(
          () => marcarDasPago(item.competencia, data),
          "DAS marcado como pago",
        ),
    });
  };

  return (
    <>
      {atrasados.length > 0 && (
        <MensagemAtencao>
          <p className="font-semibold">
            {atrasados.length === 1
              ? "Você tem 1 DAS atrasado."
              : `Você tem ${atrasados.length} DAS atrasados.`}
          </p>
          <p className="mt-1">
            O valor real aumenta com multa e juros. Para pagar, gere uma nova
            guia no PGMEI, no Portal do Simples Nacional.
          </p>
        </MensagemAtencao>
      )}

      <section className="flex flex-col gap-3">
        <h2 className="text-xl">Para pagar</h2>
        {abertos.length === 0 ? (
          <EstadoSucesso titulo="Tudo pago até aqui">
            O próximo DAS aparece no começo do mês que vem.
          </EstadoSucesso>
        ) : (
          <ul className="flex flex-col gap-3">
            {abertos.map((item, i) => (
              <Cartao
                key={item.competencia}
                titulo={formatarMes(item.competencia)}
                etiqueta={etiquetas[item.situacao]}
                valor={valorDoDas(item)}
                acao={
                  <Botao
                    variante={i === 0 ? "principal" : "secundario"}
                    aria-label={`Marcar como pago o DAS de ${formatarMes(item.competencia)}`}
                    className="w-full"
                    onClick={() => marcar(item)}
                  >
                    Marcar como pago
                  </Botao>
                }
              >
                {item.situacao === "atrasado" ? "Venceu" : "Vence"}{" "}
                {item.vencimento === hoje()
                  ? "hoje"
                  : `em ${formatarData(item.vencimento)}`}
              </Cartao>
            ))}
          </ul>
        )}
        <p className="text-secundario">
          O DAS vence no dia 20 do mês seguinte ou no próximo dia com expediente
          bancário. Um feriado da sua cidade pode mudar a data.
        </p>
      </section>

      {pagos.length > 0 && (
        <section className="flex flex-col gap-3">
          <h2 className="text-xl">Pagos</h2>
          <ul className="flex flex-col gap-3">
            {pagos.map((item) => (
              <Cartao
                key={item.competencia}
                titulo={formatarMes(item.competencia)}
                etiqueta={etiquetas.pago}
                valor={valorDoDas(item)}
                acao={
                  <BotaoDesfazer
                    descricao={`Desfazer pagamento de ${formatarMes(item.competencia)}`}
                    aoDesfazer={() =>
                      acoes.executar(
                        () => desmarcarDasPago(item.competencia),
                        "Marcação desfeita",
                      )
                    }
                  />
                }
              >
                Pago em {formatarData(item.pagoEm ?? item.vencimento)}
              </Cartao>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
