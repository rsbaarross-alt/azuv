type LogoProps = {
  /** "claro" = sobre fundo branco; "azul" = sobre fundo azul. */
  fundo?: "claro" | "azul";
  /** Tamanho da letra, por exemplo "text-3xl". */
  className?: string;
};

export function Logo({ fundo = "claro", className = "text-3xl" }: LogoProps) {
  const azul = fundo === "azul";
  return (
    <span
      role="img"
      aria-label="Azuv"
      className={`inline-flex items-baseline font-titulo leading-none font-semibold tracking-tight ${
        azul ? "text-painel" : "text-marca"
      } ${className}`}
    >
      <span aria-hidden="true">Azu</span>
      <svg
        aria-hidden="true"
        viewBox="0 0 104 130"
        className={`ml-[0.03em] h-[0.82em] w-auto translate-y-[0.02em] ${
          azul ? "text-certo-claro" : "text-certo"
        }`}
      >
        <path
          d="M13 54L42 116L91 14"
          fill="none"
          stroke="currentColor"
          strokeWidth={22}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}
