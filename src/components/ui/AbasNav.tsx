"use client";

import Link from "next/link";
import styled from "styled-components";

const Nav = styled.nav`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.space[1]}px;
  margin-bottom: ${({ theme }) => theme.space[4]}px;
  border-bottom: 1px solid ${({ theme }) => theme.colors.asfalto3};
`;

const Aba = styled(Link)<{ $ativa: boolean }>`
  padding: ${({ theme }) => theme.space[2]}px ${({ theme }) => theme.space[3]}px;
  border-bottom: 2px solid ${({ theme, $ativa }) => ($ativa ? theme.colors.amarelo : "transparent")};
  color: ${({ theme, $ativa }) => ($ativa ? theme.colors.giz : theme.colors.nevoa)};
  font-weight: ${({ theme }) => theme.fontWeights.medium};

  &:hover {
    color: ${({ theme }) => theme.colors.giz};
  }
`;

export type AbaItem = { href: string; label: string; ativa: boolean };

// Abas como links: cada aba tem URL própria (compartilhável e com o botão "voltar" funcionando).
export function AbasNav({ label, itens }: { label: string; itens: AbaItem[] }) {
  return (
    <Nav aria-label={label}>
      {itens.map((item) => (
        <Aba key={item.href} href={item.href} $ativa={item.ativa} aria-current={item.ativa ? "page" : undefined}>
          {item.label}
        </Aba>
      ))}
    </Nav>
  );
}
