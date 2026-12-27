"use client";

import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";
import { useAvisar } from "@/components/layout/avisos";
import { Botao, LinkBotao } from "@/components/ui/botao";
import { Confirmacao } from "@/components/ui/confirmacao";
import {
  EstadoCarregando,
  EstadoErro,
  EstadoVazio,
} from "@/components/ui/estados";
import { excluirVenda, obterSituacaoDoLimite, obterVenda } from "@/lib/dados";
import { formatarReais } from "@/lib/regras/dinheiro";
import { useDados } from "@/lib/usar-dados";
import { FormularioVenda } from "./formulario-venda";

/** Sem id, registra uma venda. Com id, edita ou exclui. */
export function TelaVenda({ id }: { id?: string }) {
  const router = useRouter();
  const avisar = useAvisar();
  const consulta = useDados(
    useCallback(async () => {
      const [limite, venda] = await Promise.all([
        obterSituacaoDoLimite(),
        id ? obterVenda(id) : null,
      ]);
      return { limite, venda };
    }, [id]),
  );
  const [exclusao, setExclusao] = useState<
    "fechada" | "aberta" | "excluindo" | "erro"
  >("fechada");

  if (consulta.estado === "carregando") return <EstadoCarregando />;
  if (consulta.estado === "erro") {
    return (
      <EstadoErro
        titulo="Não foi possível abrir esta tela"
        acao={<Botao onClick={consulta.tentarDeNovo}>Tentar de novo</Botao>}
      >
        Suas vendas continuam salvas. Tente de novo em alguns instantes.
      </EstadoErro>
    );
  }
  const { limite, venda } = consulta.dados;
  if (!id) return <FormularioVenda limite={limite} />;
  if (!venda) {
    return (
      <EstadoVazio
        titulo="Venda não encontrada"
        acao={<LinkBotao href="/mais/vendas">Ver vendas</LinkBotao>}
      >
        Ela pode ter sido excluída.
      </EstadoVazio>
    );
  }

  async function excluir(vendaId: string) {
    setExclusao("excluindo");
    try {
      await excluirVenda(vendaId);
      avisar("Venda excluída");
      router.push("/mais/vendas");
    } catch {
      setExclusao("erro");
    }
  }

  return (
    <>
      <FormularioVenda venda={venda} limite={limite} />
      <Botao
        variante="perigoLeve"
        className="lg:self-start"
        onClick={() => setExclusao("aberta")}
      >
        Excluir venda
      </Botao>
      {exclusao !== "fechada" && (
        <Confirmacao
          titulo="Excluir esta venda?"
          confirmar="Excluir venda"
          ocupado={exclusao === "excluindo"}
          erro={
            exclusao === "erro"
              ? "Não foi possível excluir. Tente de novo."
              : undefined
          }
          aoConfirmar={() => excluir(venda.id)}
          aoFechar={() => setExclusao("fechada")}
        >
          <p>
            <strong className="text-texto">
              {venda.descricao}, {formatarReais(venda.valorCentavos)}
            </strong>{" "}
            deixa de contar no seu faturamento. Isso não pode ser desfeito.
          </p>
        </Confirmacao>
      )}
    </>
  );
}
