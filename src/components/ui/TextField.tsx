"use client";

import type { ComponentProps } from "react";
import styled from "styled-components";
import { FormField } from "./FormField";
import { controlStyles } from "./FormField.styles";

const Input = styled.input<{ $invalid?: boolean }>`
  ${controlStyles}
`;

type TextFieldProps = ComponentProps<"input"> & {
  label: string;
  error?: string;
  hint?: string;
};

export function TextField({ label, error, hint, ...rest }: TextFieldProps) {
  return (
    <FormField label={label} error={error} hint={hint}>
      {(control) => <Input {...rest} {...control} $invalid={Boolean(error)} />}
    </FormField>
  );
}
