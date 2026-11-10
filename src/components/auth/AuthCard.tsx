"use client";

import type { ReactNode } from "react";
import styled from "styled-components";

const Page = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  padding: ${({ theme }) => theme.space[3]}px;
`;

const Card = styled.main`
  width: min(440px, 100%);
  padding: ${({ theme }) => theme.space[5]}px;
  background: ${({ theme }) => theme.colors.asfalto2};
  border: 1px solid ${({ theme }) => theme.colors.asfalto3};
  border-radius: ${({ theme }) => theme.radii.lg};
`;

const Brand = styled.div`
  margin-bottom: ${({ theme }) => theme.space[4]}px;
  font-size: 1.25rem;
  font-weight: ${({ theme }) => theme.fontWeights.bold};

  span {
    color: ${({ theme }) => theme.colors.amarelo};
  }
`;

const Title = styled.h1`
  margin: 0 0 ${({ theme }) => theme.space[1]}px;
  font-size: 1.5rem;
`;

const Subtitle = styled.p`
  margin: 0 0 ${({ theme }) => theme.space[4]}px;
  color: ${({ theme }) => theme.colors.nevoa};
`;

const Espaco = styled.div`
  height: ${({ theme }) => theme.space[3]}px;
`;

type AuthCardProps = { title: string; subtitle?: string; children: ReactNode };

export function AuthCard({ title, subtitle, children }: AuthCardProps) {
  return (
    <Page>
      <Card>
        <Brand>
          Murel <span>Admin</span>
        </Brand>
        <Title>{title}</Title>
        {subtitle ? <Subtitle>{subtitle}</Subtitle> : <Espaco />}
        {children}
      </Card>
    </Page>
  );
}
