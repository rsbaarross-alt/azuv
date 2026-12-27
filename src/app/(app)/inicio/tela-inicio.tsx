"use client";

import Link from "next/link";
import { CartoesNotas } from "@/components/notas/cartoes-notas";
import { useAcompanhamento } from "@/components/notas/usar-acompanhamento";
import { Botao, LinkBotao } from "@/components/ui/botao";
import {
  EstadoCarregando,
  EstadoErro,
  EstadoVazio,
} from "@/components/ui/estados";
import { IconeNotas } from "@/components/ui/icones";
import { obterResumo } from "@/lib/dados";
import { nivelDoLimite } from "@/lib/regras/limite";
import { useDados } from "@/lib/usar-dados";
import { CartaoDas } from "./cartao-das";
import { CartaoLimite } from "./cartao-limite";

export function TelaInicio() {
  const consulta = useDados(obterResumo);
  const { trocar } = consulta;
  useAcompanhamento(
    consulta.estado === "pronto" &&
      consulta.dados.limite.aguardandoCentavos > 0,
    () => void obterResumo().then(trocar, () => {}),
  );

  if (consulta.estado === "carregando") return <EstadoCarregando />;
  if (consulta.estado === "erro") {
    return (
      <EstadoErro
        titulo="Não foi possível abrir o resumo"
        acao={<Botao onClick={consulta.tentarDeNovo}>Tentar de novo</Botao>}
      >
        Nada foi apagado. Tente de novo em alguns instantes.
      </EstadoErro>
    );
  }

  const { nomeDaEmpresa, das, limite, ultimasNotas } = consulta.dados;
  const cartaoLimite = <CartaoLimite situacao={limite} />;
  // Perto ou acima do limite, este cartão vem primeiro, para o aviso
  // aparecer no celular sem precisar rolar a tela.
  const limiteEmAlerta =
    limite.limite !== null &&
    nivelDoLimite(limite.faturadoCentavos, limite.limite.centavos) !== "normal";
  return (
    <>
      <p className="-mt-4 break-words text-secundario">{nomeDaEmpresa}</p>
      <div className="grid gap-4 lg:grid-cols-2">
        {limiteEmAlerta && cartaoLimite}
        <CartaoDas {...das} />
        {!limiteEmAlerta && cartaoLimite}
      </div>
      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-xl">Últimas notas</h2>
          {ultimasNotas.length > 0 && (
            <Link
              href="/notas"
              className="-mr-2 inline-flex min-h-11 items-center rounded-lg px-2 font-semibold text-marca"
            >
              Ver todas
            </Link>
          )}
        </div>
        {ultimasNotas.length === 0 ? (
          <EstadoVazio
            icone={<IconeNotas className="size-7" />}
            titulo="Nenhuma nota emitida"
            acao={<LinkBotao href="/emitir">Emitir nota</LinkBotao>}
          >
            As notas que você emitir aparecem aqui.
          </EstadoVazio>
        ) : (
          <CartoesNotas
            notas={ultimasNotas.map((nota) => ({
              ...nota,
              parte: nota.cliente,
              href: `/notas/${nota.id}`,
            }))}
          />
        )}
      </section>
    </>
  );
}
