import type { Metadata } from "next";
import { CabecalhoPagina } from "@/components/layout/cabecalho-pagina";
import { EditarCliente } from "./editar-cliente";

export const metadata: Metadata = { title: "Editar cliente" };

export default async function Pagina({
  params,
}: PageProps<"/mais/clientes/[id]">) {
  const { id } = await params;
  return (
    <div className="flex flex-col gap-6">
      <CabecalhoPagina
        titulo="Editar cliente"
        voltar={{ href: "/mais/clientes", nome: "Clientes" }}
      />
      <EditarCliente id={id} />
    </div>
  );
}
