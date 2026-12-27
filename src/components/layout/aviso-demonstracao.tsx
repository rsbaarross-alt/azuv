import { IconeInfo } from "@/components/ui/icones";

export function AvisoDemonstracao() {
  return (
    <aside
      aria-label="Aviso de demonstração"
      className="flex items-center justify-center gap-2 bg-atencao-fundo px-4 py-2 pt-[max(0.5rem,env(safe-area-inset-top))] text-sm font-medium text-atencao"
    >
      <IconeInfo className="size-5" />
      <p>Demonstração: as notas não têm valor fiscal.</p>
    </aside>
  );
}
