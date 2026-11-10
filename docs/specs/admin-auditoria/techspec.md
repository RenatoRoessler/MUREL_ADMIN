# Tech Spec: Auditoria das ações administrativas

## Referências
- PRD: ./prd.md
- Design: sistema em `../admin-fundacao/techspec.md`.
- Contrato: `GET /admin/auditoria?empresaGuid&pagina&tamanhoPagina` → `PaginaAdmin<AuditoriaAdmin>` (tipado e observado com dados reais: `adminAuditoriaId`, `adminNome`, `acao`, `entidade`, `entidadeId`, `empresaGuid`, `razaoSocial`, `detalhe`, `motivo`, `ip`, `data`).

## Design
- **`/auditoria`:** filtro por empresa (`SeletorEmpresa`, com chip removível quando vem da URL), tabela cronológica com data e hora, admin, ação, entidade (+ id), empresa, motivo e IP (mono). O `detalhe` aparece truncado com "Ver mais" que expande a linha.
- **Ações legíveis:** mapa `acao` → rótulo em `src/lib/format/acaoAuditoria.ts`; valores desconhecidos aparecem como vêm. Os códigos reais devem ser levantados da API (lista de ações observadas) antes de fixar o mapa.
- **Estados:** vazio, erro, esqueleto; sem controles de edição ou exclusão.
- **Componentes novos:** `src/components/auditoria/TabelaAuditoria.tsx`, `DetalheExpansivel.tsx`. Reaproveita `DataTable`, `Pagination`, `SeletorEmpresa`.

## Arquitetura da solução
- `src/app/(admin)/auditoria/page.tsx` (Server, metadata) → `AuditoriaView` (Client).
- `src/hooks/admin/useAuditoria.ts` (`useQuery`, `keepPreviousData`), chave `queryKeys.auditoria.list(filtros)`.
- Filtro em URL via `useUrlFilters` com schema `src/lib/schemas/auditoriaFiltros.ts` (`empresaGuid` uuid opcional, `pagina`, `tamanhoPagina`).
- Atalho na ficha da empresa: link para `/auditoria?empresaGuid=...`.
- Data e hora no fuso do navegador com `Intl.DateTimeFormat` (`date.ts` da fundação); o valor da API é tratado como UTC se não trouxer deslocamento (confirmar; o campo observado não trazia `Z`).
- Ordenação: confirmar que a API já retorna do mais recente ao mais antigo; se não, ordenar apenas a página corrente e registrar a limitação.

## Decisões e trade-offs
- Somente leitura e sem filtros extras: a API só filtra por empresa; filtros por período e admin entram quando o back oferecer (evita filtrar só a página atual, o que enganaria o usuário).
- Sem polling nem tempo real.

## Riscos / pontos de atenção
- Fuso: datas sem `Z` podem ser interpretadas como locais e ficar deslocadas; testar com um horário conhecido.
- `detalhe` e `motivo` são texto livre: renderizar como texto, nunca como HTML.
- Dados sensíveis no `detalhe` (IP, nomes): a tela é restrita a admins autenticados; nada é copiado a logs do front.

## Fora de escopo técnico
Edição, exclusão, exportação, alertas, filtros por período ou admin.
