"use client";

import { Botao } from "@/components/ui/botao";
import { EstadoCarregando, EstadoErro } from "@/components/ui/estados";
import { obterConfiguracao } from "@/lib/dados";
import { useDados } from "@/lib/usar-dados";
import { FormularioEmpresa } from "./formulario-empresa";

export function TelaEmpresa() {
  const consulta = useDados(obterConfiguracao);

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
  return <FormularioEmpresa inicial={consulta.dados} />;
}
