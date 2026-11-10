# Tech Spec: Cobranças das assinaturas

## Referências
- PRD: ./prd.md
- Design: sistema em `../admin-fundacao/techspec.md`.
- Contratos: `GET /admin/cobrancas` (filtros `status`, `metodo`, `empresaGuid`, `emAtraso`, `vencimentoDe/Ate`, `pagamentoDe/Ate`, `pagina`, `tamanhoPagina`); `POST /admin/cobrancas` (`LancarCobrancaRequest`); `POST /admin/cobrancas/{id}/baixa` (`BaixaCobrancaRequest`); `POST .../cancelar` e `.../estornar` (`MotivoRequest`). Tipos em `src/types/admin.ts`.
- **Lacuna:** o item da lista de cobranças nunca foi observado (base sem cobranças). O tipo `Cobranca` deve ser definido a partir de dados reais antes da implementação; até lá, `Registro`.

## Design
- **`/cobrancas`:** filtros (situação, método, empresa por busca, switch "Em atraso", intervalos de vencimento e de pagamento), tabela com empresa, valor, vencimento, pagamento, método, `StatusBadge`, observação e menu de ações; rodapé com total filtrado e paginação.
- **Diálogos:** Lançar cobrança (empresa, valor, vencimento, método, observação); Dar baixa (data, método, valor pago, observação, caixa "Gerar cobrança do próximo período" marcada); Cancelar e Estornar (motivo obrigatório, confirmação).
- **Situação por ação:** pendente → baixar, cancelar; paga → estornar; demais sem ações.
- **Estados:** vazio por filtro, erro, esqueleto; formulários preservados em erro.
- **Componentes novos:** `src/components/cobrancas/FiltrosCobrancas.tsx`, `TabelaCobrancas.tsx`, `LancarCobrancaDialog.tsx`, `BaixaCobrancaDialog.tsx`, `AcaoCobrancaDialog.tsx`, `SeletorEmpresa.tsx` (busca de empresa via `useEmpresas`, reutilizável em prospecção para vincular a conversão).

## Arquitetura da solução
- `src/app/(admin)/cobrancas/page.tsx` (Server) → `CobrancasView` (Client). A ficha da empresa embute `TabelaCobrancas` com `empresaGuid` fixo.
- Hooks em `src/hooks/admin/`: `useCobrancas` (`keepPreviousData`), `useLancarCobranca`, `useBaixarCobranca`, `useCancelarCobranca`, `useEstornarCobranca`. `onSuccess` invalida `cobrancas`, `empresas.detail`, `financeiro.*`, `dashboard`, `auditoria`.
- Filtros em URL via `useUrlFilters` e schema `src/lib/schemas/cobrancasFiltros.ts`; datas como `yyyy-MM-dd` na URL, enviadas à API como ISO.
- **Valores monetários:** entrada com máscara BRL convertida para `number` em reais (a API usa `double`); arredondar a 2 casas antes de enviar. Nunca somar com ponto flutuante no front; totais vêm da API.
- Validação em `src/lib/schemas/cobrancas.ts`: valor > 0, vencimento obrigatório, `valorPago` > 0 quando informado, data de pagamento não futura, motivo obrigatório em cancelar e estornar.
- **Ações disponíveis:** `src/lib/cobrancas/acoesDisponiveis.ts` (situação → ações), a API prevalece.

## Decisões e trade-offs
- Seleção de empresa por busca remota com debounce, não select com todas as empresas (a base pode crescer).
- "Gerar próxima" mostrado só quando a cobrança é do plano (identificação depende do campo real do item; esconder até conhecê-lo e deixar a API aplicar o padrão `true`).
- Datas enviadas em ISO com fuso local; confirmar como o back interpreta vencimentos sem hora.

## Riscos / pontos de atenção
- Operações financeiras em produção: duplo envio, valor errado e estorno indevido; botões com bloqueio de reenvio, resumo antes de confirmar e testes só em empresa de teste.
- Formato do item e enum `EStatusPagamento` (0–4) devem ser confirmados com dados.
- Intervalos de data: validar `de ≤ até` no cliente.

## Fora de escopo técnico
Gateway de pagamento, boleto, conciliação, nota fiscal, edição de cobrança.
