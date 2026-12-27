import type { Metadata } from "next";
import { Abas } from "@/components/ui/abas";
import { ListaNotas } from "./lista-notas";

export const metadata: Metadata = { title: "Notas" };

const abas = [
  { id: "emitidas", nome: "Emitidas", href: "/notas" },
  { id: "recebidas", nome: "Recebidas", href: "/notas?aba=recebidas" },
];

export default async function Pagina({ searchParams }: PageProps<"/notas">) {
  const aba =
    (await searchParams).aba === "recebidas" ? "recebidas" : "emitidas";
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-3xl">Notas</h1>
      <Abas nome="Tipo de nota" abas={abas} atual={aba} />
      <ListaNotas key={aba} aba={aba} />
    </div>
  );
}
