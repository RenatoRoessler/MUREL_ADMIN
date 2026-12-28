import styled from "styled-components";
import { controlStyles } from "@/components/ui/FormField.styles";

export const Subtitulo = styled.p`
  margin: -${({ theme }) => theme.space[2]}px 0 ${({ theme }) => theme.space[3]}px;
  color: ${({ theme }) => theme.colors.nevoa};
`;

export const Opcoes = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: ${({ theme }) => theme.space[2]}px;
`;

// Botão de escolha (modelo de mensagem ou resultado do contato). O estado escolhido tem borda e fundo próprios.
export const Opcao = styled.button<{ $larga?: boolean }>`
  grid-column: ${({ $larga }) => ($larga ? "1 / -1" : "auto")};
  min-height: 48px;
  padding: ${({ theme }) => theme.space[2]}px ${({ theme }) => theme.space[3]}px;
  background: transparent;
  color: ${({ theme }) => theme.colors.giz};
  border: 1px solid ${({ theme }) => theme.colors.bordaControle};
  border-radius: ${({ theme }) => theme.radii.md};
  font: inherit;
  font-weight: ${({ theme }) => theme.fontWeights.semibold};
  text-align: left;
  cursor: pointer;

  &:hover {
    background: ${({ theme }) => theme.colors.asfalto3};
  }

  &[aria-pressed="true"] {
    border-color: ${({ theme }) => theme.colors.amarelo};
    background: color-mix(in srgb, ${({ theme }) => theme.colors.amarelo} 14%, ${({ theme }) => theme.colors.asfalto});
  }

  &:focus-visible {
    outline: 3px solid ${({ theme }) => theme.colors.amarelo};
    outline-offset: 2px;
  }
`;

export const Chips = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.space[2]}px;
`;

export const Passo = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.space[3]}px;
  padding: ${({ theme }) => theme.space[3]}px;
  background: ${({ theme }) => theme.colors.asfalto2};
  border-radius: ${({ theme }) => theme.radii.md};
`;

export const Duas = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: ${({ theme }) => theme.space[2] + 2}px;

  @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
    grid-template-columns: minmax(0, 1fr);
  }
`;

export const AreaTexto = styled.textarea<{ $invalid?: boolean }>`
  ${controlStyles}
  min-height: 150px;
  padding: ${({ theme }) => theme.space[2] + 2}px ${({ theme }) => theme.space[3]}px;
  resize: vertical;
`;

export const Aviso = styled.p`
  margin: 0;
  color: ${({ theme }) => theme.colors.aviso};
`;
