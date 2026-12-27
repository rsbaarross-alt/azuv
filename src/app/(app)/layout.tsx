import { ProvedorAvisos } from "@/components/layout/avisos";
import { AvisoDemonstracao } from "@/components/layout/aviso-demonstracao";
import { MenuCelular, MenuComputador } from "@/components/layout/menu";
import { Protecao } from "@/components/layout/protecao";
import { Logo } from "@/components/ui/logo";

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex flex-1">
      <a
        href="#conteudo"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-20 focus:rounded-xl focus:bg-marca focus:px-4 focus:py-3 focus:text-painel"
      >
        Ir para o conteúdo
      </a>
      <MenuComputador />
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="sticky top-0 z-10">
          <AvisoDemonstracao />
        </div>
        <header className="px-4 pt-5 lg:hidden">
          <Logo className="text-[28px]" />
        </header>
        <main
          id="conteudo"
          tabIndex={-1}
          className="mx-auto w-full max-w-4xl flex-1 px-4 pt-5 pb-32 outline-none lg:px-10 lg:pt-10 lg:pb-12"
        >
          <Protecao>
            <ProvedorAvisos>{children}</ProvedorAvisos>
          </Protecao>
        </main>
      </div>
      <MenuCelular />
    </div>
  );
}
