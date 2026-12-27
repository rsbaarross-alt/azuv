import type { Metadata } from "next";
import { CabecalhoPagina } from "@/components/layout/cabecalho-pagina";
import { TelaVenda } from "../tela-venda";

export const metadata: Metadata = { title: "Editar venda" };

export default async function Pagina({
  params,
}: PageProps<"/mais/vendas/[id]">) {
  const { id } = await params;
  return (
    <div className="flex flex-col gap-6">
      <CabecalhoPagina
        titulo="Editar venda"
        voltar={{ href: "/mais/vendas", nome: "Vendas sem nota" }}
      />
      <TelaVenda id={id} />
    </div>
  );
}
