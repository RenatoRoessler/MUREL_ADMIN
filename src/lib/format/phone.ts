import { EMPTY_VALUE, onlyDigits } from "./digits";

// DDD + número: 10 dígitos (fixo) ou 11 (celular). Outros tamanhos voltam como vieram.
export function formatPhone(value: string | null | undefined): string {
  if (!value) return EMPTY_VALUE;
  const digits = onlyDigits(value);
  if (digits.length === 11) return digits.replace(/^(\d{2})(\d{5})(\d{4})$/, "($1) $2-$3");
  if (digits.length === 10) return digits.replace(/^(\d{2})(\d{4})(\d{4})$/, "($1) $2-$3");
  return value;
}
