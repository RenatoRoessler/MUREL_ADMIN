# PRD: Cobranças das assinaturas

## Problema
A Murel recebe mensalidades das empresas por Pix, cartão ou boleto, mas não há um registro operacional no painel para saber o que foi cobrado, o que foi pago, o que está atrasado e para corrigir situações (pagamento fora do sistema, cobrança lançada errado, estorno).

## Objetivo
O admin lista e filtra cobranças, lança cobranças avulsas, registra o recebimento (baixa) e cancela ou estorna com motivo, mantendo o financeiro da Murel fiel à realidade.

## Usuário-alvo
Financeiro e administradores da Murel.

## Requisitos funcionais
- RF1: Lista paginada de cobranças com filtros: situação (pendente, pago, falhou, estornado, cancelado), método de pagamento, empresa, somente em atraso, intervalo de vencimento e intervalo de pagamento.
- RF2: Lançar cobrança avulsa: empresa, valor, vencimento, método de pagamento e observação.
- RF3: Baixa de cobrança: data do pagamento (vazio = agora), método, valor pago (vazio = valor da cobrança) e observação; para cobrança do plano em assinatura ativa, opção "gerar a cobrança do próximo período" (marcada por padrão).
- RF4: Cancelar cobrança (pendente) e estornar cobrança (paga), ambos com motivo e confirmação.
- RF5: Ações oferecidas conforme a situação da cobrança; a recusa da API é explicada ao usuário.
- RF6: A lista pode ser aberta já filtrada a partir do dashboard (em atraso) e da ficha da empresa (cobranças daquela empresa).
- RF7: Total e quantidade dos registros filtrados visíveis.
- RF8: Valores e datas no padrão do painel; situação sempre com texto e cor.

## Fora de escopo
Integração com gateway de pagamento ou emissão de boleto; reenvio de cobrança ao cliente; conciliação bancária; emissão de nota fiscal; edição do valor de uma cobrança existente.

## Critérios de aceite
- [ ] Cada filtro e suas combinações refletem na lista e no total.
- [ ] Lançar cobrança válida a faz aparecer como pendente na lista e na ficha da empresa.
- [ ] Baixa com campos opcionais vazios registra pagamento total e agora, e avisa isso antes de confirmar.
- [ ] Baixa de cobrança do plano com "gerar próxima" cria a cobrança seguinte.
- [ ] Cancelar e estornar exigem motivo e confirmação, e não podem ser enviados duas vezes.
- [ ] Valor zero ou negativo e vencimento ausente são barrados antes do envio.

## Métricas de sucesso
Todo recebimento e ajuste passa pelo painel com motivo registrado; os totais batem com os do dashboard.
