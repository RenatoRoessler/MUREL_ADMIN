"use client";

import { TextField } from "@/components/ui/TextField";

type CodigoInputProps = {
  value: string;
  onChange: (value: string) => void;
  error?: string;
  autoFocus?: boolean;
};

// Código de 6 dígitos do app autenticador: só números, e o teclado numérico/autopreenchimento do celular.
export function CodigoInput({ value, onChange, error, autoFocus }: CodigoInputProps) {
  return (
    <TextField
      label="Código do app autenticador"
      value={value}
      error={error}
      inputMode="numeric"
      autoComplete="one-time-code"
      maxLength={6}
      autoFocus={autoFocus}
      placeholder="000000"
      onChange={(event) => onChange(event.target.value.replace(/\D/g, "").slice(0, 6))}
    />
  );
}
