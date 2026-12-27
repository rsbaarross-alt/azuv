import type { Metadata } from "next";
import { Suspense } from "react";
import { EstadoCarregando } from "@/components/ui/estados";
import { Emissao } from "./emissao";

export const metadata: Metadata = { title: "Emitir nota" };

export default function Pagina() {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-3xl">Emitir nota</h1>
      <Suspense fallback={<EstadoCarregando />}>
        <Emissao />
      </Suspense>
    </div>
  );
}
