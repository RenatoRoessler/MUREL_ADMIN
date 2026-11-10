# Tech Spec: Fundação do painel Murel Admin

## Referências
- PRD: ./prd.md
- Design: seção "Design" abaixo. Este documento define o design system do admin; os demais techspecs o referenciam e não o redefinem.
- Estado atual: esqueleto com `AdminShell`, `PageHeader`, tema, registry do styled-components, cliente axios (`src/lib/api`), tipos (`src/types/admin.ts`) e serviços (`src/services/admin`).

## Design
- **Linguagem visual:** tema escuro da marca (asfalto `#0E1729`, amarelo `#FFC20E` como acento único, giz `#F4F1E8` para texto). Painel denso e sóbrio: dados financeiros sérios, sem decoração. Amarelo só para ação primária, item de menu ativo e foco.
- **Tipografia:** Plus Jakarta Sans (texto) e JetBrains Mono (CNPJ, valores, IDs, IP). Carregadas com `next/font` em `src/app/layout.tsx`, expostas nas variáveis `--font-plus-jakarta` e `--font-jetbrains` que o tema já referencia (hoje não definidas).
- **Semântica de cor para status** (sempre texto + cor): ok `#3CCB7F`, alerta `#FF5A5F`, atenção (novo token `aviso` `#FFC20E`/amarelo escuro), neutro `nevoa`, informativo (novo token `info` `#5BA8FF`).
- **Telas/estados padrão:** carregando (skeleton com a forma do conteúdo), vazio (ícone, texto e ação sugerida), erro (mensagem + "Tentar de novo"), sessão expirada (redireciona ao login).
- **Layout:** menu lateral de 248 px; abaixo de 768 px vira barra superior com botão que abre o menu em gaveta. Conteúdo com largura máxima de 1280 px.
- **Componentes novos** em `src/components/ui` (um por arquivo, estilos em `Componente.styles.ts`): `Button` (primary, secondary, danger, ghost; estado `loading`), `TextField`, `SelectField`, `CheckboxField`, `FormField` (rótulo + erro + dica), `StatCard`, `StatusBadge`, `DataTable`, `Pagination`, `Modal`, `ConfirmDialog`, `ToastProvider`/`useToast`, `EmptyState`, `ErrorState`, `Skeleton`.
- **Tokens novos em `src/styles/theme.ts`:** `colors.aviso`, `colors.info`, `colors.superficieElevada`, `shadows.modal`, `zIndex` (menu, modal, toast), `layout.contentMaxWidth`.

## Arquitetura da solução
- **Rotas:** grupo `src/app/(auth)` (login, primeiro acesso) e `src/app/(admin)` (protegido). Substituir as páginas provisórias `clientes`, `planos` e `usuarios` por `empresas`, `trials`, `cobrancas`, `financeiro`, `prospeccao`, `auditoria` (placeholders até cada feature; `loading.tsx` e `error.tsx` por grupo).
- **Menu:** `src/components/layout/nav.ts` com as 7 áreas do PRD; `AdminShell` ganha cabeçalho (nome do admin vindo de `useSession`, botão Sair), menu recolhível e `aria-current`.
- **Providers:** `src/lib/registry.tsx` passa a montar também `QueryClientProvider` (usando `createQueryClient` de `src/lib/queryClient.ts`) e `ToastProvider`.
- **Chaves de cache:** `src/lib/queryKeys.ts` com fábricas por área (`dashboard`, `empresas.list(filtros)`, `empresas.detail(guid)`, etc.), para invalidação consistente nas features.
- **Filtros na URL:** `src/hooks/useUrlFilters.ts` (leitura e escrita de `searchParams` tipadas por schema zod, resetando `pagina` ao mudar filtro), reutilizado por todas as listas.
- **Formatadores puros** em `src/lib/format/`: `money.ts` (BRL), `date.ts` (dd/mm/aaaa e data+hora, fuso local), `cnpj.ts`, `phone.ts`, `status.ts` (mapas enum → rótulo e tom do `StatusBadge`), todos com testes.
- **Padrão de ação sensível:** hook `src/hooks/useConfirmedAction.ts` + `ConfirmDialog` (título, descrição, motivo opcional ou obrigatório, `loading`, bloqueio de duplo envio) e conversão de `ApiError` em mensagem via `toast`.
- **Client vs Server:** páginas e layouts são Server Components (metadata e composição); tudo que usa styled-components com tema, estado ou React Query é Client Component com `"use client"` (regra do projeto). Telas de dados são Client Components porque o token vive em cookie lido no navegador (`src/lib/auth.ts`).

## Decisões e trade-offs
- **Dados no cliente (React Query), não em Server Components:** o token é um cookie legível pelo JS e a API é chamada do navegador (com proxy de desenvolvimento). Evita construir um BFF agora. Contrapartida: token exposto a XSS; mitigação por CSP restritiva e ausência de HTML injetado. BFF com cookie httpOnly fica como evolução.
- **Biblioteca de componentes própria, sem shadcn/MUI:** o escopo é pequeno e a identidade é específica; segue o padrão do GIPE de `src/components/ui` + styled-components.
- **`@tanstack/react-form` + zod para formulários**, o mesmo conjunto do GIPE; nova dependência `@tanstack/react-form`.
- **Sem abstração de "CRUD genérico":** só `DataTable`, `Pagination` e `useUrlFilters` são compartilhados; formulários e colunas ficam em cada feature.
- **Gráficos:** adiar a biblioteca até `admin-financeiro`; ver o techspec dele.

## Riscos / pontos de atenção
- `cacheComponents: true` exige que acesso a dados dinâmicos esteja dentro de `Suspense`; como os dados são buscados no cliente, as páginas são estáticas e o risco é baixo, mas `useSearchParams` precisa de `Suspense` para não quebrar o build.
- Hidratação: não ler cookie durante o render do servidor; `useSession` deve começar em "carregando".
- Contraste do amarelo sobre asfalto é alto, mas o texto de status em `nevoa` sobre `asfalto2` precisa ser verificado (mínimo 4.5:1).
- Fontes via `next/font` precisam estar disponíveis offline no build (verificar).

## Fora de escopo técnico
Tema claro, i18n, BFF/cookie httpOnly, testes E2E (entram em `executar-qa` por feature), Storybook.
