# Tasks: Cobranças das assinaturas

Referências: ./prd.md, ./techspec.md. Depende de `admin-empresas`.

- [ ] T1 — Tipar a cobrança com dados reais
  - Arquivos: `src/types/admin.ts`, `src/services/admin/financeiro.ts`
  - Pronto quando: existe o tipo `Cobranca` (a partir de ao menos uma cobrança real, criada em empresa de teste com autorização) e `listarCobrancas` retorna `PaginaAdmin<Cobranca>`; `STATUS_PAGAMENTO` conferido.

- [x] T2 — Schemas e regras
  - Arquivos: `src/lib/schemas/cobrancas.ts`, `src/lib/schemas/cobrancasFiltros.ts`, `src/lib/cobrancas/acoesDisponiveis.ts`, testes
  - Pronto quando: valor > 0, vencimento obrigatório, `valorPago` > 0 se informado, data de pagamento não futura, motivo obrigatório em cancelar e estornar, `de ≤ ate`; pendente → baixar e cancelar, paga → estornar.

- [x] T3 — Conversão monetária
  - Arquivos: `src/lib/format/money.ts` (+ parser), teste
  - Pronto quando: máscara BRL converte para `number` em reais com 2 casas; ida e volta sem erro de ponto flutuante.

- [x] T4 — Hooks de dados e mutações
  - Arquivos: `src/hooks/admin/useCobrancas.ts`, `useLancarCobranca.ts`, `useBaixarCobranca.ts`, `useCancelarCobranca.ts`, `useEstornarCobranca.ts`
  - Pronto quando: listagem com `keepPreviousData`; `onSuccess` invalida cobranças, detalhe da empresa, financeiro, dashboard e auditoria.

- [x] T5 — Seletor de empresa
  - Arquivos: `src/components/cobrancas/SeletorEmpresa.tsx`, teste
  - Pronto quando: busca remota com debounce via `useEmpresas`, retorna o GUID, reutilizável em prospecção e auditoria.

- [x] T6 — Filtros e tabela
  - Arquivos: `src/components/cobrancas/FiltrosCobrancas.tsx`, `TabelaCobrancas.tsx`
  - Pronto quando: todos os filtros do RF1 na URL; total e quantidade filtrados visíveis; menu de ações conforme a situação; aceita `empresaGuid` fixo para a ficha da empresa.

- [x] T7 — Diálogo de lançar cobrança
  - Arquivos: `src/components/cobrancas/LancarCobrancaDialog.tsx`, teste
  - Pronto quando: empresa, valor, vencimento, método e observação validados; nova cobrança aparece como pendente na lista e na ficha.

- [x] T8 — Diálogo de baixa
  - Arquivos: `src/components/cobrancas/BaixaCobrancaDialog.tsx`, teste
  - Pronto quando: campos opcionais vazios avisam o padrão (pagamento total, agora); "gerar próximo período" só quando o item for cobrança do plano.

- [x] T9 — Diálogo de cancelar e estornar
  - Arquivos: `src/components/cobrancas/AcaoCobrancaDialog.tsx`, teste
  - Pronto quando: motivo obrigatório e confirmação, sem envio duplicado.

- [x] T10 — Página e integração com a ficha
  - Arquivos: `src/app/(admin)/cobrancas/page.tsx`, `src/components/empresas/AbasEmpresa.tsx`
  - Pronto quando: lista abre filtrada a partir do dashboard e da ficha; aba Cobranças da empresa usa a mesma tabela.

- [ ] T11 — Verificação final
  - Arquivos: —
  - Pronto quando: lint, testes e build passam; fluxo lançar → baixar → estornar testado em empresa de teste; totais batem com o dashboard.

## Registro de execução
- Implementadas e validadas com testes (suíte completa: 333 testes), lint limpo e build.
- Pendentes: **T1** (o item da lista de cobranças nunca foi observado; o tipo `Cobranca` é provisório) e **T11** (fluxo lançar → baixar → estornar em empresa de teste). Os diálogos estão cobertos por testes com a API simulada.
