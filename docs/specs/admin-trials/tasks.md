# Tasks: Acompanhamento de trials

Referências: ./prd.md, ./techspec.md. Depende de `admin-empresas`; a ação "Estender trial" usa o diálogo de `admin-assinaturas` (T6).

- [x] T1 — Classificação de trials
  - Arquivos: `src/lib/trials/classificar.ts`, teste
  - Pronto quando: função pura ordena por `diasRestantes` e classifica severidade (alerta se vencido ou ≤ 3, aviso se ≤ 7, neutro nos demais) e engajamento (`entradasUltimos30Dias === 0`).

- [x] T2 — Schema de filtros
  - Arquivos: `src/lib/schemas/trialsFiltros.ts`, teste
  - Pronto quando: `vencendoEmDias` inteiro ≥ 0 e `vencidos` booleano, mutuamente exclusivos.

- [x] T3 — Hook de dados
  - Arquivos: `src/hooks/admin/useTrials.ts`, teste
  - Pronto quando: `useQuery` com `queryKeys.trials.list(filtros)`.

- [x] T4 — Botão de copiar
  - Arquivos: `src/components/ui/CopiarBotao.tsx`, teste
  - Pronto quando: copia com `navigator.clipboard` (com fallback) e confirma por toast.

- [x] T5 — Filtros
  - Arquivos: `src/components/trials/FiltrosTrials.tsx`
  - Pronto quando: atalhos "3 dias", "7 dias", "Vencidos", "Todos" e campo numérico, refletidos na URL.

- [x] T6 — Tabela de trials
  - Arquivos: `src/components/trials/TabelaTrials.tsx`
  - Pronto quando: colunas do RF1, badge de dias restantes, "Sem uso" quando a última entrada é nula, badge "Sem uso recente", ações ver empresa, copiar contato e estender trial.

- [x] T7 — Página
  - Arquivos: `src/app/(admin)/trials/page.tsx`
  - Pronto quando: metadata e `TrialsView` com estados vazio, erro e carregando; estender trial invalida trials, dashboard e empresas.

- [ ] T8 — Verificação final
  - Arquivos: —
  - Pronto quando: lint, testes e build passam; contagens conferem com o dashboard; dias restantes de trial vencido exibidos sem ambiguidade.

## Registro de execução
- Implementadas e validadas com testes (suíte completa: 333 testes), lint limpo e build.
- Pendente: **T8** — conferir as contagens com o dashboard e o sinal de `diasRestantes` em trial vencido (a tela trata vencido por data ou por dias negativos).
