import type { Metadata } from "next";
import { EstadoVazio } from "@/components/ui/estados";
import { IconeObrigacoes } from "@/components/ui/icones";

export const metadata: Metadata = { title: "Obrigações" };

export default function Pagina() {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-3xl">Obrigações</h1>
      <EstadoVazio
        icone={<IconeObrigacoes className="size-7" />}
        titulo="Nenhuma obrigação por enquanto"
      >
        O DAS mensal e a declaração anual chegam na Etapa 5.
      </EstadoVazio>
    </div>
  );
}
