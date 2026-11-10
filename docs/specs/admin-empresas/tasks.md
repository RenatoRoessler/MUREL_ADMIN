# Tasks: Empresas clientes

Referências: ./prd.md, ./techspec.md. Depende de `admin-fundacao` e `admin-autenticacao`.

- [ ] T1 — Confirmar formatos pendentes
  - Arquivos: `src/types/admin.ts`, `docs/specs/admin-empresas/techspec.md`
  - Pronto quando: formato de `GET /api/v1/Plano`, mapa de `tipoEmpresa` e itens de `administradores`, `historico` e `cobrancas` estão tipados (ou registrados como ainda desconhecidos).

- [x] T2 — Serviço e hook de planos
  - Arquivos: `src/services/planos.ts`, `src/hooks/admin/usePlanos.ts`, teste
  - Pronto quando: lista de planos de adesão carregada e em cache; usada pelo filtro e por `admin-assinaturas`.

- [x] T3 — Schema de filtros
  - Arquivos: `src/lib/schemas/empresasFiltros.ts`, teste
  - Pronto quando: valida `busca`, `status`, `planoAdesaoId`, `vencendoEmDias`, `inadimplente`, `incluirConveniadas`, `pagina`, `tamanhoPagina`; `incluirConveniadas` falso é omitido da URL.

- [x] T4 — Hooks de dados
  - Arquivos: `src/hooks/admin/useEmpresas.ts`, `useEmpresa.ts`, teste
  - Pronto quando: lista com `keepPreviousData`; detalhe por GUID; chaves `queryKeys.empresas.list/detail`.

- [x] T5 — Filtros da lista
  - Arquivos: `src/components/empresas/FiltrosEmpresas.tsx`, teste
  - Pronto quando: busca com debounce de 300 ms, situação, plano, vencendo em N dias e os dois switches, tudo refletido na URL.

- [x] T6 — Tabela de empresas
  - Arquivos: `src/components/empresas/TabelaEmpresas.tsx`, `src/app/(admin)/empresas/page.tsx`
  - Pronto quando: colunas do RF1; destaque de inadimplentes e de vencimento próximo; "Sem assinatura" para `null`; abrir a ficha e voltar preserva filtros e página.

- [x] T7 — Ficha: resumo
  - Arquivos: `src/components/empresas/FichaEmpresa.tsx`, `ResumoAssinatura.tsx`, `IndicadoresUso.tsx`
  - Pronto quando: cadastro, assinatura e uso exibidos tolerando campos `null`; cabeçalho com `StatusBadge` e ponto de encaixe do menu de ações.

- [x] T8 — Ficha: abas
  - Arquivos: `src/components/empresas/AbasEmpresa.tsx` (Resumo, Cobranças, Histórico, Administradores)
  - Pronto quando: aba em `?aba=`; cada aba vazia mostra `EmptyState` explicativo; atalho para a auditoria da empresa.

- [x] T9 — Rota da ficha e 404
  - Arquivos: `src/app/(admin)/empresas/[empresaGuid]/page.tsx`, `not-found.tsx`
  - Pronto quando: GUID inexistente (404 da API) mostra "empresa não encontrada" com link de volta.

- [ ] T10 — Verificação final
  - Arquivos: —
  - Pronto quando: lint, testes e build passam; busca, cada filtro e combinações conferidos com dados reais.

## Registro de execução
- Implementadas e validadas com testes (suíte completa: 333 testes), lint limpo e build.
- Pendentes: **T1** (o formato de `GET /api/v1/Plano`, o mapa de `tipoEmpresa` — vistos 1 e 5, sem rótulo — e os itens de administradores/histórico/cobranças continuam não observados; a ficha mostra essas listas em tabela genérica e `Tipo N`) e **T10** (conferir busca e filtros com dados reais).

## Confirmado na API real (túnel aberto)
- `GET /api/v1/Plano`: `{planoAdesaoId, plano, tipoPeriodoPlano(+Descricao), validadeDuracaoMeses, valor, valorPromocional, emPromocao, valorAtual, ordemExibicao}` — tipado e em uso nos seletores.
- `tipoEmpresa`: 1 a 4 do cadastro de adesão do GIPE; 5 observado na empresa conveniada (rótulo inferido). Itens de administradores, histórico e cobranças da ficha seguem sem dados para observar (T1 e T10 abertas).
