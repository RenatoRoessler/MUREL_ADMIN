# PRD: Fundação do painel Murel Admin

## Problema
O painel precisa de uma base comum antes de qualquer tela de negócio. Hoje há só um esqueleto com menu provisório (Clientes, Planos, Usuários) que não corresponde ao que a API administrativa realmente oferece, e não existe padrão para listas, filtros, paginação, confirmações, mensagens de erro ou valores monetários e datas. Sem isso, cada tela inventaria o seu e o painel ficaria inconsistente.

## Objetivo
Existir uma estrutura de navegação coerente com as áreas reais do negócio e um conjunto de comportamentos padrão (carregando, vazio, erro, confirmação, resultado de ação) que todas as demais features reutilizam, com a identidade visual da marca Murel.

## Usuário-alvo
Equipe interna da Murel (administradores), usando o painel em desktop no dia a dia e ocasionalmente em tela menor para consultas rápidas.

## Requisitos funcionais
- RF1: Menu principal com as áreas: Visão geral, Empresas, Trials, Cobranças, Financeiro, Prospecção e Auditoria; indica a área atual e substitui os itens provisórios.
- RF2: Cabeçalho com identificação do admin logado e ação de sair.
- RF3: Padrão de lista: filtros, ordenação visível, paginação com total de registros e tamanho de página.
- RF4: Estados padronizados para qualquer tela de dados: carregando, vazio (com orientação do que fazer), erro com opção de tentar de novo e sessão expirada.
- RF5: Padrão de ação sensível: confirmação explícita, campo de motivo quando a ação exigir, bloqueio de duplo envio e retorno claro de sucesso ou falha.
- RF6: Notificações curtas de resultado de ação.
- RF7: Formatação consistente de valores em reais, datas, CNPJ, telefone e status (com cor e texto, nunca só cor).
- RF8: Mensagens de erro em português vindas da API são exibidas ao usuário sem expor detalhes técnicos.
- RF9: Acessibilidade: navegação por teclado, foco visível, contraste adequado e rótulos para leitores de tela.
- RF10: Layout responsivo: menu recolhível em telas estreitas; tabelas continuam legíveis.

## Fora de escopo
Telas de negócio (cada uma tem seu PRD); tema claro; internacionalização além do português do Brasil; gestão de outros admins.

## Critérios de aceite
- [ ] O menu lista exatamente as áreas do RF1 e marca a atual; os itens provisórios foram removidos.
- [ ] Qualquer tela de dados mostra estado de carregando, vazio e erro de forma idêntica.
- [ ] Uma ação sensível de exemplo exige confirmação e não permite envio duplicado.
- [ ] Valores monetários aparecem como R$ 1.234,56 e datas no padrão brasileiro em todo o painel.
- [ ] Todo o menu e os controles padrão são operáveis só pelo teclado.
- [ ] Em tela de 360 px de largura não há rolagem horizontal da página.

## Métricas de sucesso
Novas telas passam a ser montadas reaproveitando os padrões, sem criar variações próprias de lista, confirmação ou mensagem de erro.
