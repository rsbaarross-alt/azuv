import type { Metadata } from "next";
import { AvisoDemonstracao } from "@/components/layout/aviso-demonstracao";
import { LinkBotao } from "@/components/ui/botao";
import { EstadoVazio } from "@/components/ui/estados";
import { Logo } from "@/components/ui/logo";

export const metadata: Metadata = { title: "Página não encontrada" };

export default function NaoEncontrada() {
  return (
    <>
      <AvisoDemonstracao />
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-6 px-4 py-10">
        <Logo />
        <EstadoVazio
          nivel="h1"
          titulo="Página não encontrada"
          acao={
            <LinkBotao href="/inicio">Ir para o início</LinkBotao>
          }
        >
          O endereço pode estar errado ou a página mudou de lugar.
        </EstadoVazio>
      </main>
    </>
  );
}
