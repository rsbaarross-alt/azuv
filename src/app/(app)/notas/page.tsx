import type { Metadata } from "next";
import { EstadoVazio } from "@/components/ui/estados";
import { IconeNotas } from "@/components/ui/icones";

export const metadata: Metadata = { title: "Notas" };

export default function Pagina() {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-3xl">Notas</h1>
      <EstadoVazio
        icone={<IconeNotas className="size-7" />}
        titulo="Nenhuma nota por enquanto"
      >
        As notas emitidas e recebidas chegam na Etapa 4.
      </EstadoVazio>
    </div>
  );
}
