import { hoje } from "../regras/datas";
import { listarDas } from "../regras/obrigacoes";
import { gravar, ler } from "./armazenamento";
import type {
  Cliente,
  DasPago,
  Empresa,
  NotaEmitida,
  NotaRecebida,
  Servico,
  ValoresDoAno,
  VendaSemNota,
} from "./tipos";

/* Tudo aqui é fictício. Os CNPJs têm letras que formam palavras, os CPFs são
   números usados em testes e os e-mails usam example.com, que não existe. */

export const empresaExemplo: Empresa = {
  nome: "Empresa Fictícia de Design",
  nomeFantasia: "Estúdio Exemplo",
  cnpj: "AZUVDEMO000193",
  dataAbertura: "2026-03-16",
  email: "contato@example.com",
  cidade: "São Paulo, SP",
  codigoMunicipio: "3550308",
};

/* Limite: Lei Complementar 238/2026 (2027) e regra anterior (2026).
   DAS de quem presta só serviços: 5% do salário mínimo + R$ 5,00 de ISS.
   Salário mínimo: R$ 1.621 em 2026 e R$ 1.743 em 2027 (Decreto 13.219/2026).
   Não acrescente um ano sem conferir a fonte oficial. */
export const valoresPorAno: ValoresDoAno[] = [
  { ano: 2026, limiteAnualCentavos: 81_000_00, dasMensalCentavos: 86_05 },
  { ano: 2027, limiteAnualCentavos: 110_000_00, dasMensalCentavos: 92_15 },
];

export const clientesExemplo: Cliente[] = [
  {
    id: "cliente-1",
    nome: "Padaria Modelo",
    documento: "PADARIA0000182",
    email: "padaria@example.com",
  },
  {
    id: "cliente-2",
    nome: "Loja Fictícia",
    documento: "LOJAFICT000187",
    email: "loja@example.com",
  },
  {
    id: "cliente-3",
    nome: "Cliente Exemplo da Silva",
    documento: "52998224725",
    email: "cliente@example.com",
  },
];

const servicoExemplo: Servico = {
  codigo: "230101",
  nome: "Serviços de programação e comunicação visual e congêneres.",
};

const servicos: [descricao: string, valorCentavos: number][] = [
  ["Criação de cardápio", 2_350_00],
  ["Identidade visual", 3_900_00],
  ["Artes para redes sociais", 1_480_50],
  ["Folheto promocional", 1_250_00],
];

/** Nota fictícia usada para conferir o preenchimento na API de notas. */
export const notaDaConferencia = {
  cliente: clientesExemplo[0],
  servico: servicoExemplo,
  descricao: "Criação de cardápio",
  valorCentavos: 100_00,
};

/** Cria notas e vendas de março de 2026 até hoje, para o exemplo ter
    movimento em qualquer dia em que a pessoa entrar. */
export function criarMovimentoExemplo(ateData: string) {
  const emitidas: NotaEmitida[] = [];
  const recebidas: NotaRecebida[] = [];
  const vendas: VendaSemNota[] = [];

  let ano = 2026;
  let mes = 3;
  for (let i = 0; ; i++) {
    const prefixo = `${ano}-${String(mes).padStart(2, "0")}`;
    if (prefixo > ateData.slice(0, 7)) break;

    for (const [j, dia] of ["18", "24"].entries()) {
      const { id, ...cliente } = clientesExemplo[(i + j) % 3];
      const [descricao, valorCentavos] = servicos[(i * 2 + j) % 4];
      emitidas.push({
        id: `nota-${i * 2 + j + 1}`,
        numero: 0,
        protocolo: `exemplo-${i * 2 + j + 1}`,
        data: `${prefixo}-${dia}`,
        clienteId: id,
        cliente,
        servico: servicoExemplo,
        descricao,
        valorCentavos,
        situacao: i % 6 === 2 && j === 1 ? "cancelada" : "autorizada",
      });
    }
    vendas.push({
      id: `venda-${i + 1}`,
      data: `${prefixo}-20`,
      descricao: "Venda de impressos",
      valorCentavos: 320_00 + (i % 3) * 45_00,
    });
    if (i % 3 === 0) {
      recebidas.push({
        id: `recebida-${i + 1}`,
        numero: 410 + i * 7,
        data: `${prefixo}-19`,
        prestador: {
          nome: "Gráfica Inventada",
          documento: "GRAFICA0000136",
          email: "grafica@example.com",
        },
        descricao: "Serviço de impressão",
        valorCentavos: 280_00 + i * 10_00,
        situacao: "autorizada",
      });
    }
    mes = mes === 12 ? 1 : mes + 1;
    if (mes === 1) ano++;
  }

  const jaAconteceu = (item: { data: string }) => item.data <= ateData;
  return {
    emitidas: emitidas
      .filter(jaAconteceu)
      .map((nota, i) => ({ ...nota, numero: i + 1 })),
    recebidas: recebidas.filter(jaAconteceu),
    vendas: vendas.filter(jaAconteceu),
  };
}

/** Tudo pago em dia, menos o último DAS vencido, para mostrar um atraso. */
export function criarDasPagosExemplo(dia: string): DasPago[] {
  return listarDas(empresaExemplo.dataAbertura, valoresPorAno, [], dia)
    .filter((das) => das.situacao === "atrasado")
    .slice(0, -1)
    .map((das) => ({ competencia: das.competencia, pagoEm: das.vencimento }));
}

/** Grava os exemplos só na primeira vez, sem apagar o que a pessoa mudou. */
export function garantirExemplos(): void {
  if (ler<boolean>("exemplos-criados")) return;
  const { emitidas, recebidas, vendas } = criarMovimentoExemplo(hoje());
  gravar("empresa", empresaExemplo);
  gravar("valores", valoresPorAno);
  gravar("clientes", clientesExemplo);
  gravar("notas-emitidas", emitidas);
  gravar("notas-recebidas", recebidas);
  gravar("vendas", vendas);
  gravar("das-pagos", criarDasPagosExemplo(hoje()));
  gravar("exemplos-criados", true);
}
