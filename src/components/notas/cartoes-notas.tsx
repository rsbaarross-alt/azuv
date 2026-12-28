import Link from "next/link";
import type { ParteDaNota, SituacaoNota } from "@/lib/dados";
import { formatarData } from "@/lib/regras/datas";
import { formatarReais } from "@/lib/regras/dinheiro";
import { EtiquetaSituacao } from "./etiqueta-situacao";

export type NotaDaLista = {
  id: string;
  href: string;
  numero: number | null;
  data: string;
  /** Cliente da nota emitida ou prestador da nota recebida. */
  parte: ParteDaNota;
  descricao: string;
  valorCentavos: number;
  situacao: SituacaoNota;
};

export function CartoesNotas({ notas }: { notas: NotaDaLista[] }) {
  return (
    <ul className="divide-y divide-borda overflow-hidden rounded-2xl border border-borda bg-painel">
      {notas.map((nota) => (
        <li key={nota.id}>
          <Link
            href={nota.href}
            className="flex flex-col gap-2 p-4 -outline-offset-3 hover:bg-suave"
          >
            <span className="flex items-start justify-between gap-4">
              <span className="min-w-0 font-semibold break-words">
                {nota.parte.nome}
              </span>
              <span
                className={`shrink-0 font-titulo text-lg font-semibold ${
                  nota.situacao === "cancelada" ||
                  nota.situacao === "recusada"
                    ? "text-secundario line-through"
                    : ""
                }`}
              >
                {formatarReais(nota.valorCentavos)}
              </span>
            </span>
            <span className="line-clamp-2 text-secundario">
              {nota.descricao}
            </span>
            <span className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-secundario">
                {nota.numero !== null && `Nota ${nota.numero}, `}
                {formatarData(nota.data)}
              </span>
              <EtiquetaSituacao situacao={nota.situacao} />
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
