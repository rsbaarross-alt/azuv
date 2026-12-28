"use client";

import { useRouter, useSearchParams } from "next/navigation";
import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { AvisoLimite } from "@/components/limite/aviso-limite";
import { Botao } from "@/components/ui/botao";
import { Campo, CampoLongo } from "@/components/ui/campo";
import { EscolherNaLista } from "@/components/ui/escolher-na-lista";
import { MensagemErro } from "@/components/ui/mensagens";
import {
  emitirNota,
  type Cliente,
  type NotaEmitida,
  type Servico,
  type SituacaoDoLimite,
} from "@/lib/dados";
import { focarPrimeiroErro } from "@/lib/formulario";
import { formatarReais, formatarValor, lerReais } from "@/lib/regras/dinheiro";
import { formatarDocumento } from "@/lib/regras/documentos";
import { vaiUltrapassar } from "@/lib/regras/limite";
import {
  DESCRICAO_MAXIMA,
  erroNaDescricao,
  erroNoServico,
  formatarCodigoServico,
} from "@/lib/regras/nota";
import { EscolherCliente } from "./escolher-cliente";

const nomes = ["Cliente", "Serviço", "Valor", "Conferir"];

export function Passos({
  clientes,
  limite,
  servicos,
  servicoAnterior,
  corrigir,
}: {
  clientes: Cliente[];
  limite: SituacaoDoLimite;
  servicos: Servico[];
  /** Código usado na última nota, para não escolher de novo toda vez. */
  servicoAnterior?: string;
  /** Nota recusada que a pessoa está corrigindo. */
  corrigir?: NotaEmitida;
}) {
  const router = useRouter();
  const parametros = useSearchParams();
  const formulario = useRef<HTMLFormElement>(null);
  const titulo = useRef<HTMLHeadingElement>(null);

  const [clienteId, setClienteId] = useState(
    corrigir?.clienteId ?? parametros.get("cliente") ?? "",
  );
  const [codigoServico, setCodigoServico] = useState(
    (corrigir ? corrigir.servico?.codigo : servicoAnterior) ?? "",
  );
  const [descricao, setDescricao] = useState(corrigir?.descricao ?? "");
  const [valor, setValor] = useState(
    corrigir ? formatarValor(corrigir.valorCentavos) : "",
  );
  const [simularRecusa, setSimularRecusa] = useState(false);
  const [mostrarErros, setMostrarErros] = useState(false);
  const [situacao, setSituacao] = useState<"parado" | "emitindo" | "erro">(
    "parado",
  );

  const cliente = clientes.find((c) => c.id === clienteId);
  const servico = servicos.find((s) => s.codigo === codigoServico);
  const valorCentavos = lerReais(valor) ?? 0;
  const errosPorPasso = [
    cliente ? undefined : "Escolha um cliente.",
    erroNoServico(servico) ?? erroNaDescricao(descricao),
    valorCentavos > 0
      ? undefined
      : "Informe um valor maior que zero. Exemplo: 1.234,56",
  ];

  // O passo fica no endereço, para o botão voltar do celular funcionar.
  // Ninguém pula um passo que ainda está incompleto.
  const pedido = Number(parametros.get("passo")) || 1;
  const incompleto = errosPorPasso.findIndex(Boolean);
  const maximo = incompleto < 0 ? 4 : incompleto + 1;
  const passo = Math.min(Math.max(1, Math.trunc(pedido)), maximo);
  const erro = mostrarErros ? errosPorPasso[passo - 1] : undefined;

  const passoAnterior = useRef(passo);
  useEffect(() => {
    if (passoAnterior.current === passo) return;
    passoAnterior.current = passo;
    window.scrollTo(0, 0);
    titulo.current?.focus({ preventScroll: true });
  }, [passo]);

  function irPara(novo: number) {
    setMostrarErros(false);
    setSituacao("parado");
    const novos = new URLSearchParams({ passo: String(novo) });
    if (corrigir) novos.set("corrigir", corrigir.id);
    window.history.pushState(null, "", `/emitir?${novos}`);
  }

  async function avancar(evento: FormEvent) {
    evento.preventDefault();
    if (errosPorPasso[passo - 1]) {
      setMostrarErros(true);
      focarPrimeiroErro(formulario.current);
      return;
    }
    if (passo < 4) return irPara(passo + 1);
    if (!cliente || !servico) return;

    setSituacao("emitindo");
    try {
      const nota = await emitirNota({
        cliente,
        servico,
        descricao,
        valorCentavos,
        corrigirId: corrigir?.id,
        simularRecusa,
      });
      router.replace(`/notas/${nota.id}`);
    } catch {
      setSituacao("erro");
    }
  }

  const ultrapassa =
    limite.limite !== null &&
    vaiUltrapassar(
      limite.faturadoCentavos + limite.aguardandoCentavos,
      valorCentavos,
      limite.limite.centavos,
    );

  return (
    <form
      ref={formulario}
      noValidate
      onSubmit={avancar}
      className="flex flex-col gap-6"
    >
      <div>
        <div aria-hidden="true" className="mb-4 grid grid-cols-4 gap-2">
          {nomes.map((nome, i) => (
            <span
              key={nome}
              className={`h-1.5 rounded-full ${i < passo ? "bg-marca" : "bg-borda"}`}
            />
          ))}
        </div>
        <p className="text-secundario">Passo {passo} de 4</p>
        <h2 ref={titulo} tabIndex={-1} className="text-2xl outline-none">
          {nomes[passo - 1]}
        </h2>
      </div>

      {passo === 1 && (
        <EscolherCliente
          clientes={clientes}
          escolhido={clienteId}
          aoEscolher={setClienteId}
          erro={erro}
        />
      )}

      {corrigir?.recusa && (
        <p className="rounded-xl bg-erro-fundo p-4 text-erro">
          <strong className="font-semibold">Motivo da recusa:</strong>{" "}
          {corrigir.recusa.motivo}
        </p>
      )}

      {passo === 2 && (
        <>
          <EscolherNaLista
            rotulo="Tipo de serviço"
            itens={servicos}
            escolhido={servico}
            aoEscolher={({ codigo }) => setCodigoServico(codigo)}
            formatarCodigo={formatarCodigoServico}
            ajuda="Lista oficial. Procure uma palavra, como visual, manutenção ou aulas."
            erro={servico || mostrarErros ? erroNoServico(servico) : undefined}
          />
          <CampoLongo
            rotulo="Descrição do serviço"
            value={descricao}
            onChange={(e) => setDescricao(e.target.value)}
            maxLength={DESCRICAO_MAXIMA}
            ajuda="Conte o que foi feito. Exemplo: criação de cardápio."
            erro={mostrarErros ? erroNaDescricao(descricao) : undefined}
          />
        </>
      )}

      {passo === 3 && (
        <>
          <Campo
            rotulo="Valor da nota (R$)"
            inputMode="decimal"
            autoComplete="off"
            placeholder="0,00"
            value={valor}
            onChange={(e) => setValor(e.target.value)}
            onBlur={() => {
              const lido = lerReais(valor);
              if (lido !== null) {
                setValor(formatarValor(lido));
              }
            }}
            erro={erro}
          />
          <AvisoLimite
            tipo="nota"
            situacao={limite}
            valorCentavos={valorCentavos}
          />
        </>
      )}

      {passo === 4 && cliente && (
        <>
          <dl className="divide-y divide-borda rounded-2xl border border-borda bg-painel px-4">
            <Linha nome="Cliente" aoMudar={() => irPara(1)}>
              {cliente.nome}
              <span className="block font-normal text-secundario">
                {formatarDocumento(cliente.documento)}
              </span>
            </Linha>
            <Linha nome="Serviço" aoMudar={() => irPara(2)}>
              <span className="whitespace-pre-line">{descricao.trim()}</span>
              {servico && (
                <span className="block font-normal text-secundario">
                  {formatarCodigoServico(servico.codigo)}, {servico.nome}
                </span>
              )}
            </Linha>
            <Linha nome="Valor" aoMudar={() => irPara(3)}>
              <span className="font-titulo text-2xl">
                {formatarReais(valorCentavos)}
              </span>
            </Linha>
          </dl>
          <AvisoLimite
            tipo="nota"
            situacao={limite}
            valorCentavos={valorCentavos}
          />
          <label className="flex min-h-11 cursor-pointer items-center gap-3">
            <input
              type="checkbox"
              checked={simularRecusa}
              onChange={(e) => setSimularRecusa(e.target.checked)}
              className="size-5 shrink-0 accent-marca"
            />
            Simular uma nota recusada
          </label>
          <p className="text-secundario">
            A emissão é simulada. Esta nota não tem valor fiscal.
          </p>
        </>
      )}

      {situacao === "erro" && (
        <MensagemErro>
          Não foi possível emitir. Nenhuma nota foi enviada, e o que você
          preencheu continua na tela. Confira a internet e tente de novo.
        </MensagemErro>
      )}

      {!(passo === 1 && clientes.length === 0) && (
        <div className="flex flex-col-reverse gap-3 sm:flex-row">
          {passo > 1 && (
            <Botao
              variante="secundario"
              disabled={situacao === "emitindo"}
              onClick={() => irPara(passo - 1)}
            >
              Voltar
            </Botao>
          )}
          <Botao type="submit" ocupado={situacao === "emitindo"}>
            {passo < 4
              ? "Continuar"
              : ultrapassa
                ? "Emitir mesmo assim"
                : "Emitir nota simulada"}
          </Botao>
        </div>
      )}
    </form>
  );
}

function Linha({
  nome,
  aoMudar,
  children,
}: {
  nome: string;
  aoMudar: () => void;
  children: ReactNode;
}) {
  return (
    <div className="grid grid-cols-[1fr_auto] gap-x-3 py-4">
      <dt className="text-secundario">{nome}</dt>
      <dd className="col-start-1 min-w-0 font-semibold break-words">
        {children}
      </dd>
      <dd className="col-start-2 row-span-2 row-start-1">
        <button
          type="button"
          onClick={aoMudar}
          aria-label={`Mudar ${nome.toLowerCase()}`}
          className="min-h-11 rounded-lg px-3 font-semibold text-marca hover:bg-suave"
        >
          Mudar
        </button>
      </dd>
    </div>
  );
}
