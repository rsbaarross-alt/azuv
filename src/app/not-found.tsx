import type { Metadata } from "next";
import Link from "next/link";
import { EstadoVazio } from "@/components/ui/estados";
import { Logo } from "@/components/ui/logo";

export const metadata: Metadata = { title: "Página não encontrada" };

export default function NaoEncontrada() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-6 px-4 py-10">
      <Logo />
      <EstadoVazio
        titulo="Página não encontrada"
        acao={
          <Link
            href="/inicio"
            className="inline-flex min-h-12 items-center rounded-xl bg-marca px-5 font-semibold text-painel hover:bg-marca-escuro"
          >
            Ir para o início
          </Link>
        }
      >
        O endereço pode estar errado ou a página mudou de lugar.
      </EstadoVazio>
    </main>
  );
}
