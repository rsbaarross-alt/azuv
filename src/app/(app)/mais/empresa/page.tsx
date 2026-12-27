import type { Metadata } from "next";
import Link from "next/link";
import { IconeVoltar } from "@/components/ui/icones";
import { TelaEmpresa } from "./tela-empresa";

export const metadata: Metadata = { title: "Dados da empresa" };

export default function Pagina() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link
          href="/mais"
          className="-ml-2 inline-flex min-h-11 items-center gap-1 rounded-lg px-2 font-semibold text-marca"
        >
          <IconeVoltar className="size-5" />
          Mais
        </Link>
        <h1 className="mt-1 text-3xl">Dados da empresa</h1>
      </div>
      <TelaEmpresa />
    </div>
  );
}
