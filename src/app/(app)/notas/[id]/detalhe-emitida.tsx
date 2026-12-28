"use client";

import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";
import { useAvisar } from "@/components/layout/avisos";
import { ResumoNota } from "@/components/notas/resumo-nota";
import { useAcompanhamento } from "@/components/notas/usar-acompanhamento";
import { Botao, LinkBotao } from "@/components/ui/botao";
import { Confirmacao } from "@/components/ui/confirmacao";
import {
  EstadoCarregando,
  EstadoErro,
  EstadoVazio,
} from "@/components/ui/estados";
import { MensagemAtencao } from "@/components/ui/mensagens";
import {
  cancelarNota,
  excluirNotaRecusada,
  obterNotaEmitida,
} from "@/lib/dados";
import { formatarData } from "@/lib/regras/datas";
import { useDados } from "@/lib/usar-dados";
import { JanelaEmail } from "./janela-email";

export function DetalheEmitida({ id }: { id: string }) {
  const router = useRouter();
  const avisar = useAvisar();
  const buscar = useCallback(() => obterNotaEmitida(id), [id]);
  const consulta = useDados(buscar);
  const [enviando, setEnviando] = useState(false);
  const [cancelamento, setCancelamento] = useState<
    "fechado" | "aberto" | "cancelando" | "erro"
  >("fechado");

  const [exclusao, setExclusao] = useState<
    "fechado" | "aberto" | "excluindo" | "erro"
  >("fechado");

  const { trocar } = consulta;
  const nota = consulta.estado === "pronto" ? consulta.dados : null;
  useAcompanhamento(nota?.situacao === "aguardando", () => {
    buscar().then(
      (atual) => {
        trocar(atual);
        if (atual?.situacao === "autorizada") avisar("Nota autorizada");
      },
      () => {},
    );
  });

  if (consulta.estado === "carregando") return <EstadoCarregando />;
  if (consulta.estado === "erro") {
    return (
      <EstadoErro
        titulo="Não foi possível abrir esta nota"
        acao={<Botao onClick={consulta.tentarDeNovo}>Tentar de novo</Botao>}
      >
        Nada foi apagado. Tente de novo em alguns instantes.
      </EstadoErro>
    );
  }
  if (!nota) {
    return (
      <EstadoVazio
        titulo="Nota não encontrada"
        acao={<LinkBotao href="/notas">Ver notas</LinkBotao>}
      >
        O endereço pode estar errado, ou a nota está em outro navegador.
      </EstadoVazio>
    );
  }

  async function cancelar() {
    setCancelamento("cancelando");
    try {
      trocar(await cancelarNota(id));
      setCancelamento("fechado");
      avisar("Nota cancelada");
    } catch {
      setCancelamento("erro");
    }
  }

  async function excluir() {
    setExclusao("excluindo");
    try {
      await excluirNotaRecusada(id);
      avisar("Nota recusada excluída");
      router.replace("/notas");
    } catch {
      setExclusao("erro");
    }
  }

  return (
    <>
      {nota.situacao === "recusada" && (
        <div role="alert" className="rounded-xl bg-erro-fundo p-4 text-erro">
          <p className="font-semibold">Nota recusada</p>
          {nota.recusa && (
            <p className="mt-1">
              {nota.recusa.motivo} Código {nota.recusa.codigo}.
            </p>
          )}
          <p className="mt-1">
            Ela não vale e não soma no faturamento. Confira os dados e emita de
            novo. Este motivo é um exemplo da demonstração.
          </p>
        </div>
      )}
      {nota.situacao === "aguardando" && (
        <MensagemAtencao>
          <p className="font-semibold">Aguardando autorização</p>
          <p className="mt-1">
            Leva alguns segundos nesta simulação. A tela se atualiza sozinha, e
            você pode sair daqui sem perder a nota.
          </p>
        </MensagemAtencao>
      )}
      <ResumoNota nota={nota} papel="Cliente" parte={nota.cliente} />
      {nota.envio && (
        <p className="text-secundario">
          Último envio simulado: {nota.envio.para}, em{" "}
          {formatarData(nota.envio.data)}.
        </p>
      )}
      {nota.situacao === "cancelada" && (
        <p className="text-secundario">
          Esta nota não soma no seu faturamento.
        </p>
      )}
      {nota.situacao === "autorizada" && (
        <div className="flex flex-col gap-3 sm:flex-row">
          <Botao onClick={() => setEnviando(true)}>Enviar por e-mail</Botao>
          <Botao
            variante="perigoLeve"
            onClick={() => setCancelamento("aberto")}
          >
            Cancelar nota
          </Botao>
        </div>
      )}
      {nota.situacao === "recusada" && (
        <div className="flex flex-col gap-3 sm:flex-row">
          <LinkBotao href={`/emitir?corrigir=${nota.id}&passo=4`}>
            Corrigir e emitir de novo
          </LinkBotao>
          <Botao variante="perigoLeve" onClick={() => setExclusao("aberto")}>
            Excluir
          </Botao>
        </div>
      )}
      {exclusao !== "fechado" && (
        <Confirmacao
          titulo="Excluir a nota recusada?"
          confirmar="Excluir"
          ocupado={exclusao === "excluindo"}
          erro={
            exclusao === "erro"
              ? "Não foi possível excluir. Tente de novo."
              : undefined
          }
          aoConfirmar={excluir}
          aoFechar={() => setExclusao("fechado")}
        >
          <p>O que você preencheu será apagado. Isso não pode ser desfeito.</p>
        </Confirmacao>
      )}
      {enviando && (
        <JanelaEmail
          nota={nota}
          aoFechar={() => setEnviando(false)}
          aoEnviar={(atual) => {
            trocar(atual);
            setEnviando(false);
            avisar("Envio simulado concluído");
          }}
        />
      )}
      {cancelamento !== "fechado" && (
        <Confirmacao
          titulo={`Cancelar a nota ${nota.numero}?`}
          confirmar="Cancelar nota"
          ocupado={cancelamento === "cancelando"}
          erro={
            cancelamento === "erro"
              ? "Não foi possível cancelar. A nota continua autorizada. Tente de novo."
              : undefined
          }
          aoConfirmar={cancelar}
          aoFechar={() => setCancelamento("fechado")}
        >
          <p>
            Ela sai do seu faturamento, mas continua na lista como cancelada.
            Isso não pode ser desfeito.
          </p>
        </Confirmacao>
      )}
    </>
  );
}
