"use client";

import styled from "styled-components";
import { Button } from "./Button";

const Box = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: ${({ theme }) => theme.space[3]}px;
  padding: ${({ theme }) => theme.space[5]}px ${({ theme }) => theme.space[4]}px;
  text-align: center;
  border: 1px solid ${({ theme }) => theme.colors.alerta};
  border-radius: ${({ theme }) => theme.radii.lg};
`;

const Message = styled.p`
  margin: 0;
  max-width: 56ch;
`;

type ErrorStateProps = { message?: string; onRetry?: () => void };

export function ErrorState({
  message = "Não foi possível carregar os dados.",
  onRetry,
}: ErrorStateProps) {
  return (
    <Box role="alert">
      <Message>{message}</Message>
      {onRetry ? (
        <Button variant="secondary" onClick={onRetry}>
          Tentar de novo
        </Button>
      ) : null}
    </Box>
  );
}
