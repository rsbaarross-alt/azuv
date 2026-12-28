import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CabecalhoPagina } from "@/components/layout/cabecalho-pagina";
import { conferenciaLigada } from "@/servidor/notaas";
import { Conferencia } from "./conferencia";

export const metadata: Metadata = { title: "Conferir com a Notaas" };

export default function Pagina() {
  if (!conferenciaLigada()) notFound();
  return (
    <div className="flex flex-col gap-6">
      <CabecalhoPagina
        titulo="Conferir com a Notaas"
        voltar={{ href: "/mais", nome: "Mais" }}
      />
      <Conferencia />
    </div>
  );
}
