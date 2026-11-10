# PRD: Acompanhamento de trials

## Problema
O período de teste é a principal porta de entrada de clientes. Se ninguém acompanha quem está perto do fim e se a empresa realmente usa o sistema, trials viram cancelamento silencioso em vez de conversão.

## Objetivo
O admin vê todos os trials em andamento ou vencidos, entende quais merecem contato e age (contatar, estender, ver a empresa) sem sair do fluxo.

## Usuário-alvo
Administradores e comercial da Murel responsáveis por converter trials em assinaturas.

## Requisitos funcionais
- RF1: Lista de trials com empresa (razão social, fantasia, CNPJ), data de início, fim do trial, dias restantes, responsável (nome, e-mail, celular), entradas nos últimos 30 dias e data da última entrada.
- RF2: Filtros: vencendo em N dias (atalhos 3 e 7 dias) e somente vencidos.
- RF3: Ordenação padrão por proximidade do fim; destaque para vencidos e para os que vencem em até 3 dias.
- RF4: Sinal de engajamento: trials sem entradas recentes ficam evidentes (candidatos a contato).
- RF5: Ações rápidas por linha: abrir a ficha da empresa, copiar e-mail ou celular do responsável e abrir o fluxo de estender trial.
- RF6: A tela pode ser aberta já filtrada a partir do dashboard.

## Fora de escopo
Envio automático de e-mail ou WhatsApp; pontuação de conversão; métricas históricas de conversão por período.

## Critérios de aceite
- [ ] Filtro "vencendo em 7 dias" e "vencidos" mostram exatamente os trials correspondentes.
- [ ] A contagem da lista é coerente com os indicadores de trial do dashboard.
- [ ] Trial vencido aparece com dias restantes negativos ou rótulo de vencido, sem ambiguidade.
- [ ] Empresa que nunca usou o sistema mostra "sem uso" em vez de data vazia.
- [ ] Estender trial a partir da lista atualiza a linha após o sucesso.

## Métricas de sucesso
Aumento da fração de trials contatados antes de vencer; taxa de conversão do trial acompanhada no dashboard.
