import type { Metadata } from "next";
import { EstadoVazio } from "@/components/ui/estados";
import { IconeEmitir } from "@/components/ui/icones";

export const metadata: Metadata = { title: "Emitir nota" };

export default function Pagina() {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-3xl">Emitir nota</h1>
      <EstadoVazio
        icone={<IconeEmitir className="size-7" />}
        titulo="A emissão ainda não está pronta"
      >
        A emissão simulada, em 4 passos, chega na Etapa 4.
      </EstadoVazio>
    </div>
  );
}
