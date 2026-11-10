# PRD: Dashboard (Visão geral)

## Problema
Para saber a saúde do negócio, a equipe hoje teria de abrir várias listas e somar à mão: quantos clientes ativos, quanto entra por mês, quanto está atrasado, quantos trials estão para vencer. Sem uma visão única, problemas de cobrança e oportunidades de conversão passam despercebidos.

## Objetivo
Ao abrir o painel, o admin vê em uma tela os principais números do negócio e consegue, a partir de cada um, ir direto à lista que o explica.

## Usuário-alvo
Administradores e gestores da Murel, como primeira tela do dia.

## Requisitos funcionais
- RF1: Bloco de clientes: total de empresas, ativas, novas no mês e conveniadas.
- RF2: Bloco de assinaturas: distribuição por situação (trial, ativa, cortesia, bloqueada, cancelada, expirada, pendente) e total de assinaturas ativas e cortesias.
- RF3: Bloco de trials: ativos, vencendo em 3 dias, vencendo em 7 dias, vencidos, encerrados e taxa de conversão do trial (convertidas sobre encerrados).
- RF4: Bloco financeiro: receita recorrente mensal (MRR), recebido no mês (valor e quantidade), a receber no mês (valor e quantidade), em atraso (valor e quantidade) e empresas inadimplentes.
- RF5: Cancelamentos no mês.
- RF6: Cada indicador relevante leva à lista filtrada correspondente (ex.: "em atraso" abre cobranças em atraso; "trials vencendo em 7 dias" abre trials com esse filtro).
- RF7: Indicadores de atenção (trials vencidos, inadimplência) recebem destaque visual proporcional à gravidade.
- RF8: Mostra o momento da última atualização e permite atualizar manualmente.

## Fora de escopo
Gráficos de série histórica (a API entrega só o instante atual); metas e comparações com períodos anteriores; exportação; personalização de indicadores.

## Critérios de aceite
- [ ] Todos os indicadores dos RF1 a RF5 aparecem com valores iguais aos retornados pela API.
- [ ] Valores em reais e percentuais seguem a formatação padrão do painel.
- [ ] Clicar em um indicador com lista correspondente abre essa lista já filtrada.
- [ ] Falha ao carregar mostra erro com "tentar de novo" sem quebrar o resto da página.
- [ ] Zero em um indicador é exibido como 0, não como vazio.

## Métricas de sucesso
A equipe passa a identificar trials prestes a vencer e atrasos sem abrir as listas manualmente.
