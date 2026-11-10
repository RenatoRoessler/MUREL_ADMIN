import { formatMoney } from "@/lib/format/money";
import type { Tone } from "@/lib/format/status";
import type { DashboardAdmin } from "@/types/admin";

export type Formato = "moeda" | "inteiro" | "percentual";

export type Indicador = {
  id: string;
  rotulo: string;
  formato: Formato;
  valor: (dashboard: DashboardAdmin) => number;
  // Destino da lista que explica o número. Sem destino, o cartão não é clicável.
  destino?: string;
  // Tom de alerta só quando o valor é maior que zero (zero é "tudo certo", não aviso).
  tomSeMaiorQueZero?: Tone;
  grande?: boolean;
};

export type SecaoIndicadores = { id: string; titulo: string; indicadores: Indicador[] };

// A API não documenta a escala de `taxaConversaoTrial`; a taxa é recalculada a partir das contagens (convertidas
// sobre encerradas), que são inequívocas, e exibida em porcentagem.
export function taxaDeConversao(d: Pick<DashboardAdmin, "convertidasDoTrial" | "trialsEncerrados">): number {
  return d.trialsEncerrados > 0 ? d.convertidasDoTrial / d.trialsEncerrados : 0;
}

export const SECOES: SecaoIndicadores[] = [
  {
    id: "clientes",
    titulo: "Clientes",
    indicadores: [
      { id: "empresasTotal", rotulo: "Empresas", formato: "inteiro", valor: (d) => d.empresasTotal, destino: "/empresas?incluirConveniadas=true" },
      { id: "empresasAtivas", rotulo: "Ativas", formato: "inteiro", valor: (d) => d.empresasAtivas, destino: "/empresas" },
      { id: "empresasNovasNoMes", rotulo: "Novas no mês", formato: "inteiro", valor: (d) => d.empresasNovasNoMes },
      { id: "empresasConveniadas", rotulo: "Conveniadas", formato: "inteiro", valor: (d) => d.empresasConveniadas, destino: "/empresas?incluirConveniadas=true" },
    ],
  },
  {
    id: "assinaturas",
    titulo: "Assinaturas",
    indicadores: [
      { id: "assinaturasAtivas", rotulo: "Assinaturas ativas", formato: "inteiro", valor: (d) => d.assinaturasAtivas, destino: "/empresas?status=1" },
      { id: "cortesias", rotulo: "Cortesias", formato: "inteiro", valor: (d) => d.cortesias, destino: "/empresas?status=5" },
      { id: "cancelamentosNoMes", rotulo: "Cancelamentos no mês", formato: "inteiro", valor: (d) => d.cancelamentosNoMes },
    ],
  },
  {
    id: "trials",
    titulo: "Trials",
    indicadores: [
      { id: "trialsAtivos", rotulo: "Trials ativos", formato: "inteiro", valor: (d) => d.trialsAtivos, destino: "/trials" },
      { id: "trialsVencendoEm3Dias", rotulo: "Vencendo em 3 dias", formato: "inteiro", valor: (d) => d.trialsVencendoEm3Dias, destino: "/trials?vencendoEmDias=3", tomSeMaiorQueZero: "alerta" },
      { id: "trialsVencendoEm7Dias", rotulo: "Vencendo em 7 dias", formato: "inteiro", valor: (d) => d.trialsVencendoEm7Dias, destino: "/trials?vencendoEmDias=7", tomSeMaiorQueZero: "aviso" },
      { id: "trialsVencidos", rotulo: "Trials vencidos", formato: "inteiro", valor: (d) => d.trialsVencidos, destino: "/trials?vencidos=true", tomSeMaiorQueZero: "alerta" },
      { id: "trialsEncerrados", rotulo: "Trials encerrados", formato: "inteiro", valor: (d) => d.trialsEncerrados },
      { id: "convertidasDoTrial", rotulo: "Convertidas do trial", formato: "inteiro", valor: (d) => d.convertidasDoTrial },
      { id: "taxaConversaoTrial", rotulo: "Conversão do trial", formato: "percentual", valor: taxaDeConversao },
    ],
  },
  {
    id: "financeiro",
    titulo: "Financeiro",
    indicadores: [
      { id: "mrr", rotulo: "Receita recorrente mensal (MRR)", formato: "moeda", valor: (d) => d.mrr, grande: true },
      { id: "recebidoNoMes", rotulo: "Recebido no mês", formato: "moeda", valor: (d) => d.recebidoNoMes, destino: "/cobrancas?status=1", grande: true },
      { id: "aReceberNoMes", rotulo: "A receber no mês", formato: "moeda", valor: (d) => d.aReceberNoMes, destino: "/cobrancas?status=0" },
      { id: "emAtraso", rotulo: "Em atraso", formato: "moeda", valor: (d) => d.emAtraso, destino: "/cobrancas?emAtraso=true", tomSeMaiorQueZero: "alerta", grande: true },
      { id: "quantidadeRecebidaNoMes", rotulo: "Cobranças recebidas", formato: "inteiro", valor: (d) => d.quantidadeRecebidaNoMes },
      { id: "quantidadeAReceberNoMes", rotulo: "Cobranças a receber", formato: "inteiro", valor: (d) => d.quantidadeAReceberNoMes },
      { id: "quantidadeEmAtraso", rotulo: "Cobranças em atraso", formato: "inteiro", valor: (d) => d.quantidadeEmAtraso, destino: "/cobrancas?emAtraso=true", tomSeMaiorQueZero: "alerta" },
      { id: "empresasInadimplentes", rotulo: "Empresas inadimplentes", formato: "inteiro", valor: (d) => d.empresasInadimplentes, destino: "/financeiro/inadimplentes", tomSeMaiorQueZero: "alerta" },
    ],
  },
];

export function formatarValor(valor: number, formato: Formato): string {
  if (formato === "moeda") return formatMoney(valor);
  if (formato === "percentual") return `${(valor * 100).toFixed(1).replace(".", ",")}%`;
  return String(valor);
}
