# PRD: Prospecção por carteira (redesenho da tela)

> Evolui o PRD `admin-prospeccao`. Referência visual e de comportamento: protótipo `prospeccao-murel.html`. Contrato: swagger `/api/v1/admin/prospeccao`.

## Problema
A tela atual de Prospecção é um cadastro/funil genérico (lista ou quadro por etapa). Quem prospecta no dia a dia precisa saber, a cada manhã, **quem contatar hoje**, registrar o resultado de cada contato com poucos toques e não pegar o mesmo prospect que um colega. Hoje não há carteira por pessoa, prazo de próxima ação, controle de tentativas nem fila de novos prospects.

## Objetivo
Cada pessoa do comercial trabalha a própria carteira: pega prospects disponíveis, contata por WhatsApp ou ligação, registra o resultado e a próxima ação é agendada automaticamente. A tela mostra o que está atrasado, o que é para hoje e o que precisa de atenção.

## Usuário-alvo
Comercial e administradores da Murel, em desktop e no celular (uso em campo).

## Requisitos funcionais
- RF1: Placar com a quantidade de prospects em cada status: Novos, Em Contato, Em Teste, Perdidos, Não Existe e Convertidos. Segue a carteira escolhida; sem carteira, é o total geral.
- RF2: Abas por status (Novos, Em Contato, Em Teste, Perdidos, Não Existe). Convertidos aparece só no placar, pois o cadastro segue em Empresas.
- RF3: Filtros que se somam: busca (nome, contato, telefone), estado, cidade (habilitada só após escolher o estado) e carteira (todas, minha, de outra pessoa). Estado e cidade listam só o que tem cadastro na aba atual, com a quantidade, do maior para o menor.
- RF4: Listas agrupadas por aba: Novos (na minha carteira, em outras carteiras, disponíveis); Em Contato (atrasados, para hoje, próximos); Em Teste (precisam de atenção, em dia); demais abas sem grupos. Cada grupo mostra o total.
- RF5: Cada item mostra nome, contato, telefone, endereço (link para o Google Maps), cidade, carteira (quando todas), status, próxima ação com data/hora e "atrasado há N dias", e último contato ou situação do teste (uso e dias restantes).
- RF6: Ações por item: "Adicionar na minha carteira" (Novo sem responsável); WhatsApp, Ligar e Registrar resultado (prospect ativo com responsável); Ver ficha nos demais.
- RF7: "Pegar próximos 10": entra na carteira os 10 disponíveis mais antigos, respeitando busca, estado e cidade. Visível só na aba Novos sem carteira filtrada. Dois usuários nunca recebem o mesmo prospect.
- RF8: WhatsApp: escolher um modelo de mensagem (primeiro contato, retorno, confirmar visita, acompanhar teste), editar o texto e abrir a conversa; ao voltar, pedir o resultado já como "Aguardando retorno". Ligar abre a ligação e pede o resultado.
- RF9: Registrar resultado com as opções válidas para o status atual (aguardando retorno, não respondeu, falar depois, tem interesse, visita marcada, começou o teste, acompanhamento feito, virou cliente, sem interesse, número errado, local não existe, reabrir). Cada opção pede o que for necessário (canal, data, horário da visita, motivo) com prazo padrão sugerido, e aceita anotação opcional. Atualiza status, próxima ação e histórico de uma vez.
- RF10: Regras de tentativa: na 3ª tentativa sem resposta o prospect sai da fila e volta após o prazo de pausa; essa informação é avisada antes de salvar.
- RF11: Ficha lateral: dados do prospect, ação atual, atalhos de contato, "Para entender o negócio" (vagas, sistema atual, quem decide, maior problema; editáveis e salvos), respostas a objeções comuns e histórico de contatos.
- RF12: Novo prospect: empresa, WhatsApp com DDD, endereço opcional, cidade/UF. Nasce na carteira de quem cadastrou com primeiro contato hoje. Telefone ou CNPJ repetido é barrado, informando onde já está cadastrado.
- RF13: Busca sem resultado na aba atual indica em qual outro status há resultado e oferece limpar filtros.
- RF14: Estados vazio, carregando e de erro com mensagem clara e opção de tentar de novo.

## Fora de escopo
Importação em massa; envio automático de mensagens pelo painel (só abre o WhatsApp); lembretes/notificações push; edição das regras de prazo e tentativas (vêm do servidor); relatórios de conversão.

## Critérios de aceite
- [ ] Placar e abas refletem as quantidades do servidor e mudam ao escolher uma carteira.
- [ ] Estado/cidade mostram apenas localidades da aba atual com contagem; cidade fica desabilitada sem estado.
- [ ] Em Contato exibe grupos Atrasados, Para hoje e Próximos com a contagem correta.
- [ ] "Pegar próximos 10" adiciona até 10 à minha carteira, respeita os filtros e avisa quando não há disponíveis.
- [ ] Registrar resultado exige os campos de cada opção (canal, horário da visita, motivo) e barra data no passado.
- [ ] Após salvar, o prospect aparece no novo status/grupo e o aviso informa a próxima ação.
- [ ] Telefone repetido no cadastro mostra o prospect onde já existe.
- [ ] Ficha salva as quatro respostas de qualificação e lista o histórico do mais recente ao mais antigo.
- [ ] Tela utilizável de 360px a desktop, sem rolagem horizontal; alvos de toque ≥ 44px; navegação por teclado e foco visível.
- [ ] Visual igual ao protótipo, usando os tokens do tema.

## Métricas de sucesso
Proporção de prospects ativos com próxima ação definida; queda de itens atrasados; tempo para registrar um resultado; prospects contatados por dia por pessoa.
