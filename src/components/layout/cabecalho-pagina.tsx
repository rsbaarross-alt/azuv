import Link from "next/link";
import { IconeVoltar } from "@/components/ui/icones";

type Props = { titulo: string; voltar: { href: string; nome: string } };

export function CabecalhoPagina({ titulo, voltar }: Props) {
  return (
    <div>
      <Link
        href={voltar.href}
        className="-ml-2 inline-flex min-h-11 items-center gap-1 rounded-lg px-2 font-semibold text-marca"
      >
        <IconeVoltar className="size-5" />
        {voltar.nome}
      </Link>
      <h1 className="mt-1 text-3xl">{titulo}</h1>
    </div>
  );
}
