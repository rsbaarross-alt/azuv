import type { Metadata } from "next";
import Link from "next/link";
import { IconeAvancar, IconeEmpresa } from "@/components/ui/icones";
import { BotaoSair } from "./botao-sair";

export const metadata: Metadata = { title: "Mais" };

export default function Pagina() {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-3xl">Mais</h1>
      <Link
        href="/mais/empresa"
        className="flex min-h-20 items-center gap-4 rounded-2xl border border-borda bg-painel p-4 hover:bg-suave"
      >
        <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-suave text-marca">
          <IconeEmpresa />
        </span>
        <span className="flex-1">
          <span className="block font-semibold">Dados da empresa</span>
          <span className="block text-secundario">
            Cadastro, limite anual e valor do DAS
          </span>
        </span>
        <IconeAvancar className="size-5 text-secundario" />
      </Link>
      <p className="text-secundario">
        Clientes chegam na Etapa 3, e vendas sem nota na Etapa 5.
      </p>
      <BotaoSair />
    </div>
  );
}
