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
import { excluirCliente, obterCliente } from "@/lib/dados";
import { useDados } from "@/lib/usar-dados";
import { FormularioCliente } from "../formulario-cliente";

export function EditarCliente({ id }: { id: string }) {
  const router = useRouter();
  const avisar = useAvisar();
  const consulta = useDados(useCallback(() => obterCliente(id), [id]));
  const [exclusao, setExclusao] = useState<
    "fechada" | "aberta" | "excluindo" | "erro"
  >("fechada");

  if (consulta.estado === "carregando") return <EstadoCarregando />;
  if (consulta.estado === "erro") {
    return (
      <EstadoErro
        titulo="Não foi possível abrir este cliente"
        acao={<Botao onClick={consulta.tentarDeNovo}>Tentar de novo</Botao>}
      >
        Nada foi apagado. Tente de novo em alguns instantes.
      </EstadoErro>
    );
  }
  const cliente = consulta.dados;
  if (!cliente) {
    return (
      <EstadoVazio
        titulo="Cliente não encontrado"
        acao={<LinkBotao href="/mais/clientes">Ver clientes</LinkBotao>}
      >
        Ele pode ter sido excluído.
      </EstadoVazio>
    );
  }

  async function excluir() {
    setExclusao("excluindo");
    try {
      await excluirCliente(id);
      avisar("Cliente excluído");
      router.push("/mais/clientes");
    } catch {
      setExclusao("erro");
    }
  }

  return (
    <>
      <FormularioCliente cliente={cliente} />
      <Botao
        variante="perigoLeve"
        className="lg:self-start"
        onClick={() => setExclusao("aberta")}
      >
        Excluir cliente
      </Botao>
      {exclusao !== "fechada" && (
        <Confirmacao
          titulo="Excluir este cliente?"
          confirmar="Excluir cliente"
          ocupado={exclusao === "excluindo"}
          erro={
            exclusao === "erro"
              ? "Não foi possível excluir. Tente de novo."
              : undefined
          }
          aoConfirmar={excluir}
          aoFechar={() => setExclusao("fechada")}
        >
          <p>
            <strong className="text-texto">{cliente.nome}</strong> sai da sua
            lista, e isso não pode ser desfeito. As notas já emitidas para este
            cliente continuam salvas.
          </p>
        </Confirmacao>
      )}
    </>
  );
}
