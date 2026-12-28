import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CabecalhoPagina } from "@/components/layout/cabecalho-pagina";
import { emailDeTesteLigado } from "@/servidor/email-de-teste";
import { EmailDeTeste } from "./email-de-teste";

export const metadata: Metadata = { title: "Enviar e-mail de teste" };

export default function Pagina() {
  if (!emailDeTesteLigado()) notFound();
  return (
    <div className="flex flex-col gap-6">
      <CabecalhoPagina
        titulo="Enviar e-mail de teste"
        voltar={{ href: "/mais", nome: "Mais" }}
      />
      <EmailDeTeste />
    </div>
  );
}
