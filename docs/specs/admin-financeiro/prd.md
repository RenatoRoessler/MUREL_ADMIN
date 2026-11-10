# PRD: Visão financeira (inadimplência, recebimentos e previsão)

## Problema
Além de cobranças individuais, a gestão precisa responder perguntas agregadas: quem está devendo e quanto, quanto entrou em um período e quanto deve entrar nos próximos meses. Sem isso o fluxo de caixa é uma estimativa.

## Objetivo
O admin consulta inadimplentes, recebimentos por período e previsão de receita em uma área única, com filtros simples e valores totalizados.

## Usuário-alvo
Financeiro e gestores da Murel.

## Requisitos funcionais
- RF1: Inadimplentes: lista de empresas com cobrança em atraso, com valor e quantidade em atraso, ordenada pelo maior valor, com acesso à ficha da empresa e às cobranças atrasadas dela.
- RF2: Recebimentos: o admin escolhe o período (de, até) e o agrupamento (por exemplo, por dia ou por mês); vê total, quantidade e a série por período, em tabela e em gráfico.
- RF3: Previsão: o admin escolhe quantos meses à frente; vê o que já está em atraso, o total previsto e o previsto mês a mês.
- RF4: Período inválido (fim antes do início) é barrado antes do envio, e o erro da API é explicado quando ocorrer.
- RF5: Os números são coerentes com o dashboard e com a lista de cobranças para o mesmo critério.
- RF6: Estados vazios explicam o motivo (sem inadimplentes, sem recebimentos no período).

## Fora de escopo
Exportar para planilha; DRE ou contabilidade; comparação entre períodos; despesas da Murel.

## Critérios de aceite
- [ ] Trocar período e agrupamento atualiza total, quantidade e série.
- [ ] A soma da série é igual ao total mostrado.
- [ ] A previsão respeita o número de meses escolhido.
- [ ] Inadimplentes abre a ficha e a lista de cobranças filtrada da empresa.
- [ ] Gráficos têm alternativa em tabela e não dependem só de cor.

## Métricas de sucesso
A projeção de caixa dos próximos meses é consultada no painel em vez de montada manualmente.

## Pontos em aberto
O formato dos itens de inadimplentes, períodos e meses da previsão ainda não foi observado com dados reais; os valores de agrupamento aceitos pela API precisam ser confirmados antes do design.
