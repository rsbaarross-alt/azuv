import { useId, type ComponentProps, type ReactNode } from "react";

type Textos = { rotulo: string; ajuda?: string; erro?: string };

function Moldura({
  id,
  rotulo,
  ajuda,
  erro,
  children,
}: Textos & { id: string; children: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <label htmlFor={id} className="font-semibold">
        {rotulo}
      </label>
      {children}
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

function atributos(id: string, { ajuda, erro }: Omit<Textos, "rotulo">) {
  const descricao = [ajuda && `${id}-ajuda`, erro && `${id}-erro`]
    .filter(Boolean)
    .join(" ");
  return {
    id,
    "aria-invalid": erro ? true : undefined,
    "aria-describedby": descricao || undefined,
    className: `min-h-12 w-full min-w-0 appearance-none rounded-xl border bg-painel px-4 text-base placeholder:text-secundario ${
      erro ? "border-erro" : "border-secundario/80"
    }`,
  };
}

export function Campo({
  rotulo,
  ajuda,
  erro,
  ...resto
}: Omit<ComponentProps<"input">, "className"> & Textos) {
  const id = useId();
  return (
    <Moldura id={id} rotulo={rotulo} ajuda={ajuda} erro={erro}>
      <input {...atributos(id, { ajuda, erro })} {...resto} />
    </Moldura>
  );
}

/** Campo para textos de várias linhas. */
export function CampoLongo({
  rotulo,
  ajuda,
  erro,
  ...resto
}: Omit<ComponentProps<"textarea">, "className"> & Textos) {
  const id = useId();
  const { className, ...comuns } = atributos(id, { ajuda, erro });
  return (
    <Moldura id={id} rotulo={rotulo} ajuda={ajuda} erro={erro}>
      <textarea rows={5} className={`${className} py-3`} {...comuns} {...resto} />
    </Moldura>
  );
}
