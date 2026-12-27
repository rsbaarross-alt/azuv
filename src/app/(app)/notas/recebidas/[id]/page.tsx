import type { Metadata } from "next";
import { CabecalhoPagina } from "@/components/layout/cabecalho-pagina";
import { DetalheRecebida } from "./detalhe-recebida";

export const metadata: Metadata = { title: "Nota recebida" };

export default async function Pagina({
  params,
}: PageProps<"/notas/recebidas/[id]">) {
  const { id } = await params;
  return (
    <div className="flex flex-col gap-6">
      <CabecalhoPagina
        titulo="Nota recebida"
        voltar={{ href: "/notas?aba=recebidas", nome: "Notas recebidas" }}
      />
      <DetalheRecebida id={id} />
    </div>
  );
}
