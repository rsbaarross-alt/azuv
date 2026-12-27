import type { Metadata } from "next";
import { EstadoVazio } from "@/components/ui/estados";
import { IconeMais } from "@/components/ui/icones";
import { BotaoSair } from "./botao-sair";

export const metadata: Metadata = { title: "Mais" };

export default function Pagina() {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-3xl">Mais</h1>
      <EstadoVazio
        icone={<IconeMais className="size-7" />}
        titulo="Mais opções em breve"
      >
        Dados da empresa chegam na Etapa 2, e clientes na Etapa 3.
      </EstadoVazio>
      <BotaoSair />
    </div>
  );
}
