# Tasks: Gestão da assinatura de uma empresa

Referências: ./prd.md, ./techspec.md. Depende de `admin-empresas` (ficha e `usePlanos`).

- [x] T1 — Regras de disponibilidade das ações
  - Arquivos: `src/lib/assinatura/acoesDisponiveis.ts`, teste
  - Pronto quando: função pura mapeia situação da assinatura → ações permitidas (hipótese do techspec), com teste por situação; comentário aponta que a API prevalece.

- [x] T2 — Prévia do novo fim do trial
  - Arquivos: `src/lib/assinatura/novoFimTrial.ts`, teste
  - Pronto quando: soma dias ao fim atual ou a hoje se vencido; testes para trial vigente, vencido e limites 1 e 90.

- [x] T3 — Schemas de validação
  - Arquivos: `src/lib/schemas/assinatura.ts`, teste
  - Pronto quando: dias inteiro 1–90; `planoAdesaoId` obrigatório; valor > 0 quando informado; vencimento não passado; motivo opcional ou obrigatório conforme a ação.

- [x] T4 — Mutações
  - Arquivos: `src/hooks/admin/useAcoesAssinatura.ts`, teste
  - Pronto quando: uma mutação por ação chamando `adminAssinatura.*`; `onSuccess` invalida detalhe e lista de empresas, trials, dashboard e auditoria.

- [x] T5 — Diálogo de ação com motivo
  - Arquivos: `src/components/assinaturas/AcaoComMotivoDialog.tsx`, teste
  - Pronto quando: configurável para cancelar, cortesia, bloquear e reativar; cancelar e bloquear exigem digitar o nome fantasia; bloqueia duplo envio; erro da API mantém o formulário preenchido.

- [x] T6 — Diálogo de estender trial
  - Arquivos: `src/components/assinaturas/EstenderTrialDialog.tsx`, teste
  - Pronto quando: valida 1–90 antes de enviar e mostra "novo fim do trial: dd/mm/aaaa".

- [x] T7 — Diálogo de alterar plano
  - Arquivos: `src/components/assinaturas/AlterarPlanoDialog.tsx`, teste
  - Pronto quando: plano, valor opcional (dica do valor atual), método, primeiro vencimento opcional e motivo; campos opcionais vazios são omitidos e o diálogo informa o padrão antes de confirmar.

- [x] T8 — Menu de ações na ficha
  - Arquivos: `src/components/assinaturas/MenuAcoesAssinatura.tsx`, `src/components/empresas/FichaEmpresa.tsx`
  - Pronto quando: oferece só as ações de `acoesDisponiveis`; após sucesso a ficha mostra a nova situação e um toast confirma.

- [ ] T9 — Verificação final
  - Arquivos: —
  - Pronto quando: lint, testes e build passam; as 6 ações testadas em empresa de teste (não em dados reais de cliente); cada uma aparece na auditoria com o motivo.

## Registro de execução
- Implementadas e validadas com testes (suíte completa: 333 testes), lint limpo e build.
- Pendente: **T9** — testar as 6 ações numa empresa de teste e conferir a auditoria. Não executei nenhuma ação (alteram dados reais) e o túnel para a API está fora do ar. A regra de ações por situação (T1) é hipótese; a API prevalece.
