# PRD: Empresas clientes (lista e detalhe)

## Problema
Não há um lugar para ver quais empresas usam o GIPE, em que situação está a assinatura de cada uma, se estão em dia e se de fato estão usando o sistema. Atender um cliente ou decidir uma cobrança exige juntar essas informações.

## Objetivo
O admin encontra qualquer empresa rapidamente, vê sua situação comercial e financeira e abre uma ficha completa com cadastro, assinatura, uso do sistema, histórico e cobranças.

## Usuário-alvo
Administradores da Murel em atendimento, cobrança e acompanhamento de clientes.

## Requisitos funcionais
- RF1: Lista paginada de empresas com razão social, nome fantasia, CNPJ, cidade/UF, situação da assinatura, plano, valor contratado, fim do trial, próxima cobrança, dias para vencer, quantidade e valor em atraso e data do último pagamento.
- RF2: Busca por texto (nome, CNPJ).
- RF3: Filtros: situação da assinatura, plano, vencendo em N dias, somente inadimplentes e incluir ou não empresas conveniadas (por padrão, ocultas).
- RF4: Destaque visual de empresas inadimplentes e de assinaturas próximas do vencimento.
- RF5: Ficha da empresa: dados cadastrais (razão social, fantasia, CNPJ, tipo, endereço completo, telefone, site), situação ativa/inativa e data de criação.
- RF6: Ficha — assinatura: situação, plano, valor contratado, início, fim do trial, próxima cobrança, data e motivo de cancelamento, validade em meses.
- RF7: Ficha — administradores da empresa e indicadores de uso (usuários ativos, mensalistas ativos, veículos no pátio, entradas nos últimos 30 dias, última entrada).
- RF8: Ficha — histórico da assinatura e cobranças da empresa.
- RF9: A ficha é ponto de partida das ações de assinatura (PRD `admin-assinaturas`) e do lançamento de cobrança (PRD `admin-cobrancas`).
- RF10: Os filtros e a página atual ficam na URL, permitindo compartilhar e voltar da ficha para a mesma lista.

## Fora de escopo
Editar dados cadastrais da empresa; criar empresas; gerir usuários ou mensalistas do cliente; visão do pátio do cliente.

## Critérios de aceite
- [ ] Buscar por parte do nome ou CNPJ retorna as empresas esperadas.
- [ ] Cada filtro isolado e combinado reflete na lista e no total de registros.
- [ ] Empresas sem assinatura mostram a situação como "sem assinatura" em vez de campos vazios quebrados.
- [ ] Abrir uma empresa e voltar preserva filtros e página.
- [ ] Empresa inexistente mostra "não encontrada" com caminho de volta.
- [ ] Listas vazias de histórico, cobranças e administradores mostram estado vazio explicativo.

## Métricas de sucesso
Localizar uma empresa e ver sua situação financeira e de uso leva poucos cliques, sem consulta a outros sistemas.
