"use client";

import Link from "next/link";
import styled from "styled-components";
import type { Tone } from "@/lib/format/status";
import { toneColor } from "./tone";

const Card = styled.div<{ $tone: Tone; $large: boolean }>`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.space[1]}px;
  padding: ${({ theme }) => theme.space[3]}px ${({ theme }) => theme.space[4]}px;
  background: ${({ theme }) => theme.colors.asfalto2};
  border: 1px solid ${({ theme }) => theme.colors.asfalto3};
  border-left: 4px solid ${({ theme, $tone }) => toneColor(theme, $tone)};
  border-radius: ${({ theme }) => theme.radii.lg};
  color: inherit;

  a& {
    text-decoration: none;
  }

  a&:hover {
    background: ${({ theme }) => theme.colors.superficieElevada};
  }
`;

const Label = styled.span`
  font-size: 0.8125rem;
  color: ${({ theme }) => theme.colors.nevoa};
`;

const Value = styled.span<{ $large: boolean }>`
  font-family: ${({ theme }) => theme.fontFamilies.mono};
  font-size: ${({ $large }) => ($large ? "1.75rem" : "1.25rem")};
  font-weight: ${({ theme }) => theme.fontWeights.bold};
`;

type StatCardProps = {
  label: string;
  value: string;
  tone?: Tone;
  large?: boolean;
  href?: string;
};

export function StatCard({ label, value, tone = "neutro", large = false, href }: StatCardProps) {
  const content = (
    <>
      <Label>{label}</Label>
      <Value $large={large}>{value}</Value>
    </>
  );

  if (href) {
    return (
      <Card as={Link} href={href} $tone={tone} $large={large}>
        {content}
      </Card>
    );
  }
  return (
    <Card $tone={tone} $large={large}>
      {content}
    </Card>
  );
}
