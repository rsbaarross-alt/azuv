"use client";

import { useCallback } from "react";
import { ResumoNota } from "@/components/notas/resumo-nota";
import { Botao, LinkBotao } from "@/components/ui/botao";
import {
  EstadoCarregando,
  EstadoErro,
  EstadoVazio,
} from "@/components/ui/estados";
import { obterNotaRecebida } from "@/lib/dados";
import { useDados } from "@/lib/usar-dados";

export function DetalheRecebida({ id }: { id: string }) {
  const consulta = useDados(useCallback(() => obterNotaRecebida(id), [id]));

  if (consulta.estado === "carregando") return <EstadoCarregando />;
  if (consulta.estado === "erro") {
    return (
      <EstadoErro
        titulo="Não foi possível abrir esta nota"
        acao={<Botao onClick={consulta.tentarDeNovo}>Tentar de novo</Botao>}
      >
        Nada foi apagado. Tente de novo em alguns instantes.
      </EstadoErro>
    );
  }
  const nota = consulta.dados;
  if (!nota) {
    return (
      <EstadoVazio
        titulo="Nota não encontrada"
        acao={<LinkBotao href="/notas?aba=recebidas">Ver notas</LinkBotao>}
      >
        O endereço pode estar errado, ou a nota está em outro navegador.
      </EstadoVazio>
    );
  }
  return (
    <>
      <ResumoNota nota={nota} papel="Prestador" parte={nota.prestador} />
      <p className="text-secundario">
        Notas recebidas não somam no seu faturamento.
      </p>
    </>
  );
}
