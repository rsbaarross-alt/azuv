import type { Metadata } from "next";
import { CabecalhoPagina } from "@/components/layout/cabecalho-pagina";
import { DetalheEmitida } from "./detalhe-emitida";

export const metadata: Metadata = { title: "Nota emitida" };

export default async function Pagina({ params }: PageProps<"/notas/[id]">) {
  const { id } = await params;
  return (
    <div className="flex flex-col gap-6">
      <CabecalhoPagina
        titulo="Nota emitida"
        voltar={{ href: "/notas", nome: "Notas" }}
      />
      <DetalheEmitida id={id} />
    </div>
  );
}
