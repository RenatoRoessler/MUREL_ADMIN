# Tech Spec: Empresas clientes (lista e detalhe)

## Referências
- PRD: ./prd.md
- Design: sistema em `../admin-fundacao/techspec.md`.
- Contratos: `GET /admin/empresas` → `PaginaAdmin<EmpresaResumo>`; `GET /admin/empresas/{guid}` → `EmpresaDetalhe` (tipos em `src/types/admin.ts`). Filtros: `busca`, `status`, `planoAdesaoId`, `vencendoEmDias`, `inadimplente`, `incluirConveniadas`, `pagina`, `tamanhoPagina`.

## Design
- **`/empresas`:** barra de filtros (busca com debounce, situação, plano, vencendo em N dias, switches "Somente inadimplentes" e "Incluir conveniadas"), `DataTable` com as colunas do RF1 (em telas estreitas, colunas secundárias viram linha expansível), `Pagination` com total.
- **`/empresas/[empresaGuid]`:** cabeçalho com razão social, CNPJ (mono), `StatusBadge` da assinatura e menu de ações (abre os fluxos de `admin-assinaturas` e `admin-cobrancas`). Abaixo, abas: **Resumo** (cadastro, assinatura, uso), **Cobranças**, **Histórico**, **Administradores**.
- **Estados:** vazio por aba, "empresa não encontrada" (404 da API → `not-found` com link de volta), esqueleto de ficha.
- **Componentes novos:** `src/components/empresas/FiltrosEmpresas.tsx`, `TabelaEmpresas.tsx`, `FichaEmpresa.tsx`, `ResumoAssinatura.tsx`, `IndicadoresUso.tsx`, `AbasEmpresa.tsx`. Reaproveita `DataTable`, `StatusBadge`, `Pagination`, `EmptyState`.
- **Mapa de status:** `STATUS_ASSINATURA` → rótulo e tom em `src/lib/format/status.ts`; `null` → "Sem assinatura".

## Arquitetura da solução
- `src/app/(admin)/empresas/page.tsx` e `[empresaGuid]/page.tsx` (Server, metadata) → views Client.
- `src/hooks/admin/useEmpresas.ts` (`useQuery`, `keepPreviousData` para paginação suave) e `useEmpresa.ts`; chaves `queryKeys.empresas.list(filtros)` e `.detail(guid)`.
- **Filtros em URL:** schema zod `src/lib/schemas/empresasFiltros.ts` consumido por `useUrlFilters` (RF10). `incluirConveniadas` falso por padrão e omitido da URL quando padrão.
- **Plano no filtro:** opções vêm de `GET /api/v1/Plano` (hook `usePlanos`, também usado em `admin-assinaturas`); serviço novo `src/services/planos.ts`. Formato a confirmar antes de implementar.
- **Aba Cobranças da ficha:** usa o campo `cobrancas` do detalhe (itens ainda não observados; tipar quando houver dados). Se for insuficiente, usa `GET /admin/cobrancas?empresaGuid=` (mesmo componente de `admin-cobrancas`).
- **Atalhos:** auditoria da empresa → `/auditoria?empresaGuid=...`.
- **Invalidação:** ações de assinatura e cobrança invalidam `empresas.detail(guid)` e `empresas.list`.

## Decisões e trade-offs
- Abas na mesma rota (estado em `?aba=`), sem rotas aninhadas: ficha única, menos navegação.
- Debounce de 300 ms na busca, aplicado ao valor da URL só após o debounce.
- `keepPreviousData` evita "piscar" ao paginar.
- Colunas definidas como dado (array tipado), testáveis, em vez de JSX por coluna.

## Riscos / pontos de atenção
- Campos de endereço, telefone e outros podem vir `null`; formatadores precisam tolerar.
- `tipoEmpresa` é numérico sem enum documentado: exibir rótulo só depois de confirmar o mapa (estacionamento, lava-rápido, valet, combinações no GIPE); até lá, mostrar o código como "Tipo N".
- Formatos de `administradores`, `historico` e `cobrancas` desconhecidos (vazios na base de teste).

## Fora de escopo técnico
Edição de cadastro, criação de empresas, exportação, ações em lote.
