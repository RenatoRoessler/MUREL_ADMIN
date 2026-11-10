import styled from "styled-components";

export const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.space[3]}px;
`;

export const Alerta = styled.p<{ $tom: "erro" | "info" }>`
  margin: 0;
  padding: ${({ theme }) => theme.space[2]}px ${({ theme }) => theme.space[3]}px;
  border: 1px solid ${({ theme, $tom }) => ($tom === "erro" ? theme.colors.alerta : theme.colors.info)};
  border-radius: ${({ theme }) => theme.radii.md};
`;

export const Links = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.space[1]}px;
  margin-top: ${({ theme }) => theme.space[3]}px;
  font-size: 0.875rem;

  a {
    color: ${({ theme }) => theme.colors.amarelo};
    text-decoration: underline;
  }
`;
