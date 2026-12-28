import type { SituacaoNota } from "@/lib/dados";

const situacoes: Record<SituacaoNota, { nome: string; cor: string }> = {
  aguardando: {
    nome: "Aguardando autorização",
    cor: "bg-atencao-fundo text-atencao",
  },
  autorizada: { nome: "Autorizada", cor: "bg-suave text-marca-escuro" },
  recusada: { nome: "Recusada", cor: "bg-erro-fundo text-erro" },
  cancelada: { nome: "Cancelada", cor: "bg-erro-fundo text-erro" },
};

export function EtiquetaSituacao({ situacao }: { situacao: SituacaoNota }) {
  const { nome, cor } = situacoes[situacao];
  return (
    <span
      className={`inline-flex items-center rounded-lg px-2.5 py-1 text-sm font-semibold ${cor}`}
    >
      {nome}
    </span>
  );
}
