import type { Metadata } from "next";
import { CabecalhoPagina } from "@/components/layout/cabecalho-pagina";
import { ListaVendas } from "./lista-vendas";

export const metadata: Metadata = { title: "Vendas sem nota" };

export default function Pagina() {
  return (
    <div className="flex flex-col gap-6">
      <CabecalhoPagina
        titulo="Vendas sem nota"
        voltar={{ href: "/mais", nome: "Mais" }}
      />
      <ListaVendas />
    </div>
  );
}
