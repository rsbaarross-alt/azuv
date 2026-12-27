import type { Metadata } from "next";
import Link from "next/link";
import {
  IconeAvancar,
  IconeClientes,
  IconeEmpresa,
} from "@/components/ui/icones";
import { BotaoSair } from "./botao-sair";

export const metadata: Metadata = { title: "Mais" };

const opcoes = [
  {
    href: "/mais/clientes",
    nome: "Clientes",
    descricao: "Cadastrar, editar e excluir",
    Icone: IconeClientes,
  },
  {
    href: "/mais/empresa",
    nome: "Dados da empresa",
    descricao: "Cadastro, limite anual e valor do DAS",
    Icone: IconeEmpresa,
  },
];

export default function Pagina() {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-3xl">Mais</h1>
      <ul className="flex flex-col gap-3">
        {opcoes.map(({ href, nome, descricao, Icone }) => (
          <li key={href}>
            <Link
              href={href}
              className="flex min-h-20 items-center gap-4 rounded-2xl border border-borda bg-painel p-4 hover:bg-suave"
            >
              <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-suave text-marca">
                <Icone />
              </span>
              <span className="flex-1">
                <span className="block font-semibold">{nome}</span>
                <span className="block text-secundario">{descricao}</span>
              </span>
              <IconeAvancar className="size-5 text-secundario" />
            </Link>
          </li>
        ))}
      </ul>
      <p className="text-secundario">Vendas sem nota chegam na Etapa 5.</p>
      <BotaoSair />
    </div>
  );
}
