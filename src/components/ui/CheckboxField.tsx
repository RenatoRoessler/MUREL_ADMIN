"use client";

import { useId, type ComponentProps } from "react";
import styled from "styled-components";

const Row = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.space[2]}px;
`;

const Box = styled.input`
  width: 18px;
  height: 18px;
  accent-color: ${({ theme }) => theme.colors.amarelo};
`;

type CheckboxFieldProps = Omit<ComponentProps<"input">, "type"> & { label: string };

export function CheckboxField({ label, ...rest }: CheckboxFieldProps) {
  const id = useId();
  return (
    <Row>
      <Box {...rest} id={id} type="checkbox" />
      <label htmlFor={id}>{label}</label>
    </Row>
  );
}
