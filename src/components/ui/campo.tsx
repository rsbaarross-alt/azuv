import { useId, type ComponentProps } from "react";

type CampoProps = ComponentProps<"input"> & {
  rotulo: string;
  ajuda?: string;
  erro?: string;
};

export function Campo({ rotulo, ajuda, erro, ...resto }: CampoProps) {
  const id = useId();
  const descricao = [ajuda && `${id}-ajuda`, erro && `${id}-erro`]
    .filter(Boolean)
    .join(" ");
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <label htmlFor={id} className="font-semibold">
        {rotulo}
      </label>
      <input
        id={id}
        aria-invalid={erro ? true : undefined}
        aria-describedby={descricao || undefined}
        className={`min-h-12 w-full min-w-0 appearance-none rounded-xl border bg-painel px-4 text-base ${
          erro ? "border-erro" : "border-secundario/60"
        }`}
        {...resto}
      />
      {ajuda && (
        <p id={`${id}-ajuda`} className="text-sm text-secundario">
          {ajuda}
        </p>
      )}
      {erro && (
        <p id={`${id}-erro`} className="text-sm font-medium text-erro">
          {erro}
        </p>
      )}
    </div>
  );
}
