"use client";

import { useRef, useState, type FormEvent } from "react";
import { Botao } from "@/components/ui/botao";
import { Campo } from "@/components/ui/campo";
import { EscolherNaLista } from "@/components/ui/escolher-na-lista";
import { IconeCerto } from "@/components/ui/icones";
import {
  salvarConfiguracao,
  type Configuracao,
  type Empresa,
  type Municipio,
} from "@/lib/dados";
import { focarPrimeiroErro } from "@/lib/formulario";
import { anoDe, dataValida, hoje } from "@/lib/regras/datas";
import { formatarReais, formatarValor, lerReais } from "@/lib/regras/dinheiro";
import { formatarDocumento } from "@/lib/regras/documentos";
import { validarEmpresa, type ErrosEmpresa } from "@/lib/regras/empresa";
import { calcularLimite } from "@/lib/regras/limite";

type ValoresTexto = { ano: number; limite: string; das: string };
type Situacao = "parado" | "salvando" | "salvo" | "erro" | "revisar";

function prepararValores({ valores }: Configuracao): ValoresTexto[] {
  const textos = valores.map((v) => ({
    ano: v.ano,
    limite: formatarValor(v.limiteAnualCentavos),
    das: formatarValor(v.dasMensalCentavos),
  }));
  // Ano sem valor conferido aparece em branco, para a pessoa preencher.
  const anoAtual = anoDe(hoje());
  if (!textos.some((v) => v.ano === anoAtual)) {
    textos.push({ ano: anoAtual, limite: "", das: "" });
  }
  return textos;
}

function lerPositivo(texto: string): number | null {
  const centavos = lerReais(texto);
  return centavos !== null && centavos > 0 ? centavos : null;
}

function resumoDoLimite(texto: string, dataAbertura: string, ano: number) {
  const centavos = lerPositivo(texto);
  if (centavos === null || !dataValida(dataAbertura)) return null;
  const limite = calcularLimite(centavos, dataAbertura, ano);
  if (limite.mesesDeAtividade === 0) {
    return "A empresa ainda não existia neste ano.";
  }
  const valor = formatarReais(limite.centavos);
  if (!limite.proporcional) return `Limite da sua empresa: ${valor}.`;
  const meses =
    limite.mesesDeAtividade === 1
      ? "1 mês"
      : `${limite.mesesDeAtividade} meses`;
  return `Limite da sua empresa: ${valor}, proporcional a ${meses} de atividade no ano de abertura.`;
}

