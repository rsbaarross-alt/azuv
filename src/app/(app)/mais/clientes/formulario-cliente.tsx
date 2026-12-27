"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import { useAvisar } from "@/components/layout/avisos";
import { Botao } from "@/components/ui/botao";
import { Campo } from "@/components/ui/campo";
import { DocumentoRepetido, salvarCliente, type Cliente } from "@/lib/dados";
import { focarPrimeiroErro } from "@/lib/formulario";
import {
  validarCliente,
  type DadosCliente,
  type ErrosCliente,
} from "@/lib/regras/cliente";
import { formatarDocumento } from "@/lib/regras/documentos";

/** Sem cliente, cadastra um novo. Com cliente, altera os dados dele. */
export function FormularioCliente({
  cliente,
  voltarParaEmissao = false,
}: {
  cliente?: Cliente;
  voltarParaEmissao?: boolean;
}) {
  const router = useRouter();
  const avisar = useAvisar();
  const formulario = useRef<HTMLFormElement>(null);
  const [dados, setDados] = useState<DadosCliente>({
    nome: cliente?.nome ?? "",
    documento: formatarDocumento(cliente?.documento ?? ""),
    email: cliente?.email ?? "",
  });
  const [erros, setErros] = useState<ErrosCliente>({});
  const [situacao, setSituacao] = useState<"parado" | "salvando" | "erro">(
    "parado",
  );

  function mudar(campo: keyof DadosCliente, valor: string) {
    setDados((atual) => ({ ...atual, [campo]: valor }));
    setErros((atual) => ({ ...atual, [campo]: undefined }));
  }

  function mostrarErros(novos: ErrosCliente) {
    setErros(novos);
    setSituacao("parado");
    focarPrimeiroErro(formulario.current);
  }

  async function salvar(evento: FormEvent) {
    evento.preventDefault();
    const novos = validarCliente(dados);
    if (Object.keys(novos).length > 0) return mostrarErros(novos);

    setSituacao("salvando");
    try {
      const salvo = await salvarCliente(dados, cliente?.id);
      avisar(cliente ? "Cliente alterado" : "Cliente cadastrado");
      router.push(
        voltarParaEmissao ? `/emitir?cliente=${salvo.id}` : "/mais/clientes",
      );
    } catch (erro) {
      if (erro instanceof DocumentoRepetido) {
        mostrarErros({
          documento: "Já existe um cliente com este CPF ou CNPJ.",
        });
      } else {
        setSituacao("erro");
      }
    }
  }

  return (
    <form
      ref={formulario}
      noValidate
      onSubmit={salvar}
      className="flex flex-col gap-6"
    >
      <div className="flex flex-col gap-5 rounded-2xl border border-borda bg-painel p-4 lg:p-6">
        <Campo
          rotulo="Nome ou empresa"
          value={dados.nome}
          onChange={(e) => mudar("nome", e.target.value)}
          erro={erros.nome}
          autoComplete="off"
        />
        <Campo
          rotulo="CPF ou CNPJ"
          value={dados.documento}
          onChange={(e) => mudar("documento", e.target.value.toUpperCase())}
          onBlur={(e) => {
            const documento = formatarDocumento(e.target.value);
            setDados((atual) => ({ ...atual, documento }));
          }}
          erro={erros.documento}
          ajuda="O CNPJ pode ter letras. Use só dados fictícios nesta demonstração."
          autoCapitalize="characters"
          autoComplete="off"
          spellCheck={false}
        />
        <Campo
          rotulo="E-mail (opcional)"
          type="email"
          value={dados.email}
          onChange={(e) => mudar("email", e.target.value)}
          erro={erros.email}
          ajuda="Para enviar a nota."
          autoComplete="off"
        />
      </div>
      {cliente && (
        <p className="text-secundario">
          A mudança vale para as próximas notas. As que já foram emitidas não
          mudam.
        </p>
      )}
      {situacao === "erro" && (
        <p role="alert" className="rounded-xl bg-erro-fundo p-4 text-erro">
          Não foi possível salvar. O que você digitou continua na tela. Tente
          de novo.
        </p>
      )}
      <Botao
        type="submit"
        ocupado={situacao === "salvando"}
        className="lg:self-start"
      >
        {cliente ? "Salvar alterações" : "Cadastrar cliente"}
      </Botao>
    </form>
  );
}
