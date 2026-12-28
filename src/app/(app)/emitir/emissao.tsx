"use client";

import { useSearchParams } from "next/navigation";
import { useCallback } from "react";
import { Botao, LinkBotao } from "@/components/ui/botao";
import {
  EstadoCarregando,
  EstadoErro,
  EstadoVazio,
} from "@/components/ui/estados";
import { IconeEmpresa } from "@/components/ui/icones";
import {
  listarClientes,
  listarNotasEmitidas,
  listarServicos,
  obterConfiguracao,
  obterSituacaoDoLimite,
} from "@/lib/dados";
import { useDados } from "@/lib/usar-dados";
import { Passos } from "./passos";

async function buscarTudo(corrigirId: string | null) {
  const [clientes, limite, servicos, notas, { empresa }] = await Promise.all([
    listarClientes(),
    obterSituacaoDoLimite(),
    listarServicos(),
    listarNotasEmitidas(),
    obterConfiguracao(),
  ]);
  return {
    corrigirId,
    temCidade: empresa.codigoMunicipio !== "",
    passos: {
      clientes,
      limite,
      servicos,
      servicoAnterior: notas.find((nota) => nota.servico)?.servico?.codigo,
      corrigir: notas.find(
        (nota) => nota.id === corrigirId && nota.situacao === "recusada",
      ),
    },
  };
}

export function Emissao() {
  const corrigirId = useSearchParams().get("corrigir");
  const buscar = useCallback(() => buscarTudo(corrigirId), [corrigirId]);
  const consulta = useDados(buscar);

  if (consulta.estado === "erro") {
    return (
      <EstadoErro
        titulo="Não foi possível começar a nota"
        acao={<Botao onClick={consulta.tentarDeNovo}>Tentar de novo</Botao>}
      >
        Seus clientes e notas continuam salvos.
      </EstadoErro>
    );
  }
  if (
    consulta.estado === "carregando" ||
    consulta.dados.corrigirId !== corrigirId
  ) {
    return <EstadoCarregando />;
  }

  const { temCidade, passos } = consulta.dados;
  if (!temCidade) {
    return (
      <EstadoVazio
        icone={<IconeEmpresa className="size-7" />}
        titulo="Falta a cidade da empresa"
        acao={<LinkBotao href="/mais/empresa">Escolher a cidade</LinkBotao>}
      >
        A nota nacional pede a cidade escolhida na lista oficial.
      </EstadoVazio>
    );
  }
  return <Passos key={corrigirId ?? "nova"} {...passos} />;
}
