import { LinkBotao } from "@/components/ui/botao";
import { IconeAlerta } from "@/components/ui/icones";
import type { SituacaoDoLimite } from "@/lib/dados";
import { formatarReais } from "@/lib/regras/dinheiro";
import { nivelDoLimite, type NivelLimite } from "@/lib/regras/limite";

const cores: Record<NivelLimite, string> = {
  normal: "bg-marca",
  atencao: "bg-atencao",
  ultrapassado: "bg-erro",
};

export function CartaoLimite({ situacao }: { situacao: SituacaoDoLimite }) {
  const { ano, faturadoCentavos, aguardandoCentavos, limite } = situacao;
  return (
    <section className="flex flex-col gap-4 rounded-2xl border border-borda bg-painel p-4 lg:p-5">
      <div>
        <h2 className="text-lg">Faturamento de {ano}</h2>
        <p className="mt-1 font-titulo text-3xl font-semibold break-words">
          {formatarReais(faturadoCentavos)}
        </p>
        {limite && (
          <p className="mt-1 text-secundario">
            de {formatarReais(limite.centavos)}
            {limite.proporcional && ", limite proporcional do ano de abertura"}
          </p>
        )}
      </div>
      {limite ? (
        <Medidor
          faturado={faturadoCentavos}
          limite={limite.centavos}
          ano={ano}
        />
      ) : (
        <>
          <p className="text-secundario">
            O limite de {ano} ainda não foi informado.
          </p>
          <LinkBotao href="/mais/empresa" variante="secundario">
            Informar o limite
          </LinkBotao>
        </>
      )}
      {aguardandoCentavos > 0 && (
        <p className="text-secundario">
          Mais {formatarReais(aguardandoCentavos)} aguardando autorização.
        </p>
      )}
    </section>
  );
}

function Medidor({
  faturado,
  limite,
  ano,
}: {
  faturado: number;
  limite: number;
  ano: number;
}) {
  const nivel = nivelDoLimite(faturado, limite);
  const porcento = Math.floor((faturado * 100) / limite);
  const resto = formatarReais(Math.abs(limite - faturado));
  return (
    <>
      <div>
        <div
          role="meter"
          aria-label={`Limite usado em ${ano}`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.min(porcento, 100)}
          aria-valuetext={`${porcento}% do limite`}
          className="relative h-3 rounded-full bg-suave"
        >
          <div
            className={`h-full rounded-full ${cores[nivel]}`}
            style={{ width: `${Math.min((faturado * 100) / limite, 100)}%` }}
          />
          {/* Marca de 80%, onde o aviso começa. */}
          <span className="absolute -inset-y-1 left-[80%] w-0.5 bg-texto ring-2 ring-painel" />
        </div>
        <div aria-hidden="true" className="relative mt-2 h-5 text-sm">
          <span className="absolute left-[80%] -translate-x-1/2 text-secundario">
            80%
          </span>
        </div>
      </div>
      {nivel === "normal" ? (
        <p>
          <strong className="font-semibold">{porcento}% usado.</strong> Sobram{" "}
          {resto}.
        </p>
      ) : (
        <div
          className={`flex gap-3 rounded-xl p-3 ${
            nivel === "atencao"
              ? "bg-atencao-fundo text-atencao"
              : "bg-erro-fundo text-erro"
          }`}
        >
          <IconeAlerta className="size-6" />
          <p className="min-w-0">
            <strong className="font-semibold">
              {nivel === "atencao"
                ? `Atenção: ${porcento}% do limite usado.`
                : "Limite ultrapassado."}
            </strong>{" "}
            {nivel === "atencao"
              ? `Sobram ${resto} até o fim do ano.`
              : `Você passou ${resto}. Fale com um contador.`}
          </p>
        </div>
      )}
    </>
  );
}
