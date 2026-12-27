import type { ComponentProps } from "react";

const base =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-5 text-base font-semibold transition-colors disabled:opacity-60";

const estilos = {
  principal: "bg-marca text-painel hover:bg-marca-escuro",
  secundario: "border border-borda bg-painel text-marca hover:bg-suave",
};

type BotaoProps = ComponentProps<"button"> & {
  variante?: keyof typeof estilos;
  /** Mostra que a ação está em andamento e impede o clique duplo. */
  ocupado?: boolean;
};

export function Botao({
  variante = "principal",
  ocupado = false,
  disabled,
  className = "",
  type = "button",
  children,
  ...resto
}: BotaoProps) {
  return (
    <button
      type={type}
      disabled={disabled || ocupado}
      aria-busy={ocupado || undefined}
      className={`${base} ${estilos[variante]} ${className}`}
      {...resto}
    >
      {ocupado && (
        <span
          aria-hidden="true"
          className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent"
        />
      )}
      {children}
    </button>
  );
}
