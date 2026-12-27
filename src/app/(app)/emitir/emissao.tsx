"use client";

import { Botao } from "@/components/ui/botao";
import { EstadoCarregando, EstadoErro } from "@/components/ui/estados";
import { listarClientes, obterSituacaoDoLimite } from "@/lib/dados";
import { useDados } from "@/lib/usar-dados";
import { Passos } from "./passos";

async function buscar() {
  const [clientes, limite] = await Promise.all([
    listarClientes(),
    obterSituacaoDoLimite(),
  ]);
  return { clientes, limite };
}

export function Emissao() {
  const consulta = useDados(buscar);

  if (consulta.estado === "carregando") return <EstadoCarregando />;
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
  return <Passos {...consulta.dados} />;
}
