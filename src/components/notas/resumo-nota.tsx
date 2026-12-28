import type { ReactNode } from "react";
import type { ParteDaNota, Servico, SituacaoNota } from "@/lib/dados";
import { formatarData } from "@/lib/regras/datas";
import { formatarReais } from "@/lib/regras/dinheiro";
import { formatarDocumento } from "@/lib/regras/documentos";
import { formatarCodigoServico } from "@/lib/regras/nota";
import { EtiquetaSituacao } from "./etiqueta-situacao";

type Props = {
  nota: {
    numero: number | null;
    data: string;
    servico?: Servico;
    descricao: string;
    valorCentavos: number;
    situacao: SituacaoNota;
  };
  papel: "Cliente" | "Prestador";
  parte: ParteDaNota;
};

export function ResumoNota({ nota, papel, parte }: Props) {
  return (
    <div className="rounded-2xl border border-borda bg-painel p-4 lg:p-6">
      <EtiquetaSituacao situacao={nota.situacao} />
      <p className="mt-3 font-titulo text-4xl font-semibold break-words">
        {formatarReais(nota.valorCentavos)}
      </p>
      <dl className="mt-4 grid gap-4 border-t border-borda pt-4 sm:grid-cols-2">
        <Dado nome="Número">
          {nota.numero ??
            (nota.situacao === "recusada"
              ? "Sem número"
              : "Sai depois da autorização")}
        </Dado>
        <Dado nome="Data">{formatarData(nota.data)}</Dado>
        <Dado nome={papel}>
          {parte.nome}
          <span className="block font-normal text-secundario">
            {formatarDocumento(parte.documento)}
          </span>
          {parte.email && (
            <span className="block font-normal text-secundario">
              {parte.email}
            </span>
          )}
        </Dado>
        <Dado nome="Serviço">
          <span className="whitespace-pre-line">{nota.descricao}</span>
          {nota.servico && (
            <span className="block font-normal text-secundario">
              {formatarCodigoServico(nota.servico.codigo)}, {nota.servico.nome}
            </span>
          )}
        </Dado>
      </dl>
      <p className="mt-4 border-t border-borda pt-4 text-secundario">
        Nota de demonstração, sem valor fiscal.
      </p>
    </div>
  );
}

function Dado({ nome, children }: { nome: string; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="text-secundario">{nome}</dt>
      <dd className="font-semibold break-words">{children}</dd>
    </div>
  );
}
