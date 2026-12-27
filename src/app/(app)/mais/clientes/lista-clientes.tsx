"use client";

import Link from "next/link";
import { useState } from "react";
import { Botao, LinkBotao } from "@/components/ui/botao";
import { Campo } from "@/components/ui/campo";
import {
  EstadoCarregando,
  EstadoErro,
  EstadoVazio,
} from "@/components/ui/estados";
import {
  IconeAvancar,
  IconeBusca,
  IconeClientes,
} from "@/components/ui/icones";
import { listarClientes } from "@/lib/dados";
import { combina } from "@/lib/regras/busca";
import { formatarDocumento } from "@/lib/regras/documentos";
import { useDados } from "@/lib/usar-dados";

export function ListaClientes() {
  const consulta = useDados(listarClientes);
  const [busca, setBusca] = useState("");

  if (consulta.estado === "carregando") return <EstadoCarregando />;
  if (consulta.estado === "erro") {
    return (
      <EstadoErro
        titulo="Não foi possível abrir os clientes"
        acao={<Botao onClick={consulta.tentarDeNovo}>Tentar de novo</Botao>}
      >
        Nada foi apagado. Tente de novo em alguns instantes.
      </EstadoErro>
    );
  }

  const novo = (
    <LinkBotao href="/mais/clientes/novo" className="lg:self-start">
      Novo cliente
    </LinkBotao>
  );
  if (consulta.dados.length === 0) {
    return (
      <EstadoVazio
        icone={<IconeClientes className="size-7" />}
        titulo="Nenhum cliente cadastrado"
        acao={novo}
      >
        Cadastre um cliente para usar nas suas notas.
      </EstadoVazio>
    );
  }

  const encontrados = consulta.dados.filter((cliente) =>
    combina(busca, [cliente.nome, cliente.email], cliente.documento),
  );

  return (
    <>
      {novo}
      <Campo
        rotulo="Buscar cliente"
        type="search"
        placeholder="Nome, CPF, CNPJ ou e-mail"
        value={busca}
        onChange={(e) => setBusca(e.target.value)}
      />
      <p role="status" className="sr-only">
        {encontrados.length === 1
          ? "1 cliente na lista"
          : `${encontrados.length} clientes na lista`}
      </p>
      {encontrados.length === 0 ? (
        <EstadoVazio
          icone={<IconeBusca className="size-7" />}
          titulo="Nenhum cliente encontrado"
          acao={
            <Botao variante="secundario" onClick={() => setBusca("")}>
              Limpar busca
            </Botao>
          }
        >
          Confira o que você digitou ou busque por outro dado.
        </EstadoVazio>
      ) : (
        <ul className="divide-y divide-borda overflow-hidden rounded-2xl border border-borda bg-painel">
          {encontrados.map((cliente) => (
            <li key={cliente.id}>
              <Link
                href={`/mais/clientes/${cliente.id}`}
                className="flex min-h-16 items-center gap-3 p-4 -outline-offset-3 hover:bg-suave"
              >
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold break-words">
                    {cliente.nome}
                  </span>
                  <span className="block text-secundario">
                    {formatarDocumento(cliente.documento)}
                  </span>
                </span>
                <IconeAvancar className="size-5 text-secundario" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
