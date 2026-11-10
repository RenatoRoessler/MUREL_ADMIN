# Tech Spec: Gestão da assinatura de uma empresa

## Referências
- PRD: ./prd.md
- Design: sistema em `../admin-fundacao/techspec.md`; padrão de ação sensível definido lá (`ConfirmDialog`, `useConfirmedAction`).
- Contratos: `POST /admin/empresas/{guid}/assinatura/{estender-trial|alterar-plano|cancelar|cortesia|bloquear|reativar}`; corpos tipados em `src/types/admin.ts` (`EstenderTrialRequest`, `AlterarPlanoRequest`, `MotivoRequest`). Respostas 200 sem corpo documentado; 400 (regra de negócio) e 404.

## Design
- **Ponto de entrada:** menu "Ações da assinatura" na ficha da empresa (`admin-empresas`) e atalho "Estender trial" nas linhas de `admin-trials`.
- **Diálogos:** um `Modal` por ação.
  - Estender trial: campo dias (1–90) com prévia "novo fim do trial: dd/mm/aaaa" e motivo opcional.
  - Alterar plano: seleção de plano, valor contratado (opcional, com dica do valor atual do plano), método (Pix, Cartão, Boleto), primeiro vencimento (opcional) e motivo.
  - Cancelar e Bloquear: confirmação reforçada (digitar o nome fantasia) e motivo.
  - Cortesia e Reativar: confirmação simples com motivo.
- **Estados:** botão em carregando, erro da API dentro do diálogo (formulário preservado), toast de sucesso.
- **Componentes novos:** `src/components/assinaturas/MenuAcoesAssinatura.tsx`, `EstenderTrialDialog.tsx`, `AlterarPlanoDialog.tsx`, `AcaoComMotivoDialog.tsx` (reutilizado por cancelar, cortesia, bloquear e reativar via configuração).

## Arquitetura da solução
- **Disponibilidade das ações:** função pura `src/lib/assinatura/acoesDisponiveis.ts` (`statusAssinatura` → ações) com testes. Regra inicial (hipótese a validar com o back): trial → estender, alterar plano, cortesia, bloquear, cancelar; ativa → alterar plano, cortesia, bloquear, cancelar; bloqueada e cancelada → reativar; cortesia → alterar plano, bloquear, cancelar; sem assinatura → alterar plano. Em qualquer divergência a API prevalece e o motivo da recusa é exibido.
- **Mutações:** `src/hooks/admin/useAcoesAssinatura.ts` com um `useMutation` por ação, chamando `adminAssinatura.*`; `onSuccess` invalida `empresas.detail(guid)`, `empresas.list`, `trials`, `dashboard` e `auditoria`.
- **Prévia do novo fim do trial:** `src/lib/assinatura/novoFimTrial.ts` (soma dias ao fim atual ou a hoje se vencido); a decisão final é do back, a prévia é informativa.
- **Validação:** schemas zod em `src/lib/schemas/assinatura.ts` (dias inteiro 1–90, `planoAdesaoId` obrigatório, valor > 0 quando informado, vencimento não passado, motivo com tamanho máximo a confirmar).
- **Lista de planos:** `usePlanos` (de `admin-empresas`).
- **Valores vazios:** campos opcionais vazios são enviados como `null`/omitidos para o back aplicar o padrão; o diálogo informa o padrão antes de confirmar.

## Decisões e trade-offs
- Sem atualização otimista: ações raras e de alto impacto; espera o servidor e depois invalida.
- Confirmação digitada só para cancelar e bloquear (as destrutivas); as demais usam confirmação simples para não gerar atrito.
- Um componente genérico apenas para as quatro ações iguais (corpo `MotivoRequest`); estender trial e alterar plano têm formulário próprio.

## Riscos / pontos de atenção
- Sem resposta tipada: após a mutação, recarregar a ficha é a fonte da verdade.
- Regras de transição exatas desconhecidas; testar contra a API (em ambiente que permita escrita) antes de fixar `acoesDisponiveis`.
- Erros 400 vêm em formatos diferentes; reutilizar `normalizeError` e testar mensagens.
- Ações irreversíveis em dados reais: testes manuais só em empresa de teste.

## Fora de escopo técnico
Desfazer, ações em lote, edição de planos, notificação ao cliente.
