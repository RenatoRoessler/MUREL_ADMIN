import { EMPTY_VALUE, onlyDigits } from "./digits";

// CNPJ incompleto ou com tamanho inesperado é devolvido como veio, sem máscara parcial enganosa.
export function formatCnpj(value: string | null | undefined): string {
  if (!value) return EMPTY_VALUE;
  const digits = onlyDigits(value);
  if (digits.length !== 14) return value;
  return digits.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, "$1.$2.$3/$4-$5");
}
