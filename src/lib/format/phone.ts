import { EMPTY_VALUE, onlyDigits } from "./digits";

// DDD + número: 10 dígitos (fixo) ou 11 (celular). Outros tamanhos voltam como vieram.
export function formatPhone(value: string | null | undefined): string {
  if (!value) return EMPTY_VALUE;
  const digits = onlyDigits(value);
  if (digits.length === 11) return digits.replace(/^(\d{2})(\d{5})(\d{4})$/, "($1) $2-$3");
  if (digits.length === 10) return digits.replace(/^(\d{2})(\d{4})(\d{4})$/, "($1) $2-$3");
  return value;
}

// Máscara de digitação: aplica "(DD) 99999-9999" (ou 8 dígitos no fixo) conforme o usuário digita, limitando a 11 dígitos.
export function maskPhone(value: string): string {
  const digits = onlyDigits(value).slice(0, 11);
  if (digits.length === 0) return "";
  if (digits.length <= 2) return digits.length === 2 ? `(${digits}) ` : `(${digits}`;
  const cabeca = digits.length > 10 ? 7 : 6;
  if (digits.length <= cabeca) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  return `(${digits.slice(0, 2)}) ${digits.slice(2, cabeca)}-${digits.slice(cabeca)}`;
}
