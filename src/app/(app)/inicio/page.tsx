import type { Metadata } from "next";
import { EstadoVazio } from "@/components/ui/estados";
import { IconeInicio } from "@/components/ui/icones";

export const metadata: Metadata = { title: "Início" };

export default function Pagina() {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-3xl">Início</h1>
      <EstadoVazio
        icone={<IconeInicio className="size-7" />}
        titulo="Seu resumo vai aparecer aqui"
      >
        Próximo DAS, faturamento do ano e últimas notas chegam na Etapa 6.
      </EstadoVazio>
    </div>
  );
}
