import { AvisoDemonstracao } from "@/components/layout/aviso-demonstracao";
import { Logo } from "@/components/ui/logo";
import { BotaoEntrar } from "./botao-entrar";

export default function Entrada() {
  return (
    <div className="flex flex-1 flex-col">
      <AvisoDemonstracao />
      <main className="flex flex-1 flex-col lg:flex-row">
        <section className="flex flex-1 flex-col justify-center gap-8 bg-marca px-6 py-12 text-painel lg:px-16">
          <Logo fundo="azul" className="text-6xl lg:text-8xl" />
          <h1 className="max-w-md text-3xl leading-tight lg:text-4xl">
            Suas notas, seu limite e seu DAS em um só lugar
          </h1>
        </section>
        <section className="flex flex-col justify-center px-6 py-10 lg:w-[28rem] lg:px-12">
          <h2 className="text-2xl">Conheça o Azuv</h2>
          <p className="mt-3 text-secundario">
            Entre sem senha e teste com uma empresa fictícia. O que você fizer
            fica salvo só neste navegador.
          </p>
          <p className="mt-3 text-secundario">
            Não use dados reais de clientes.
          </p>
          <BotaoEntrar />
        </section>
      </main>
    </div>
  );
}
