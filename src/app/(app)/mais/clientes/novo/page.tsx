import type { Metadata } from "next";
import { CabecalhoPagina } from "@/components/layout/cabecalho-pagina";
import { FormularioCliente } from "../formulario-cliente";

export const metadata: Metadata = { title: "Novo cliente" };

export default async function Pagina({
  searchParams,
}: PageProps<"/mais/clientes/novo">) {
  // Quem veio da emissão volta para ela com o cliente já escolhido.
  const naEmissao = (await searchParams).voltar === "emitir";
  return (
    <div className="flex flex-col gap-6">
      <CabecalhoPagina
        titulo="Novo cliente"
        voltar={
          naEmissao
            ? { href: "/emitir", nome: "Emitir nota" }
            : { href: "/mais/clientes", nome: "Clientes" }
        }
      />
      <FormularioCliente voltarParaEmissao={naEmissao} />
    </div>
  );
}
