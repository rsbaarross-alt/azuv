"use client";

import { useCallback, useState } from "react";
import {
  CartoesNotas,
  type NotaDaLista,
} from "@/components/notas/cartoes-notas";
import { useAcompanhamento } from "@/components/notas/usar-acompanhamento";
import { Botao, LinkBotao } from "@/components/ui/botao";
import { Campo } from "@/components/ui/campo";
import {
  EstadoCarregando,
  EstadoErro,
  EstadoVazio,
} from "@/components/ui/estados";
import { IconeBusca, IconeNotas } from "@/components/ui/icones";
import { listarNotasEmitidas, listarNotasRecebidas } from "@/lib/dados";
import { combina } from "@/lib/regras/busca";
import { formatarData } from "@/lib/regras/datas";
import { formatarReais } from "@/lib/regras/dinheiro";
import { useDados } from "@/lib/usar-dados";

type Aba = "emitidas" | "recebidas";

async function buscarItens(aba: Aba): Promise<NotaDaLista[]> {
  if (aba === "recebidas") {
    return (await listarNotasRecebidas()).map((nota) => ({
      ...nota,
      parte: nota.prestador,
      href: `/notas/recebidas/${nota.id}`,
    }));
  }
  return (await listarNotasEmitidas()).map((nota) => ({
    ...nota,
    parte: nota.cliente,
    href: `/notas/${nota.id}`,
  }));
}

export function ListaNotas({ aba }: { aba: Aba }) {
  const buscar = useCallback(() => buscarItens(aba), [aba]);
  const consulta = useDados(buscar);
  const [busca, setBusca] = useState("");

  const { trocar } = consulta;
  useAcompanhamento(
    consulta.estado === "pronto" &&
      consulta.dados.some((nota) => nota.situacao === "aguardando"),
    () => void buscar().then(trocar, () => {}),
  );

  if (consulta.estado === "carregando") return <EstadoCarregando />;
  if (consulta.estado === "erro") {
    return (
      <EstadoErro
        titulo="Não foi possível abrir as notas"
        acao={<Botao onClick={consulta.tentarDeNovo}>Tentar de novo</Botao>}
      >
        Nada foi apagado. Tente de novo em alguns instantes.
      </EstadoErro>
    );
  }
  if (consulta.dados.length === 0) {
    return aba === "emitidas" ? (
      <EstadoVazio
        icone={<IconeNotas className="size-7" />}
        titulo="Nenhuma nota emitida"
        acao={<LinkBotao href="/emitir">Emitir nota</LinkBotao>}
      >
        As notas que você emitir aparecem aqui.
      </EstadoVazio>
    ) : (
      <EstadoVazio
        icone={<IconeNotas className="size-7" />}
        titulo="Nenhuma nota recebida"
      >
        As notas de serviços que você contratar aparecem aqui.
      </EstadoVazio>
    );
  }

  const encontradas = consulta.dados.filter((nota) =>
    combina(
      busca,
      [
        nota.parte.nome,
        nota.descricao,
        nota.numero === null ? "" : `nota ${nota.numero}`,
        formatarData(nota.data),
        formatarReais(nota.valorCentavos),
      ],
      nota.parte.documento,
    ),
  );

  return (
    <>
      <Campo
        rotulo="Buscar nota"
        type="search"
        placeholder="Nome, serviço, número ou valor"
        value={busca}
        onChange={(e) => setBusca(e.target.value)}
      />
      <p role="status" className="sr-only">
        {encontradas.length === 1
          ? "1 nota na lista"
          : `${encontradas.length} notas na lista`}
      </p>
      {encontradas.length === 0 ? (
        <EstadoVazio
          icone={<IconeBusca className="size-7" />}
          titulo="Nenhuma nota encontrada"
          acao={
            <Botao variante="secundario" onClick={() => setBusca("")}>
              Limpar busca
            </Botao>
          }
        >
          Confira o que você digitou ou busque por outro dado.
        </EstadoVazio>
      ) : (
        <CartoesNotas notas={encontradas} />
      )}
    </>
  );
}
