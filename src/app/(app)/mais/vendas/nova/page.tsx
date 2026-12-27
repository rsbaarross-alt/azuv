import type { Metadata } from "next";
import { CabecalhoPagina } from "@/components/layout/cabecalho-pagina";
import { TelaVenda } from "../tela-venda";

export const metadata: Metadata = { title: "Nova venda" };

export default function Pagina() {
  return (
    <div className="flex flex-col gap-6">
      <CabecalhoPagina
        titulo="Nova venda"
        voltar={{ href: "/mais/vendas", nome: "Vendas sem nota" }}
      />
      <TelaVenda />
    </div>
  );
}
