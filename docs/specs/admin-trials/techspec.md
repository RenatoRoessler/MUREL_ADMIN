# Tech Spec: Acompanhamento de trials

## Referências
- PRD: ./prd.md
- Design: sistema em `../admin-fundacao/techspec.md`.
- Contrato: `GET /admin/trials?vencendoEmDias=&vencidos=` → `TrialAdmin[]` (sem paginação). Tipado em `src/types/admin.ts`.

## Design
- **Tela `/trials`:** filtros (atalhos "3 dias", "7 dias", "Vencidos", "Todos" e campo numérico "vencendo em N dias"), tabela ordenada por proximidade do fim.
- **Linha:** empresa (nome fantasia + CNPJ mono), início, fim, `StatusBadge` de dias restantes (alerta se vencido ou ≤ 3, aviso se ≤ 7, neutro nos demais), responsável (nome, e-mail, celular com botões "copiar"), entradas em 30 dias, última entrada ("Sem uso" quando nula).
- **Sinal de engajamento:** badge "Sem uso recente" quando `entradasUltimos30Dias === 0`.
- **Ações por linha:** "Ver empresa", copiar contato, "Estender trial".
- **Estados:** vazio ("Nenhum trial neste filtro"), erro, esqueleto.
- **Componentes novos:** `src/components/trials/FiltrosTrials.tsx`, `TabelaTrials.tsx`, `CopiarBotao.tsx` (em `ui`, reutilizável). Reaproveita `DataTable`, `StatusBadge`.

## Arquitetura da solução
- `src/app/(admin)/trials/page.tsx` (Server, metadata) → `TrialsView` (Client).
- `src/hooks/admin/useTrials.ts`: `useQuery` com `queryKeys.trials.list(filtros)`.
- Filtros em URL com schema zod `src/lib/schemas/trialsFiltros.ts` (`vencendoEmDias` inteiro ≥ 0, `vencidos` booleano); `vencidos` e `vencendoEmDias` são mutuamente exclusivos na UI.
- Ordenação e destaque calculados no cliente por `diasRestantes` (função pura `src/lib/trials/classificar.ts` com testes); a API não pagina nem ordena de forma garantida.
- "Estender trial" reutiliza `EstenderTrialDialog` de `admin-assinaturas`; `onSuccess` invalida `trials`, `dashboard` e `empresas`.
- Cópia: `navigator.clipboard.writeText` com fallback e toast.

## Decisões e trade-offs
- Sem paginação (a API não a oferece); se a lista crescer, paginar no cliente com `Pagination` local.
- Cálculo de severidade fica no front com limiares fixos (3 e 7 dias) alinhados ao dashboard.
- Telefone/e-mail não viram links `tel:`/`mailto:` na primeira versão, para evitar disparo acidental.

## Riscos / pontos de atenção
- Contagem deve bater com os indicadores do dashboard (mesmos critérios de vencimento); validar com dados reais.
- `diasRestantes` negativo para vencidos: confirmar o sinal retornado.
- Celular pode vir em formatos variados; formatar com tolerância.

## Fora de escopo técnico
Envio automático de comunicação, pontuação de conversão, histórico de conversão.
