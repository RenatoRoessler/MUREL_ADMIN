# PRD: Gestão da assinatura de uma empresa

## Problema
Decisões comerciais sobre a assinatura (dar mais tempo de trial, trocar de plano, conceder cortesia, bloquear por inadimplência, cancelar, reativar) hoje não têm um caminho no painel. Feitas fora dele, não deixam registro e dependem de quem tem acesso ao banco ou ao back.

## Objetivo
O admin executa, a partir da ficha da empresa, cada ação sobre a assinatura com confirmação e motivo, vê o efeito imediato e a ação fica registrada na auditoria.

## Usuário-alvo
Administradores da Murel com autoridade para decidir sobre contratos de clientes.

## Requisitos funcionais
- RF1: Estender trial: informa de 1 a 90 dias e motivo opcional; mostra a nova data de fim do trial antes de confirmar (soma ao fim atual do trial ou a hoje, se já venceu).
- RF2: Alterar plano: escolhe o plano de adesão, valor contratado (vazio = valor atual do plano, promocional quando houver), método de pagamento (Pix, cartão de crédito ou boleto), primeiro vencimento (vazio = dia seguinte ao fim do trial se ainda vale, ou hoje) e motivo.
- RF3: Cancelar assinatura, Conceder cortesia, Bloquear e Reativar: cada uma com motivo e confirmação explícita.
- RF4: Apenas as ações possíveis para a situação atual são oferecidas (ex.: reativar só para bloqueada ou cancelada; estender trial só para trial). Em caso de dúvida, a API decide e o motivo da recusa é mostrado.
- RF5: Ações destrutivas (cancelar, bloquear) têm confirmação reforçada, com o nome da empresa visível.
- RF6: Após o sucesso, a ficha da empresa mostra a situação atualizada e uma notificação confirma a ação.
- RF7: Erros de regra de negócio da API são mostrados em linguagem clara, mantendo o formulário preenchido.

## Fora de escopo
Desfazer ação (a correção é uma nova ação); ações em lote sobre várias empresas; edição de planos de adesão; envio de comunicação ao cliente.

## Critérios de aceite
- [ ] Cada uma das 6 ações pode ser concluída pela ficha e a situação exibida muda de acordo.
- [ ] Estender trial rejeita valores fora de 1–90 antes de enviar.
- [ ] Alterar plano com campos opcionais vazios usa os padrões descritos e informa isso ao usuário.
- [ ] Cancelar e bloquear exigem confirmação reforçada e não podem ser enviados duas vezes.
- [ ] Resposta de erro da API não apaga o que o usuário digitou.
- [ ] Toda ação concluída aparece na auditoria com o motivo informado.

## Métricas de sucesso
Nenhuma mudança de assinatura precisa ser feita fora do painel; cada mudança tem motivo registrado.
