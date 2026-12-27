import type { Metadata } from "next";
import { CabecalhoPagina } from "@/components/layout/cabecalho-pagina";
import { FormularioCliente } from "../formulario-cliente";

export const metadata: Metadata = { title: "Novo cliente" };

export default function Pagina() {
  return (
    <div className="flex flex-col gap-6">
      <CabecalhoPagina
        titulo="Novo cliente"
        voltar={{ href: "/mais/clientes", nome: "Clientes" }}
      />
      <FormularioCliente />
    </div>
  );
}
