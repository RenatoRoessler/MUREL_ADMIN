@AGENTS.md

# Convenções do projeto Murel Admin

Estas regras valem sempre, em qualquer interação neste repositório.

- **Stack**: Next.js (App Router) + TypeScript + styled-components. Seguir as skills `code-best-practices` e `styled-components-best-practices` para qualquer código novo ou revisado. Componentes que usam styled-components com `theme` precisam de `"use client"`.
- **Design**: usar os tokens de `src/styles/theme.ts`; nunca hardcodar valor visual que já existe no tema.
- **Layouts**: ao criar ou redesenhar qualquer tela/layout (não pequenos ajustes pontuais), usar a skill `.agents/skills/impeccable` para conduzir a decisão visual.
- **Features novas**: seguir o fluxo spec-driven `criar-prd → criar-techspec → criar-tasks → executar-task`, com os artefatos em `docs/specs/<slug>/`.
- **Commits**: usar a skill `commit` (Conventional Commits, separando por tipo/assunto) sempre que for pedido para commitar.
- **Antes de finalizar qualquer mudança de código**: rodar `npm run lint` e, se a mudança for relevante, `npm run build`.

As demais skills em `.claude/skills` (zod, vitest, etc.) são carregadas automaticamente quando o assunto delas aparecer.
