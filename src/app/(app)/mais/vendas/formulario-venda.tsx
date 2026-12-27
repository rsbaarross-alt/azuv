"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import { useAvisar } from "@/components/layout/avisos";
import { AvisoLimite } from "@/components/limite/aviso-limite";
import { Botao } from "@/components/ui/botao";
import { Campo } from "@/components/ui/campo";
import { MensagemErro } from "@/components/ui/mensagens";
import {
  salvarVenda,
  type SituacaoDoLimite,
  type VendaSemNota,
} from "@/lib/dados";
import { focarPrimeiroErro } from "@/lib/formulario";
import { anoDe, hoje } from "@/lib/regras/datas";
import { formatarValor, lerReais } from "@/lib/regras/dinheiro";
import { DESCRICAO_MAXIMA } from "@/lib/regras/nota";
import {
  regraDaVendaSemNota,
  validarVenda,
  type ErrosVenda,
} from "@/lib/regras/venda";

/** Sem venda, registra uma nova. Com venda, altera. */
export function FormularioVenda({
  venda,
  limite,
}: {
  venda?: VendaSemNota;
  limite: SituacaoDoLimite;
}) {
  const router = useRouter();
  const avisar = useAvisar();
  const formulario = useRef<HTMLFormElement>(null);
  const [data, setData] = useState(venda?.data ?? hoje());
  const [descricao, setDescricao] = useState(venda?.descricao ?? "");
  const [valor, setValor] = useState(
    venda ? formatarValor(venda.valorCentavos) : "",
  );
  const [erros, setErros] = useState<ErrosVenda>({});
  const [situacao, setSituacao] = useState<"parado" | "salvando" | "erro">(
    "parado",
  );

  const valorCentavos = lerReais(valor) ?? 0;
  // Ao editar, o valor antigo já está no faturamento e não pode contar duas
  // vezes.
  const jaContado =
    venda && anoDe(venda.data) === limite.ano ? venda.valorCentavos : 0;
  const semEsta = {
    ...limite,
    faturadoCentavos: limite.faturadoCentavos - jaContado,
  };

  const limparErro = (campo: keyof ErrosVenda) =>
    setErros((atual) => ({ ...atual, [campo]: undefined }));

  async function salvar(evento: FormEvent) {
    evento.preventDefault();
    const dados = { data, descricao, valorCentavos };
    const novos = validarVenda(dados);
    setErros(novos);
    if (Object.keys(novos).length > 0) {
      setSituacao("parado");
      focarPrimeiroErro(formulario.current);
      return;
    }
    setSituacao("salvando");
    try {
      await salvarVenda(dados, venda?.id);
      avisar(venda ? "Venda alterada" : "Venda registrada");
      router.push("/mais/vendas");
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
      <div className="flex flex-col gap-5 rounded-2xl border border-borda bg-painel p-4 lg:p-6">
        <Campo
          rotulo="O que foi vendido"
          value={descricao}
          maxLength={DESCRICAO_MAXIMA}
          onChange={(e) => {
            setDescricao(e.target.value);
            limparErro("descricao");
          }}
          erro={erros.descricao}
          autoComplete="off"
        />
        <Campo
          rotulo="Valor (R$)"
          inputMode="decimal"
          placeholder="0,00"
          value={valor}
          onChange={(e) => {
            setValor(e.target.value);
            limparErro("valorCentavos");
          }}
          onBlur={() => {
            const lido = lerReais(valor);
            if (lido !== null) setValor(formatarValor(lido));
          }}
          erro={erros.valorCentavos}
          autoComplete="off"
        />
        <Campo
          rotulo="Data da venda"
          type="date"
          max={hoje()}
          value={data}
          onChange={(e) => {
            setData(e.target.value);
            limparErro("data");
          }}
          erro={erros.data}
        />
      </div>
      {valorCentavos > 0 && data && anoDe(data) === limite.ano && (
        <AvisoLimite
          tipo="venda"
          situacao={semEsta}
          valorCentavos={valorCentavos}
        />
      )}
      <p className="text-secundario">
        Registre só o que não teve nota, para não contar duas vezes.{" "}
        {regraDaVendaSemNota(data || hoje())}
      </p>
      {situacao === "erro" && (
        <MensagemErro>
          Não foi possível salvar. O que você digitou continua na tela. Tente
          de novo.
        </MensagemErro>
      )}
      <Botao
        type="submit"
        ocupado={situacao === "salvando"}
        className="lg:self-start"
      >
        {venda ? "Salvar alterações" : "Registrar venda"}
      </Botao>
    </form>
  );
}
