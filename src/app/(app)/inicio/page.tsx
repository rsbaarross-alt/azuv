import type { Metadata } from "next";
import { TelaInicio } from "./tela-inicio";

export const metadata: Metadata = { title: "Início" };

export default function Pagina() {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-3xl">Início</h1>
      <TelaInicio />
    </div>
  );
}
