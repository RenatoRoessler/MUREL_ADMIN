# Tech Spec: Visão financeira

## Referências
- PRD: ./prd.md
- Design: sistema em `../admin-fundacao/techspec.md`.
- Contratos: `GET /admin/financeiro/inadimplentes` (lista sem paginação); `GET /admin/financeiro/recebimentos?de&ate&agrupar` → `RecebimentosResponse`; `GET /admin/financeiro/previsao?meses` → `PrevisaoResponse`. Os itens de `periodos`, `meses` e de inadimplentes **nunca foram observados** (base sem dados); precisam ser tipados com dados reais antes da implementação, e os valores aceitos de `agrupar` confirmados na API.

## Design
- **Rotas:** `/financeiro` redireciona para `/financeiro/inadimplentes`; abas (`Inadimplentes`, `Recebimentos`, `Previsão`) como rotas irmãs com um layout compartilhado.
- **Inadimplentes:** tabela por empresa com valor e quantidade em atraso, ordenada por valor; ações "Ver empresa" e "Ver cobranças em atraso" (`/cobrancas?empresaGuid=&emAtraso=true`).
- **Recebimentos:** seletor de período (de/até, atalhos "Este mês", "Mês passado", "Últimos 90 dias") e de agrupamento; três `StatCard` (total, quantidade, ticket médio) e gráfico de barras por período com tabela equivalente.
- **Previsão:** seletor de meses (1–12), cartões "Em atraso" e "Total previsto" e gráfico de barras mês a mês com tabela.
- **Gráficos:** barras em SVG próprio (`src/components/financeiro/GraficoBarras.tsx`) com eixo, valores acessíveis (`role="img"` + tabela alternativa), paleta de status do tema e sem depender só de cor.
- **Estados:** vazio explicativo por aba, erro, esqueleto.

## Arquitetura da solução
- `src/app/(admin)/financeiro/layout.tsx` (abas), `page.tsx` (redirect) e `inadimplentes|recebimentos|previsao/page.tsx`.
- Hooks: `useInadimplentes`, `useRecebimentos(filtros)`, `usePrevisao(meses)` em `src/hooks/admin/`, chaves `queryKeys.financeiro.*`.
- Período: `src/lib/financeiro/periodos.ts` (atalhos → `{de, ate}`) e validação zod `de ≤ ate`; filtros em URL com `useUrlFilters`.
- Ticket médio calculado no cliente (`total / quantidade`, tratando zero); demais totais vêm da API; a soma da série deve ser conferida em teste contra o total (critério de aceite).
- Série e meses mapeados por funções puras `src/lib/financeiro/series.ts` (resposta → pontos do gráfico), testáveis.

## Decisões e trade-offs
- **Gráfico próprio em SVG em vez de biblioteca:** só barras simples; evita dependência, mantém o tema e a acessibilidade sob controle. Revisitar se surgirem outros tipos.
- Sem paginação em inadimplentes (a API não a oferece).
- Três rotas em vez de um único componente com estado: URL compartilhável e carregamento só do que a aba usa.

## Riscos / pontos de atenção
- Tipos dependem de dados reais: bloquear a implementação até haver cobranças e recebimentos de teste, ou obter o formato com o back.
- Consistência com dashboard e cobranças (mesmos critérios de atraso e de mês); testar com um conjunto conhecido.
- Datas e fuso: `de`/`ate` como ISO; confirmar inclusão do último dia.

## Fora de escopo técnico
Exportação, DRE, comparação entre períodos, outros tipos de gráfico.
