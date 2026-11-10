# Tasks: Fundação do painel Murel Admin

Referências: ./prd.md, ./techspec.md

- [x] T1 — Carregar fontes da marca e expor as variáveis do tema
  - Arquivos: `src/app/layout.tsx`
  - Pronto quando: Plus Jakarta Sans e JetBrains Mono carregam via `next/font` e definem `--font-plus-jakarta` e `--font-jetbrains` no `<html>`; `npm run build` passa.

- [x] T2 — Ampliar o tema com tokens novos
  - Arquivos: `src/styles/theme.ts`
  - Pronto quando: existem `colors.aviso`, `colors.info`, `colors.superficieElevada`, `shadows.modal`, `zIndex` (menu, modal, toast) e `layout.contentMaxWidth`; tipagem do `DefaultTheme` continua válida.

- [x] T3 — Formatadores puros com testes
  - Arquivos: `src/lib/format/money.ts`, `date.ts`, `cnpj.ts`, `phone.ts` e `*.test.ts` ao lado
  - Pronto quando: R$ 1.234,56, dd/mm/aaaa, data+hora local, CNPJ e telefone (10 e 11 dígitos) formatam corretamente; entradas `null`/vazias retornam traço; testes passam.

- [x] T4 — Mapas de status (enum → rótulo e tom)
  - Arquivos: `src/lib/format/status.ts`, `src/lib/format/status.test.ts`
  - Pronto quando: `StatusAssinatura`, `StatusPagamento`, `StatusProspect` e `MetodoPagamento` têm rótulo e tom; `null` de assinatura vira "Sem assinatura".

- [x] T5 — Componentes de formulário base
  - Arquivos: `src/components/ui/Button.tsx` (+ `.styles.ts`), `TextField.tsx`, `SelectField.tsx`, `CheckboxField.tsx`, `FormField.tsx`
  - Pronto quando: variantes primary, secondary, danger, ghost; `Button` com `loading` que desabilita o clique; campos com rótulo, erro e dica ligados por `aria-describedby`; foco visível; testes de renderização e de `loading`.

- [x] T6 — Componentes de feedback de estado
  - Arquivos: `src/components/ui/Skeleton.tsx`, `EmptyState.tsx`, `ErrorState.tsx`, `StatusBadge.tsx`, `StatCard.tsx`
  - Pronto quando: `ErrorState` expõe "Tentar de novo" via callback; `StatusBadge` mostra texto + cor; testes cobrem cada componente.

- [x] T7 — Toasts
  - Arquivos: `src/components/ui/ToastProvider.tsx`, `src/hooks/useToast.ts`, teste
  - Pronto quando: `useToast().sucesso/erro` exibe notificação com `role="status"`/`alert` e some sozinha; teste cobre exibir e remover.

- [x] T8 — Modal e ConfirmDialog
  - Arquivos: `src/components/ui/Modal.tsx`, `ConfirmDialog.tsx`, testes
  - Pronto quando: foco preso no modal, fecha com Esc, devolve o foco ao disparador; `ConfirmDialog` aceita motivo opcional ou obrigatório e bloqueia duplo envio enquanto `loading`.

- [x] T9 — Hook de ação confirmada
  - Arquivos: `src/hooks/useConfirmedAction.ts`, teste
  - Pronto quando: orquestra abrir confirmação → executar mutação → toast de sucesso ou de erro (mensagem de `ApiError`) → fechar; não dispara duas vezes.

- [x] T10 — DataTable e Pagination
  - Arquivos: `src/components/ui/DataTable.tsx`, `Pagination.tsx`, testes
  - Pronto quando: colunas declarativas tipadas, cabeçalho semântico, linha vazia delegada ao `EmptyState`, paginação mostra total de registros e tamanho de página; navegável por teclado.

- [x] T11 — Chaves de cache e filtros na URL
  - Arquivos: `src/lib/queryKeys.ts`, `src/hooks/useUrlFilters.ts`, teste
  - Pronto quando: fábricas de chave para dashboard, empresas, trials, cobranças, financeiro, prospecção e auditoria; `useUrlFilters` lê e grava `searchParams` validados por schema zod e zera `pagina` ao mudar filtro.

- [x] T12 — Providers globais
  - Arquivos: `src/lib/registry.tsx`
  - Pronto quando: `QueryClientProvider` (via `createQueryClient`) e `ToastProvider` envolvem a aplicação sem quebrar o SSR do styled-components.

- [x] T13 — Menu e cabeçalho do shell
  - Arquivos: `src/components/layout/nav.ts`, `src/components/layout/AdminShell.tsx` (+ ajuste do teste existente)
  - Pronto quando: menu lista Visão geral, Empresas, Trials, Cobranças, Financeiro, Prospecção e Auditoria; marca a atual com `aria-current`; cabeçalho tem espaço para nome do admin e "Sair" (ligados na feature de autenticação); abaixo de 768 px o menu vira gaveta operável por teclado; sem rolagem horizontal em 360 px.

- [x] T14 — Rotas do painel e limites de erro
  - Arquivos: remover `src/app/(admin)/clientes`, `planos`, `usuarios`; criar placeholders em `src/app/(admin)/empresas|trials|cobrancas|financeiro|prospeccao|auditoria/page.tsx`; `src/app/(admin)/loading.tsx`, `error.tsx`, `not-found.tsx`
  - Pronto quando: cada rota abre com título e metadata; `error.tsx` usa `ErrorState`; `npm run build` passa.

- [ ] T15 — Verificação final
  - Arquivos: —
  - Pronto quando: `npm run lint`, `npm test` e `npm run build` passam; checagem manual de teclado e de 360 px registrada no fim deste arquivo.

## Registro da verificação (T15)
- `npm run lint`, `npm test` (82 testes) e `npm run build`: passam.
- Pendente (exige navegador): navegação só por teclado no menu e nos controles, e conferir que não há rolagem horizontal em 360 px. T15 permanece aberta até isso ser feito.
