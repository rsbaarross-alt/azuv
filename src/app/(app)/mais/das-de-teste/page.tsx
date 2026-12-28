import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CabecalhoPagina } from "@/components/layout/cabecalho-pagina";
import { dasDeTesteLigado } from "@/servidor/das-de-teste";
import { DasDeTeste } from "./das-de-teste";

export const metadata: Metadata = { title: "Testar DAS no Serpro" };

export default function Pagina() {
  if (!dasDeTesteLigado()) notFound();
  return (
    <div className="flex flex-col gap-6">
      <CabecalhoPagina
        titulo="Testar DAS no Serpro"
        voltar={{ href: "/mais", nome: "Mais" }}
      />
      <DasDeTeste />
    </div>
  );
}
