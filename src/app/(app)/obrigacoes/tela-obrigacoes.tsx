"use client";

import { useState } from "react";
import { useAvisar } from "@/components/layout/avisos";
import { Botao } from "@/components/ui/botao";
import { EstadoCarregando, EstadoErro } from "@/components/ui/estados";
import { obterObrigacoes } from "@/lib/dados";
import { useDados } from "@/lib/usar-dados";
import { JanelaData, type PedidoDeData } from "./janela-data";
import { ListaDas } from "./lista-das";
import { ListaDeclaracoes } from "./lista-declaracoes";

export type AcoesObrigacoes = {
  /** Abre a pergunta da data antes de marcar como pago ou entregue. */
  pedirData: (pedido: PedidoDeData) => void;
  /** Executa a mudança, atualiza a tela e mostra a mensagem. */
  executar: (mudanca: () => Promise<void>, aviso: string) => Promise<void>;
};

export function TelaObrigacoes({ aba }: { aba: "das" | "declaracao" }) {
  const avisar = useAvisar();
  const consulta = useDados(obterObrigacoes);
  const [pedido, setPedido] = useState<PedidoDeData | null>(null);

  if (consulta.estado === "carregando") return <EstadoCarregando />;
  if (consulta.estado === "erro") {
    return (
      <EstadoErro
        titulo="Não foi possível abrir as obrigações"
        acao={<Botao onClick={consulta.tentarDeNovo}>Tentar de novo</Botao>}
      >
        Nada foi apagado. Tente de novo em alguns instantes.
      </EstadoErro>
    );
  }

  const acoes: AcoesObrigacoes = {
    pedirData: setPedido,
    async executar(mudanca, aviso) {
      await mudanca();
      consulta.trocar(await obterObrigacoes());
      avisar(aviso);
    },
  };

  return (
    <>
      {aba === "das" ? (
        <ListaDas das={consulta.dados.das} acoes={acoes} />
      ) : (
        <ListaDeclaracoes
          declaracoes={consulta.dados.declaracoes}
          acoes={acoes}
        />
      )}
      {pedido && (
        <JanelaData pedido={pedido} aoFechar={() => setPedido(null)} />
      )}
    </>
  );
}
