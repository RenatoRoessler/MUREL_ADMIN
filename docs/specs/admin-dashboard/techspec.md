# Tech Spec: Dashboard (Visão geral)

## Referências
- PRD: ./prd.md
- Design: sistema em `../admin-fundacao/techspec.md`.
- Contrato: `GET /admin/dashboard` → `DashboardAdmin` (já tipado em `src/types/admin.ts`).

## Design
- **Tela:** `/` com cabeçalho (título, "Atualizado às HH:mm", botão atualizar) e quatro seções: Clientes, Assinaturas, Trials, Financeiro. Cada seção é uma grade de `StatCard`.
- **Hierarquia:** MRR, recebido no mês e em atraso são os cartões grandes; o restante é secundário. "Em atraso", "trials vencidos" e "inadimplentes" usam tom de alerta apenas quando o valor é maior que zero.
- **Distribuição de assinaturas:** barra horizontal empilhada com legenda em lista (rótulo, quantidade, percentual); alternativa em tabela para leitores de tela.
- **Estados:** esqueleto por seção; erro por seção com "Tentar de novo"; valor zero exibido como `0`.
- **Componentes:** reaproveita `StatCard`, `StatusBadge`, `Skeleton`, `ErrorState`. Novo: `src/components/dashboard/DistribuicaoAssinaturas.tsx` (SVG/CSS simples, sem biblioteca).

## Arquitetura da solução
- `src/app/(admin)/page.tsx` (Server Component, metadata) renderiza `DashboardView`.
- `src/components/dashboard/DashboardView.tsx` (Client): usa `useDashboard()`.
- `src/hooks/admin/useDashboard.ts`: `useQuery` com `queryKeys.dashboard`, `staleTime` de 60 s e `refetchOnWindowFocus`; expõe `dataUpdatedAt` para o rótulo "Atualizado".
- `src/components/dashboard/indicadores.ts`: configuração declarativa dos cartões (rótulo, campo, formato `moeda | inteiro | percentual`, destino) para evitar JSX repetido e permitir teste.
- **Links dos indicadores (RF6):** montados com os parâmetros aceitos pelas listas: em atraso → `/cobrancas?emAtraso=true`; inadimplentes → `/financeiro/inadimplentes`; trials vencendo 3/7 dias → `/trials?vencendoEmDias=3|7`; vencidos → `/trials?vencidos=true`; empresas ativas, novas, conveniadas → `/empresas` com `status`/`incluirConveniadas` quando existirem. Indicadores sem lista equivalente (cancelamentos no mês, MRR) não são clicáveis.
- `taxaConversaoTrial`: tratada como fração ou percentual conforme o valor real; confirmar com dados (a conta `convertidasDoTrial / trialsEncerrados` deve bater) antes de formatar.

## Decisões e trade-offs
- Sem biblioteca de gráficos: um único gráfico simples não justifica a dependência.
- Uma única requisição; falha dela afeta todas as seções, então o "erro por seção" na prática é um erro único na primeira versão (as seções continuam isoladas visualmente para facilitar dividir depois).
- Sem polling automático; atualização manual e ao voltar o foco para a aba.

## Riscos / pontos de atenção
- Nomes e unidades dos campos (`mrr`, `taxaConversaoTrial`) precisam de confirmação com dados não nulos; a base atual tem poucos registros.
- Os destinos filtrados dependem dos nomes de parâmetro definidos nos techspecs de empresas, trials e cobranças (manter alinhados).

## Fora de escopo técnico
Séries históricas, comparação com períodos anteriores, exportação, personalização de cartões.
