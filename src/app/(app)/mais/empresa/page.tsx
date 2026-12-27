import type { Metadata } from "next";
import { CabecalhoPagina } from "@/components/layout/cabecalho-pagina";
import { TelaEmpresa } from "./tela-empresa";

export const metadata: Metadata = { title: "Dados da empresa" };

export default function Pagina() {
  return (
    <div className="flex flex-col gap-6">
      <CabecalhoPagina
        titulo="Dados da empresa"
        voltar={{ href: "/mais", nome: "Mais" }}
      />
      <TelaEmpresa />
    </div>
  );
}
