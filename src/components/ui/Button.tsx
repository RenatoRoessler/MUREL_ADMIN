"use client";

import type { ComponentProps } from "react";
import { StyledButton, type ButtonVariant } from "./Button.styles";

type ButtonProps = Omit<ComponentProps<"button">, "type"> & {
  variant?: ButtonVariant;
  loading?: boolean;
  type?: "button" | "submit" | "reset";
};

export function Button({
  variant = "primary",
  loading = false,
  type = "button",
  disabled,
  children,
  ...rest
}: ButtonProps) {
  return (
    <StyledButton
      {...rest}
      type={type}
      $variant={variant}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
    >
      {loading ? "Aguarde…" : children}
    </StyledButton>
  );
}
