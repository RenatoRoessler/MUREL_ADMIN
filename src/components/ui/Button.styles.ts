import styled, { css } from "styled-components";

export type ButtonVariant = "primary" | "secondary" | "danger" | "ghost";

const variants = {
  primary: css`
    background: ${({ theme }) => theme.colors.amarelo};
    color: ${({ theme }) => theme.colors.asfalto};
    border-color: ${({ theme }) => theme.colors.amarelo};

    &:hover:not(:disabled) {
      background: ${({ theme }) => theme.colors.amareloEscuro};
      border-color: ${({ theme }) => theme.colors.amareloEscuro};
    }
  `,
  secondary: css`
    background: transparent;
    color: ${({ theme }) => theme.colors.giz};
    border-color: ${({ theme }) => theme.colors.bordaControle};

    &:hover:not(:disabled) {
      background: ${({ theme }) => theme.colors.asfalto3};
    }
  `,
  danger: css`
    background: ${({ theme }) => theme.colors.alerta};
    color: ${({ theme }) => theme.colors.asfalto};
    border-color: ${({ theme }) => theme.colors.alerta};

    &:hover:not(:disabled) {
      filter: brightness(0.92);
    }
  `,
  ghost: css`
    background: transparent;
    color: ${({ theme }) => theme.colors.giz};
    border-color: transparent;

    &:hover:not(:disabled) {
      background: ${({ theme }) => theme.colors.asfalto3};
    }
  `,
};

export const StyledButton = styled.button<{ $variant: ButtonVariant }>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: ${({ theme }) => theme.space[2]}px;
  min-height: 40px;
  padding: 0 ${({ theme }) => theme.space[3]}px;
  border: 1px solid transparent;
  border-radius: ${({ theme }) => theme.radii.md};
  font: inherit;
  font-weight: ${({ theme }) => theme.fontWeights.semibold};
  cursor: pointer;
  transition: background 120ms, filter 120ms;

  ${({ $variant }) => variants[$variant]}

  &:disabled {
    opacity: 0.55;
    cursor: not-allowed;
  }
`;
