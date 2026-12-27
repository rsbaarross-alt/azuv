import type { Metadata } from "next";
import Link from "next/link";
import { ListaNotas } from "./lista-notas";

export const metadata: Metadata = { title: "Notas" };

const abas = [
  { id: "emitidas", nome: "Emitidas", href: "/notas" },
  { id: "recebidas", nome: "Recebidas", href: "/notas?aba=recebidas" },
] as const;

export default async function Pagina({ searchParams }: PageProps<"/notas">) {
  const aba =
    (await searchParams).aba === "recebidas" ? "recebidas" : "emitidas";
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-3xl">Notas</h1>
      <nav
        aria-label="Tipo de nota"
        className="grid grid-cols-2 gap-1 rounded-xl bg-suave p-1 sm:max-w-sm"
      >
        {abas.map(({ id, nome, href }) => (
          <Link
            key={id}
            href={href}
            replace
            aria-current={aba === id ? "page" : undefined}
            className={`flex min-h-11 items-center justify-center rounded-lg font-semibold ${
              aba === id ? "bg-painel text-marca" : "text-secundario"
            }`}
          >
            {nome}
          </Link>
        ))}
      </nav>
      <ListaNotas key={aba} aba={aba} />
    </div>
  );
}
