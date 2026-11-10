"use client";

import styled from "styled-components";

const Title = styled.h1`
  margin: 0 0 ${({ theme }) => theme.space[2]}px;
  font-size: 1.75rem;
`;

const Subtitle = styled.p`
  margin: 0 0 ${({ theme }) => theme.space[5]}px;
  color: ${({ theme }) => theme.colors.nevoa};
`;

export function PageHeader({ title, description }: { title: string; description?: string }) {
  return (
    <header>
      <Title>{title}</Title>
      {description ? <Subtitle>{description}</Subtitle> : null}
    </header>
  );
}
