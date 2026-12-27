"use client";

import { useState } from "react";
import { LinkBotao } from "@/components/ui/botao";
import { Campo } from "@/components/ui/campo";
import { EstadoVazio } from "@/components/ui/estados";
import { IconeClientes } from "@/components/ui/icones";
import { MensagemErro } from "@/components/ui/mensagens";
import type { Cliente } from "@/lib/dados";
import { combina } from "@/lib/regras/busca";
import { formatarDocumento } from "@/lib/regras/documentos";

const NOVO = "/mais/clientes/novo?voltar=emitir";

export function EscolherCliente({
  clientes,
  escolhido,
  aoEscolher,
  erro,
}: {
  clientes: Cliente[];
  escolhido: string;
  aoEscolher: (id: string) => void;
  erro?: string;
}) {
  const [busca, setBusca] = useState("");
  if (clientes.length === 0) {
    return (
      <EstadoVazio
        icone={<IconeClientes className="size-7" />}
        titulo="Cadastre seu primeiro cliente"
        acao={<LinkBotao href={NOVO}>Novo cliente</LinkBotao>}
      >
        Depois do cadastro, você volta para cá.
      </EstadoVazio>
    );
  }
  // O escolhido continua na lista mesmo quando a busca não o encontra.
  const visiveis = clientes.filter(
    (c) => c.id === escolhido || combina(busca, [c.nome, c.email], c.documento),
  );
  return (
    <>
      <Campo
        rotulo="Buscar cliente"
        type="search"
        placeholder="Nome, CPF, CNPJ ou e-mail"
        value={busca}
        onChange={(e) => setBusca(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") e.preventDefault();
        }}
      />
      {erro && <MensagemErro>{erro}</MensagemErro>}
      <fieldset>
        <legend className="sr-only">Para quem é a nota?</legend>
        {visiveis.length === 0 && (
          <p className="text-secundario">Nenhum cliente encontrado.</p>
        )}
        <div className="flex flex-col gap-3">
          {visiveis.map((cliente) => (
            <label
              key={cliente.id}
              className="flex min-h-16 cursor-pointer items-center gap-4 rounded-2xl border border-borda bg-painel p-4 hover:border-marca has-checked:border-marca has-checked:bg-suave has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-certo"
            >
              <input
                type="radio"
                name="cliente"
                value={cliente.id}
                checked={cliente.id === escolhido}
                onChange={() => aoEscolher(cliente.id)}
                className="size-5 shrink-0 accent-marca outline-none"
              />
              <span className="min-w-0">
                <span className="block font-semibold break-words">
                  {cliente.nome}
                </span>
                <span className="block text-secundario">
                  {formatarDocumento(cliente.documento)}
                </span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <LinkBotao href={NOVO} variante="secundario" className="sm:self-start">
        Novo cliente
      </LinkBotao>
    </>
  );
}