export function FormularioEmpresa({
  inicial,
  municipios,
}: {
  inicial: Configuracao;
  municipios: Municipio[];
}) {
  const formulario = useRef<HTMLFormElement>(null);
  const [empresa, setEmpresa] = useState<Empresa>({
    ...inicial.empresa,
    cnpj: formatarDocumento(inicial.empresa.cnpj),
  });
  const [valores, setValores] = useState(() => prepararValores(inicial));
  const [erros, setErros] = useState<ErrosEmpresa>({});
  const [conferirValores, setConferirValores] = useState(false);
  const [situacao, setSituacao] = useState<Situacao>("parado");

  function mudar(campo: keyof Empresa, valor: string) {
    setEmpresa((atual) => ({ ...atual, [campo]: valor }));
    setErros((atual) => ({ ...atual, [campo]: undefined }));
    setSituacao("parado");
  }

  function mudarValor(ano: number, campo: "limite" | "das", texto: string) {
    setValores((atual) =>
      atual.map((v) => (v.ano === ano ? { ...v, [campo]: texto } : v)),
    );
    setSituacao("parado");
  }

  function arrumarValor(ano: number, campo: "limite" | "das", texto: string) {
    const centavos = lerReais(texto);
    if (centavos === null) return;
    setValores((atual) =>
      atual.map((v) =>
        v.ano === ano ? { ...v, [campo]: formatarValor(centavos) } : v,
      ),
    );
  }

  const erroDoValor = (texto: string) =>
    conferirValores && lerPositivo(texto) === null
      ? "Informe um valor maior que zero. Exemplo: 1.234,56"
      : undefined;

  async function salvar(evento: FormEvent) {
    evento.preventDefault();
    const novosErros = validarEmpresa(empresa);
    setErros(novosErros);
    setConferirValores(true);

    const lidos = valores.flatMap(({ ano, limite, das }) => {
      const limiteAnualCentavos = lerPositivo(limite);
      const dasMensalCentavos = lerPositivo(das);
      return limiteAnualCentavos === null || dasMensalCentavos === null
        ? []
        : [{ ano, limiteAnualCentavos, dasMensalCentavos }];
    });
    if (Object.keys(novosErros).length > 0 || lidos.length < valores.length) {
      setSituacao("revisar");
      focarPrimeiroErro(formulario.current);
      return;
    }

    setSituacao("salvando");
    try {
      await salvarConfiguracao({ empresa, valores: lidos });
      setSituacao("salvo");
    } catch {
      setSituacao("erro");
    }
  }

  return (
    <form
      ref={formulario}
      noValidate
      onSubmit={salvar}
      className="flex flex-col gap-6"
    >
      <fieldset className="rounded-2xl border border-borda bg-painel p-4 lg:p-6">
        <legend className="sr-only">Cadastro</legend>
        <h2 className="mb-4 text-xl">Cadastro</h2>
        <div className="grid gap-5 lg:grid-cols-2">
          <Campo
            rotulo="Nome da empresa"
            value={empresa.nome}
            onChange={(e) => mudar("nome", e.target.value)}
            erro={erros.nome}
            autoComplete="off"
          />
          <Campo
            rotulo="Nome fantasia (opcional)"
            value={empresa.nomeFantasia}
            onChange={(e) => mudar("nomeFantasia", e.target.value)}
            autoComplete="off"
          />
          <Campo
            rotulo="CNPJ"
            value={empresa.cnpj}
            onChange={(e) => mudar("cnpj", e.target.value.toUpperCase())}
            onBlur={(e) =>
              setEmpresa((atual) => ({
                ...atual,
                cnpj: formatarDocumento(e.target.value),
              }))
            }
            erro={erros.cnpj}
            ajuda="Pode ter letras e números."
            autoCapitalize="characters"
            autoComplete="off"
            spellCheck={false}
          />
          <Campo
            rotulo="Data de abertura"
            type="date"
            max={hoje()}
            value={empresa.dataAbertura}
            onChange={(e) => mudar("dataAbertura", e.target.value)}
            erro={erros.dataAbertura}
            ajuda="Usada no limite do ano de abertura."
          />
          <Campo
            rotulo="E-mail"
            type="email"
            value={empresa.email}
            onChange={(e) => mudar("email", e.target.value)}
            erro={erros.email}
            autoComplete="off"
          />
          <EscolherNaLista
            rotulo="Cidade"
            itens={municipios}
            escolhido={municipios.find(
              ({ codigo }) => codigo === empresa.codigoMunicipio,
            )}
            aoEscolher={({ codigo, nome }) => {
              mudar("codigoMunicipio", codigo);
              mudar("cidade", nome);
            }}
            ajuda="Escreva o nome e toque na sua cidade."
            erro={erros.codigoMunicipio}
          />
        </div>
      </fieldset>

      {valores.map(({ ano, limite, das }) => (
        <fieldset
          key={ano}
          className="rounded-2xl border border-borda bg-painel p-4 lg:p-6"
        >
          <legend className="sr-only">Valores de {ano}</legend>
          <h2 className="mb-4 text-xl">Valores de {ano}</h2>
          <div className="grid gap-5 lg:grid-cols-2">
            <Campo
              rotulo="Limite anual do MEI (R$)"
              inputMode="decimal"
              autoComplete="off"
              value={limite}
              onChange={(e) => mudarValor(ano, "limite", e.target.value)}
              onBlur={(e) => arrumarValor(ano, "limite", e.target.value)}
              erro={erroDoValor(limite)}
            />
            <Campo
              rotulo="DAS por mês (R$)"
              inputMode="decimal"
              autoComplete="off"
              value={das}
              onChange={(e) => mudarValor(ano, "das", e.target.value)}
              onBlur={(e) => arrumarValor(ano, "das", e.target.value)}
              erro={erroDoValor(das)}
              ajuda="O exemplo é de quem presta só serviços."
            />
          </div>
          <p aria-live="polite" className="mt-4 text-secundario">
            {resumoDoLimite(limite, empresa.dataAbertura, ano)}
          </p>
        </fieldset>
      ))}

      <p className="text-secundario">
        O governo pode mudar esses valores. Confira no Portal do Simples
        Nacional antes de alterar.
      </p>

      {situacao === "salvo" && (
        <p
          role="status"
          className="flex items-center gap-2 rounded-xl bg-suave p-4 font-semibold text-marca-escuro"
        >
          <IconeCerto className="size-5" />
          Dados salvos neste navegador.
        </p>
      )}
      {(situacao === "erro" || situacao === "revisar") && (
        <p role="alert" className="rounded-xl bg-erro-fundo p-4 text-erro">
          {situacao === "erro"
            ? "Não foi possível salvar. O que você digitou continua na tela. Tente de novo."
            : "Nada foi salvo. Corrija os campos marcados."}
        </p>
      )}
      <Botao
        type="submit"
        ocupado={situacao === "salvando"}
        className="lg:self-start"
      >
        Salvar dados
      </Botao>
    </form>
  );
}
