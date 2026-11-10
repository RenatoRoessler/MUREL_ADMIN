# Tasks: Dashboard (Visão geral)

Referências: ./prd.md, ./techspec.md. Depende de `admin-fundacao` e `admin-autenticacao`.

- [ ] T1 — Confirmar unidade de `taxaConversaoTrial` e `mrr` com dados reais
  - Arquivos: `docs/specs/admin-dashboard/techspec.md` (nota atualizada)
  - Pronto quando: está anotado se a taxa vem como fração ou percentual e se bate com `convertidasDoTrial / trialsEncerrados`.

- [x] T2 — Hook de dados
  - Arquivos: `src/hooks/admin/useDashboard.ts`, teste
  - Pronto quando: `useQuery` com `queryKeys.dashboard`, `staleTime` de 60 s, refetch ao focar a janela e `dataUpdatedAt` exposto.

- [x] T3 — Configuração declarativa dos indicadores
  - Arquivos: `src/components/dashboard/indicadores.ts`, teste
  - Pronto quando: cada indicador define rótulo, campo, formato (`moeda | inteiro | percentual`) e destino opcional; destinos batem com os parâmetros das listas (`/cobrancas?emAtraso=true`, `/trials?vencendoEmDias=3|7`, `/trials?vencidos=true`, `/financeiro/inadimplentes`); MRR e cancelamentos não são clicáveis.

- [x] T3b — Gráfico de distribuição das assinaturas
  - Arquivos: `src/components/dashboard/DistribuicaoAssinaturas.tsx`, teste
  - Pronto quando: barra empilhada em SVG/CSS com legenda (rótulo, quantidade, percentual) e tabela alternativa acessível; zero itens mostra estado vazio.

- [x] T4 — Seções e visão do dashboard
  - Arquivos: `src/components/dashboard/DashboardView.tsx`, `SecaoIndicadores.tsx`
  - Pronto quando: seções Clientes, Assinaturas, Trials e Financeiro; MRR, recebido e em atraso em destaque; tom de alerta só quando o valor > 0; zero exibido como `0`.

- [x] T5 — Estados e atualização manual
  - Arquivos: `src/components/dashboard/DashboardView.tsx`
  - Pronto quando: esqueleto ao carregar; `ErrorState` com "Tentar de novo"; "Atualizado às HH:mm" e botão atualizar funcionando.

- [x] T6 — Página
  - Arquivos: `src/app/(admin)/page.tsx`
  - Pronto quando: Server Component com metadata renderiza `DashboardView`; build passa.

- [ ] T7 — Verificação final
  - Arquivos: —
  - Pronto quando: lint, testes e build passam; valores conferidos com a resposta real da API; links levam às listas filtradas (após existirem).

## Registro de execução
- Implementadas e validadas com testes (suíte completa: 333 testes), lint limpo e build.
- Pendentes: **T1** (a escala de `taxaConversaoTrial` não é verificável: a base real só tem zeros; por isso a taxa é recalculada de `convertidasDoTrial / trialsEncerrados`) e **T7** (conferir valores e links com dados reais).
