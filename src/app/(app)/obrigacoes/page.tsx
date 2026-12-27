import type { Metadata } from "next";
import { Abas } from "@/components/ui/abas";
import { TelaObrigacoes } from "./tela-obrigacoes";

export const metadata: Metadata = { title: "Obrigações" };

const abas = [
  { id: "das", nome: "DAS mensal", href: "/obrigacoes" },
  {
    id: "declaracao",
    nome: "Declaração anual",
    href: "/obrigacoes?aba=declaracao",
  },
];

export default async function Pagina({
  searchParams,
}: PageProps<"/obrigacoes">) {
  const aba =
    (await searchParams).aba === "declaracao" ? "declaracao" : "das";
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-3xl">Obrigações</h1>
      <Abas nome="Tipo de obrigação" abas={abas} atual={aba} />
      <TelaObrigacoes key={aba} aba={aba} />
    </div>
  );
}
