import type { Metadata } from "next";
import Link from "next/link";
import {
  IconeAvancar,
  IconeClientes,
  IconeEmpresa,
  IconeObrigacoes,
  IconeVendas,
} from "@/components/ui/icones";
import { dasDeTesteLigado } from "@/servidor/das-de-teste";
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
    href: "/mais/vendas",
    nome: "Vendas sem nota",
    descricao: "Também contam no seu limite",
    Icone: IconeVendas,
  },
  {
    href: "/mais/empresa",
    nome: "Dados da empresa",
    descricao: "Cadastro, limite anual e valor do DAS",
    Icone: IconeEmpresa,
  },
];

const dasDeTeste = {
  href: "/mais/das-de-teste",
  nome: "Testar DAS no Serpro",
  descricao: "Só nesta versão de teste, com guia fictícia",
  Icone: IconeObrigacoes,
};

export default function Pagina() {
  const visiveis = dasDeTesteLigado() ? [...opcoes, dasDeTeste] : opcoes;
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-3xl">Mais</h1>
      <ul className="flex flex-col gap-3">
        {visiveis.map(({ href, nome, descricao, Icone }) => (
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
      <BotaoSair />
    </div>
  );
}
