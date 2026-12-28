import type { Metadata } from "next";
import Link from "next/link";
import {
  IconeAvancar,
  IconeCerto,
  IconeClientes,
  IconeEmpresa,
  IconeVendas,
} from "@/components/ui/icones";
import { emailDeTesteLigado } from "@/servidor/email-de-teste";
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

const emailDeTeste = {
  href: "/mais/email-de-teste",
  nome: "Enviar e-mail de teste",
  descricao: "Só nesta versão de teste, para o seu e-mail",
  Icone: IconeCerto,
};

export default function Pagina() {
  const visiveis = emailDeTesteLigado() ? [...opcoes, emailDeTeste] : opcoes;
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
