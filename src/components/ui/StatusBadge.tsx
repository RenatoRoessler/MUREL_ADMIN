"use client";

import styled from "styled-components";
import type { Tone } from "@/lib/format/status";
import { toneColor } from "./tone";

const Badge = styled.span<{ $tone: Tone }>`
  display: inline-flex;
  align-items: center;
  gap: ${({ theme }) => theme.space[1]}px;
  padding: 2px ${({ theme }) => theme.space[2]}px;
  border: 1px solid ${({ theme, $tone }) => toneColor(theme, $tone)};
  border-radius: ${({ theme }) => theme.radii.full};
  color: ${({ theme, $tone }) => toneColor(theme, $tone)};
  font-size: 0.8125rem;
  font-weight: ${({ theme }) => theme.fontWeights.medium};
  white-space: nowrap;

  &::before {
    content: "";
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: currentColor;
  }
`;

// O texto sempre acompanha a cor: o estado nunca depende só do matiz.
export function StatusBadge({ label, tone }: { label: string; tone: Tone }) {
  return <Badge $tone={tone}>{label}</Badge>;
}
