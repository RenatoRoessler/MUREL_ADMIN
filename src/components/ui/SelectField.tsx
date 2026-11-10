"use client";

import type { ComponentProps } from "react";
import styled from "styled-components";
import { FormField } from "./FormField";
import { controlStyles } from "./FormField.styles";

const Select = styled.select<{ $invalid?: boolean }>`
  ${controlStyles}
`;

type SelectFieldProps = ComponentProps<"select"> & {
  label: string;
  error?: string;
  hint?: string;
};

export function SelectField({ label, error, hint, children, ...rest }: SelectFieldProps) {
  return (
    <FormField label={label} error={error} hint={hint}>
      {(control) => (
        <Select {...rest} {...control} $invalid={Boolean(error)}>
          {children}
        </Select>
      )}
    </FormField>
  );
}
