import Link from "next/link";

type Props = {
  nome: string;
  abas: { id: string; nome: string; href: string }[];
  atual: string;
};

export function Abas({ nome, abas, atual }: Props) {
  return (
    <nav
      aria-label={nome}
      className="grid grid-cols-2 gap-1 rounded-xl bg-suave p-1 sm:max-w-sm"
    >
      {abas.map((aba) => (
        <Link
          key={aba.id}
          href={aba.href}
          replace
          aria-current={aba.id === atual ? "page" : undefined}
          className={`flex min-h-11 items-center justify-center rounded-lg text-center font-semibold ${
            aba.id === atual ? "bg-painel text-marca" : "text-secundario"
          }`}
        >
          {aba.nome}
        </Link>
      ))}
    </nav>
  );
}
