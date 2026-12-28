"use client";

import { Botao } from "@/components/ui/botao";
import { EstadoCarregando, EstadoErro } from "@/components/ui/estados";
import { listarMunicipios, obterConfiguracao } from "@/lib/dados";
import { useDados } from "@/lib/usar-dados";
import { FormularioEmpresa } from "./formulario-empresa";

async function buscar() {
  const [inicial, municipios] = await Promise.all([
    obterConfiguracao(),
    listarMunicipios(),
  ]);
  return { inicial, municipios };
}

export function TelaEmpresa() {
  const consulta = useDados(buscar);

  if (consulta.estado === "carregando") return <EstadoCarregando />;
  if (consulta.estado === "erro") {
    return (
      <EstadoErro
        titulo="Não foi possível abrir os dados da empresa"
        acao={<Botao onClick={consulta.tentarDeNovo}>Tentar de novo</Botao>}
      >
        Nada foi apagado. Tente de novo em alguns instantes.
      </EstadoErro>
    );
  }
  return <FormularioEmpresa {...consulta.dados} />;
}
