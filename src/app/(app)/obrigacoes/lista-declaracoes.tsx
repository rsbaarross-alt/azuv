import { Botao } from "@/components/ui/botao";
import { EstadoVazio } from "@/components/ui/estados";
import { IconeObrigacoes } from "@/components/ui/icones";
import {
  desmarcarDeclaracaoEntregue,
  marcarDeclaracaoEntregue,
  type Obrigacoes,
} from "@/lib/dados";
import { formatarData } from "@/lib/regras/datas";
import { formatarReais } from "@/lib/regras/dinheiro";
import { BotaoDesfazer, Cartao } from "./cartao";
import type { AcoesObrigacoes } from "./tela-obrigacoes";

type Item = Obrigacoes["declaracoes"][number];

const etiquetas = {
  "em-andamento": { nome: "Ano em andamento", cor: "neutro" },
  "a-entregar": { nome: "A entregar", cor: "atencao" },
  atrasada: { nome: "Atrasada", cor: "erro" },
  entregue: { nome: "Entregue", cor: "certo" },
} as const;

export function ListaDeclaracoes({
  declaracoes,
  acoes,
}: {
  declaracoes: Item[];
  acoes: AcoesObrigacoes;
}) {
  if (declaracoes.length === 0) {
    return (
      <EstadoVazio
        icone={<IconeObrigacoes className="size-7" />}
        titulo="Nenhuma declaração por enquanto"
      >
        Confira a data de abertura em Dados da empresa.
      </EstadoVazio>
    );
  }

  const marcar = ({ ano }: Item) =>
    acoes.pedirData({
      titulo: "Marcar declaração como entregue",
      texto: `Declaração de ${ano}. É só uma anotação: o Azuv não envia a declaração.`,
      rotulo: "Data da entrega",
      confirmar: "Marcar como entregue",
      aoConfirmar: (data) =>
        acoes.executar(
          () => marcarDeclaracaoEntregue(ano, data),
          "Declaração marcada como entregue",
        ),
    });

  function acaoDe(item: Item) {
    if (item.situacao === "em-andamento") return undefined;
    if (item.situacao === "entregue") {
      return (
        <BotaoDesfazer
          descricao={`Desfazer entrega da declaração de ${item.ano}`}
          aoDesfazer={() =>
            acoes.executar(
              () => desmarcarDeclaracaoEntregue(item.ano),
              "Marcação desfeita",
            )
          }
        />
      );
    }
    return (
      <Botao
        className="w-full"
        aria-label={`Marcar como entregue a declaração de ${item.ano}`}
        onClick={() => marcar(item)}
      >
        Marcar como entregue
      </Botao>
    );
  }

  return (
    <>
      <h2 className="text-xl">Declarações por ano</h2>
      <ul className="-mt-3 flex flex-col gap-3">
        {declaracoes.map((item) => (
          <Cartao
            key={item.ano}
            titulo={`Declaração de ${item.ano}`}
            etiqueta={etiquetas[item.situacao]}
            valor={formatarReais(item.faturadoCentavos)}
            acao={acaoDe(item)}
          >
            <p>Faturamento registrado no Azuv</p>
            <p>
              {item.situacao === "entregue" && item.entregueEm
                ? `Entregue em ${formatarData(item.entregueEm)}`
                : `Prazo: ${formatarData(item.prazo)}`}
            </p>
          </Cartao>
        ))}
      </ul>
      <p className="text-secundario">
        A declaração anual (DASN-Simei) informa o faturamento do ano anterior. É
        obrigatória mesmo sem faturamento, e o prazo não muda em fim de semana
        ou feriado. Confira os valores antes de declarar no Portal do Simples
        Nacional.
      </p>
      <p className="text-secundario">
        Para vendas a partir de 1º/1/2027, ela também pode servir como documento
        fiscal do que você vendeu sem nota para pessoa física.
      </p>
    </>
  );
}
