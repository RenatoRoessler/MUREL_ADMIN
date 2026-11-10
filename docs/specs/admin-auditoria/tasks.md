# Tasks: Auditoria das ações administrativas

Referências: ./prd.md, ./techspec.md. Depende de `admin-autenticacao` e do `SeletorEmpresa` de `admin-cobrancas` (T5).

- [x] T1 — Levantar ações e fuso
  - Arquivos: `docs/specs/admin-auditoria/techspec.md`
  - Pronto quando: lista de códigos de `acao` observados na API e o tratamento do fuso de `data` (UTC sem `Z`?) e da ordenação estão anotados.

- [x] T2 — Rótulos de ação
  - Arquivos: `src/lib/format/acaoAuditoria.ts`, teste
  - Pronto quando: códigos conhecidos têm rótulo legível; desconhecidos aparecem como vêm, sem quebrar.

- [x] T3 — Data e hora da auditoria
  - Arquivos: `src/lib/format/date.ts`, teste
  - Pronto quando: formata data+hora no fuso do navegador, tratando valores sem fuso conforme a T1, testado com horário conhecido.

- [x] T4 — Schema de filtros e hook
  - Arquivos: `src/lib/schemas/auditoriaFiltros.ts`, `src/hooks/admin/useAuditoria.ts`, testes
  - Pronto quando: `empresaGuid` uuid opcional, `pagina` e `tamanhoPagina` na URL; `keepPreviousData`; chave `queryKeys.auditoria.list`.

- [x] T5 — Tabela e detalhe expansível
  - Arquivos: `src/components/auditoria/TabelaAuditoria.tsx`, `DetalheExpansivel.tsx`, testes
  - Pronto quando: colunas do RF1; `detalhe` truncado com "Ver mais"; textos renderizados como texto (nunca HTML); registro sem empresa sem campos quebrados; nenhum controle de edição ou exclusão.

- [x] T6 — Página e filtro por empresa
  - Arquivos: `src/app/(admin)/auditoria/page.tsx`, `src/components/auditoria/AuditoriaView.tsx`
  - Pronto quando: `SeletorEmpresa` com chip removível quando o filtro vem da URL; vazio, erro e esqueleto.

- [x] T7 — Atalho na ficha da empresa
  - Arquivos: `src/components/empresas/FichaEmpresa.tsx`
  - Pronto quando: link "Ver auditoria" abre `/auditoria?empresaGuid=...`.

- [ ] T8 — Verificação final
  - Arquivos: —
  - Pronto quando: lint, testes e build passam; ações de assinatura e cobrança aparecem com motivo; filtro por empresa mostra só os registros dela.

## Registro de execução
- Implementadas e validadas com testes (suíte completa: 333 testes), lint limpo e build.
- Pendentes: **T1** (só o código `registrar-interacao-prospect` foi observado; demais viram rótulo derivado do próprio código) e **T8**. Achado: datas sem fuso vêm no horário de Brasília (login às 20:18 UTC veio como 17:18); a tela as mostra como recebidas.

## Confirmado na API real (túnel aberto)
- Ações observadas: `registrar-interacao-prospect`, `cadastrar-prospect`, `alterar-prospect`, `conceder-cortesia`; as demais caem no rótulo derivado do código.
- Registros vêm do mais recente ao mais antigo; datas sem fuso estão no horário de Brasília; `detalhe` é JSON `{antes, depois}` (chaves em PascalCase).
