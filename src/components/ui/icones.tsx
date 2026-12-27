import type { ReactNode } from "react";

export type IconeProps = { className?: string };

function Icone({
  className = "size-6",
  children,
}: IconeProps & { children: ReactNode }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`shrink-0 ${className}`}
    >
      {children}
    </svg>
  );
}

export const IconeInicio = (p: IconeProps) => (
  <Icone {...p}>
    <path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z" />
  </Icone>
);
export const IconeNotas = (p: IconeProps) => (
  <Icone {...p}>
    <path d="M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h4" />
  </Icone>
);
export const IconeEmitir = (p: IconeProps) => (
  <Icone {...p}>
    <path d="M12 5v14M5 12h14" />
  </Icone>
);
export const IconeObrigacoes = (p: IconeProps) => (
  <Icone {...p}>
    <path d="M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zM4 10h16M8 3v4M16 3v4" />
  </Icone>
);
export const IconeMais = (p: IconeProps) => (
  <Icone {...p}>
    <path d="M4 7h16M4 12h16M4 17h16" />
  </Icone>
);
export const IconeInfo = (p: IconeProps) => (
  <Icone {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 11v5M12 8v.01" />
  </Icone>
);
export const IconeAlerta = (p: IconeProps) => (
  <Icone {...p}>
    <path d="M12 4l9 16H3zM12 10v4M12 17v.01" />
  </Icone>
);
export const IconeCerto = (p: IconeProps) => (
  <Icone {...p}>
    <path d="M5 13l4 5L19 6" />
  </Icone>
);
export const IconeSair = (p: IconeProps) => (
  <Icone {...p}>
    <path d="M10 4H5v16h5M15 8l4 4-4 4M19 12H9" />
  </Icone>
);
export const IconeEmpresa = (p: IconeProps) => (
  <Icone {...p}>
    <path d="M4 10l1.5-6h13L20 10M4 10h16M5 10v10h14V10M10 20v-5h4v5" />
  </Icone>
);
export const IconeAvancar = (p: IconeProps) => (
  <Icone {...p}>
    <path d="M9 5l7 7-7 7" />
  </Icone>
);
export const IconeVoltar = (p: IconeProps) => (
  <Icone {...p}>
    <path d="M15 5l-7 7 7 7" />
  </Icone>
);
export const IconeClientes = (p: IconeProps) => (
  <Icone {...p}>
    <circle cx="9" cy="8" r="3.5" />
    <path d="M3 20c0-3.5 2.5-6 6-6s6 2.5 6 6M15.5 4.8a3.5 3.5 0 0 1 0 6.4M17.5 14.5c2.200.9 3.500 2.900 3.500 5.500" />
  </Icone>
);
export const IconeBusca = (p: IconeProps) => (
  <Icone {...p}>
    <circle cx="11" cy="11" r="6.5" />
    <path d="M16 16l4.500 4.500" />
  </Icone>
);
export const IconeVendas = (p: IconeProps) => (
  <Icone {...p}>
    <path d="M6 8h12l1 12H5zM9 8V7a3 3 0 0 1 6 0v1" />
  </Icone>
);
