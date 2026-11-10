"use client";

import styled from "styled-components";
import { getPasswordRuleResults } from "@/lib/password";

const Lista = styled.ul`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.space[1]}px;
  margin: 0;
  padding: 0;
  list-style: none;
  font-size: 0.875rem;
`;

const Item = styled.li<{ $ok: boolean }>`
  color: ${({ theme, $ok }) => ($ok ? theme.colors.ok : theme.colors.nevoa)};
`;

// O estado vai em texto ("atendida"/"pendente"), não só na cor.
export function RegrasSenha({ senha }: { senha: string }) {
  return (
    <Lista aria-label="Regras da senha">
      {getPasswordRuleResults(senha).map((regra) => (
        <Item key={regra.id} $ok={regra.met}>
          {regra.met ? "✓" : "○"} {regra.label} <span className="sr-only">{regra.met ? "(atendida)" : "(pendente)"}</span>
        </Item>
      ))}
    </Lista>
  );
}
