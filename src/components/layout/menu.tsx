"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  IconeEmitir,
  IconeInicio,
  IconeMais,
  IconeNotas,
  IconeObrigacoes,
} from "@/components/ui/icones";
import { Logo } from "@/components/ui/logo";

const itens = [
  { href: "/inicio", nome: "Início", Icone: IconeInicio },
  { href: "/notas", nome: "Notas", Icone: IconeNotas },
  { href: "/emitir", nome: "Emitir", Icone: IconeEmitir, destaque: true },
  { href: "/obrigacoes", nome: "Obrigações", Icone: IconeObrigacoes },
  { href: "/mais", nome: "Mais", Icone: IconeMais },
] as const;

function useAtivo() {
  const caminho = usePathname();
  return (href: string) => caminho === href || caminho.startsWith(`${href}/`);
}

/** Menu de baixo, no celular. */
export function MenuCelular() {
  const ativo = useAtivo();
  return (
    <nav
      aria-label="Menu principal"
      className="fixed inset-x-0 bottom-0 z-10 border-t border-borda bg-painel pb-[env(safe-area-inset-bottom)] lg:hidden"
    >
      <ul className="mx-auto grid max-w-lg grid-cols-5">
        {itens.map(({ href, nome, Icone, ...item }) => {
          const destaque = "destaque" in item;
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={ativo(href) ? "page" : undefined}
                className={`flex h-16 flex-col items-center justify-end gap-1 pb-2 text-[13px] ${
                  ativo(href)
                    ? "font-semibold text-marca"
                    : "font-medium text-secundario"
                }`}
              >
                {destaque ? (
                  <span className="-mt-7 flex size-13 items-center justify-center rounded-full bg-marca text-painel ring-4 ring-painel">
                    <Icone className="size-7" />
                  </span>
                ) : (
                  <Icone />
                )}
                {nome}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** Menu lateral, no computador. */
export function MenuComputador() {
  const ativo = useAtivo();
  return (
    <div className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col gap-8 border-r border-borda bg-painel px-4 py-7 lg:flex">
      <Link
        href="/inicio"
        aria-label="Azuv, ir para o início"
        className="flex min-h-11 items-center self-start px-3"
      >
        <Logo />
      </Link>
      <nav aria-label="Menu principal">
        <ul className="flex flex-col gap-1">
          {itens.map(({ href, nome, Icone, ...item }) => {
            const destaque = "destaque" in item;
            const cor = destaque
              ? "my-2 bg-marca font-semibold text-painel hover:bg-marca-escuro"
              : ativo(href)
                ? "bg-suave font-semibold text-marca"
                : "font-medium text-secundario hover:bg-fundo hover:text-texto";
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={ativo(href) ? "page" : undefined}
                  className={`flex min-h-12 items-center gap-3 rounded-xl px-3 ${cor}`}
                >
                  <Icone />
                  {destaque ? "Emitir nota" : nome}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
