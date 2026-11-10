# Tasks: Visão financeira

Referências: ./prd.md, ./techspec.md. Depende de `admin-cobrancas` (dados e tipos reais).

- [ ] T1 — Tipar respostas com dados reais e confirmar `agrupar`
  - Arquivos: `src/types/admin.ts`, `src/services/admin/financeiro.ts`
  - Pronto quando: itens de inadimplentes, `periodos` e `meses` estão tipados a partir de respostas com dados; valores aceitos de `agrupar` anotados no techspec.

- [x] T2 — Períodos e séries
  - Arquivos: `src/lib/financeiro/periodos.ts`, `src/lib/financeiro/series.ts`, testes
  - Pronto quando: atalhos "Este mês", "Mês passado" e "Últimos 90 dias" geram `{de, ate}`; `de ≤ ate` validado; resposta → pontos do gráfico, com teste de que a soma da série iguala o total.

- [x] T3 — Hooks de dados
  - Arquivos: `src/hooks/admin/useInadimplentes.ts`, `useRecebimentos.ts`, `usePrevisao.ts`
  - Pronto quando: chaves `queryKeys.financeiro.*`; recebimentos recebem período e agrupamento; previsão recebe meses (1–12).

- [x] T4 — Gráfico de barras acessível
  - Arquivos: `src/components/financeiro/GraficoBarras.tsx`, teste
  - Pronto quando: SVG com eixo e valores, `role="img"` e tabela alternativa; não depende só de cor.

- [x] T5 — Layout e abas
  - Arquivos: `src/app/(admin)/financeiro/layout.tsx`, `page.tsx`
  - Pronto quando: abas Inadimplentes, Recebimentos e Previsão; `/financeiro` redireciona para `/financeiro/inadimplentes`.

- [x] T6 — Aba Inadimplentes
  - Arquivos: `src/app/(admin)/financeiro/inadimplentes/page.tsx`, `src/components/financeiro/TabelaInadimplentes.tsx`
  - Pronto quando: ordenada por maior valor; ações levam à ficha e a `/cobrancas?empresaGuid=&emAtraso=true`; vazio explicativo.

- [x] T7 — Aba Recebimentos
  - Arquivos: `src/app/(admin)/financeiro/recebimentos/page.tsx`, `src/components/financeiro/RecebimentosView.tsx`
  - Pronto quando: período e agrupamento na URL; cartões de total, quantidade e ticket médio (zero tratado); gráfico + tabela.

- [x] T8 — Aba Previsão
  - Arquivos: `src/app/(admin)/financeiro/previsao/page.tsx`, `src/components/financeiro/PrevisaoView.tsx`
  - Pronto quando: seletor de meses respeitado; cartões "Em atraso" e "Total previsto"; gráfico e tabela mês a mês.

- [ ] T9 — Verificação final
  - Arquivos: —
  - Pronto quando: lint, testes e build passam; números coerentes com dashboard e cobranças para o mesmo critério.

## Registro de execução
- Implementadas e validadas com testes (suíte completa: 333 testes), lint limpo e build.
- Pendentes: **T1** (formato dos itens de inadimplentes, períodos e meses, e valores aceitos de `agrupar` — hoje tolerante e com "dia"/"mes" como hipótese) e **T9** (coerência de números com dashboard e cobranças).

## Confirmado na API real (túnel aberto)
- `agrupar` aceita `dia` e `mes`; outro valor não dá erro e a API agrupa por mês. Sem `de`/`ate` o padrão é os últimos 12 meses (`mes`) ou 30 dias (`dia`). `meses` fora de 1 a 12 não dá erro.
- Itens de `periodos`, `meses` e inadimplentes continuam sem dados (T1 aberta).
