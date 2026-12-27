import type { Metadata } from "next";
import { CabecalhoPagina } from "@/components/layout/cabecalho-pagina";
import { ListaClientes } from "./lista-clientes";

export const metadata: Metadata = { title: "Clientes" };

export default function Pagina() {
  return (
    <div className="flex flex-col gap-6">
      <CabecalhoPagina
        titulo="Clientes"
        voltar={{ href: "/mais", nome: "Mais" }}
      />
      <ListaClientes />
    </div>
  );
}
