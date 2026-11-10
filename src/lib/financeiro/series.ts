import type { Registro } from "@/types/admin";

export type PontoSerie = { rotulo: string; valor: number; quantidade: number | null };

// Os itens de `periodos` (recebimentos) e `meses` (previsão) nunca foram observados (base sem dados). Esta leitura
// tenta os nomes mais prováveis; se o formato real for outro, só este arquivo precisa mudar.
const CHAVES_ROTULO = ["periodo", "mes", "competencia", "data", "rotulo", "label"];
const CHAVES_VALOR = ["total", "valor", "valorTotal", "valorPrevisto", "previsto"];
const CHAVES_QUANTIDADE = ["quantidade", "qtd", "quantidadeCobrancas"];

const primeira = (registro: Registro, chaves: string[]) => chaves.find((chave) => chave in registro);

function numero(valor: unknown): number {
  const n = typeof valor === "number" ? valor : Number(valor);
  return Number.isFinite(n) ? n : 0;
}

export function paraPontos(registros: Registro[]): PontoSerie[] {
  return registros.map((registro) => {
    const chaveRotulo = primeira(registro, CHAVES_ROTULO);
    const chaveValor = primeira(registro, CHAVES_VALOR);
    const chaveQuantidade = primeira(registro, CHAVES_QUANTIDADE);
    return {
      rotulo: chaveRotulo ? String(registro[chaveRotulo]) : "—",
      valor: chaveValor ? numero(registro[chaveValor]) : 0,
      quantidade: chaveQuantidade ? numero(registro[chaveQuantidade]) : null,
    };
  });
}

export const somar = (pontos: PontoSerie[]) => pontos.reduce((total, ponto) => total + ponto.valor, 0);

// Soma em centavos para não acumular erro de ponto flutuante ao comparar a série com o total.
export const somaIgualAoTotal = (pontos: PontoSerie[], total: number) =>
  Math.round(somar(pontos) * 100) === Math.round(total * 100);

export function ticketMedio(total: number, quantidade: number): number | null {
  return quantidade > 0 ? Math.round((total / quantidade) * 100) / 100 : null;
}
