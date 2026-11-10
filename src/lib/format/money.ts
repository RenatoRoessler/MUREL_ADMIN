import { EMPTY_VALUE } from "./digits";

const brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

// O Intl separa "R$" do valor com espaço sem quebra; texto normal facilita copiar e testar.
export function formatMoney(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) return EMPTY_VALUE;
  return brl.format(value).replace(/ /g, " ");
}

// Aceita o que o usuário digita ("1.234,56", "1234,56", "R$ 10,00", "10.5") e devolve reais com 2 casas.
// NaN quando não dá para entender: quem chama decide a mensagem.
export function parseMoney(texto: string): number {
  const limpo = texto.replace(/R\$|\s/g, "");
  if (!limpo) return Number.NaN;
  const normalizado = limpo.includes(",") ? limpo.replace(/\./g, "").replace(",", ".") : limpo;
  if (!/^-?\d+(\.\d+)?$/.test(normalizado)) return Number.NaN;
  // toPrecision(15) descarta o ruído binário (1.005 * 100 = 100.49999999999999) antes de arredondar.
  return Math.round(Number((Number(normalizado) * 100).toPrecision(15))) / 100;
}
