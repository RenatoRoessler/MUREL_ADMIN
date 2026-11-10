import styled, { css } from "styled-components";

export const Wrapper = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.space[1]}px;
`;

export const Label = styled.label`
  font-size: 0.875rem;
  font-weight: ${({ theme }) => theme.fontWeights.medium};
`;

export const Hint = styled.p`
  margin: 0;
  font-size: 0.8125rem;
  color: ${({ theme }) => theme.colors.nevoa};
`;

export const ErrorText = styled.p`
  margin: 0;
  font-size: 0.8125rem;
  color: ${({ theme }) => theme.colors.alerta};
`;

export const controlStyles = css<{ $invalid?: boolean }>`
  min-height: 40px;
  padding: 0 ${({ theme }) => theme.space[3]}px;
  background: ${({ theme }) => theme.colors.asfalto};
  color: ${({ theme }) => theme.colors.giz};
  border: 1px solid
    ${({ theme, $invalid }) => ($invalid ? theme.colors.alerta : theme.colors.bordaControle)};
  border-radius: ${({ theme }) => theme.radii.md};
  font: inherit;

  &:disabled {
    opacity: 0.55;
    cursor: not-allowed;
  }
`;
