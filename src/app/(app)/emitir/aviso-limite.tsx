import Link from "next/link";
import { MensagemAtencao } from "@/components/ui/mensagens";
import type { SituacaoDoLimite } from "@/lib/dados";
import { formatarReais } from "@/lib/regras/dinheiro";
import { nivelDoLimite } from "@/lib/regras/limite";

/** Mostra como o limite do ano fica com a nota que está sendo criada. */
export function AvisoLimite({
  situacao,
  valorCentavos,
}: {
  situacao: SituacaoDoLimite;
  valorCentavos: number;
}) {
  const { ano, limite, faturadoCentavos, aguardandoCentavos } = situacao;
  if (!limite) {
    return (
      <MensagemAtencao>
        <p>
          O limite de {ano} ainda não foi informado, então não dá para avisar se
          esta nota ultrapassa.
        </p>
        <Link
          href="/mais/empresa"
          className="inline-flex min-h-11 items-center font-semibold underline"
        >
          Informar o limite
        </Link>
      </MensagemAtencao>
    );
  }

  const total = faturadoCentavos + aguardandoCentavos + valorCentavos;
  const nivel = nivelDoLimite(total, limite.centavos);
  if (nivel === "ultrapassado") {
    return (
      <MensagemAtencao>
        <p className="font-semibold">
          Seu faturamento de {ano} fica {formatarReais(total - limite.centavos)}{" "}
          acima do limite.
        </p>
        <p className="mt-1">
          Com esta nota, o total vai a {formatarReais(total)}. O limite da sua
          empresa é {formatarReais(limite.centavos)}. Fale com um contador antes
          de emitir uma nota de verdade.
        </p>
      </MensagemAtencao>
    );
  }
  const resto = formatarReais(limite.centavos - total);
  if (nivel === "atencao") {
    return (
      <MensagemAtencao>
        <p className="font-semibold">
          Com esta nota, você usa{" "}
          {Math.floor((total * 100) / limite.centavos)}% do limite de {ano}.
        </p>
        <p className="mt-1">Sobram {resto} até o fim do ano.</p>
      </MensagemAtencao>
    );
  }
  return (
    <p role="status" className="text-secundario">
      Depois desta nota, sobram {resto} do seu limite de {ano}.
    </p>
  );
}
