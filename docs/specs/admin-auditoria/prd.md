# PRD: Auditoria das ações administrativas

## Problema
Os admins executam ações de impacto (bloquear, estornar, estender trial, alterar plano). Sem uma trilha consultável, não se sabe quem fez o quê, quando, de onde e por quê, o que dificulta resolver disputas com clientes e investigar erros.

## Objetivo
O admin consulta o registro cronológico das ações administrativas, filtrando por empresa, e entende rapidamente autor, ação, alvo, detalhe, motivo, origem (IP) e momento.

## Usuário-alvo
Gestores e administradores da Murel que precisam revisar ou justificar decisões.

## Requisitos funcionais
- RF1: Lista paginada, mais recente primeiro, com data e hora, admin, ação, entidade afetada, empresa (razão social, quando houver), detalhe, motivo e IP.
- RF2: Filtro por empresa; a partir da ficha da empresa há atalho para a auditoria já filtrada.
- RF3: Ações apresentadas com nomes legíveis; códigos desconhecidos aparecem como vêm, sem quebrar a tela.
- RF4: Detalhes longos podem ser expandidos sem sair da lista.
- RF5: O registro é somente leitura.
- RF6: Datas exibidas no fuso do usuário, com data e hora completas.

## Fora de escopo
Edição ou exclusão de registros; exportação; alertas em tempo real; filtros por período ou por admin (a API só oferece filtro por empresa; entram quando o back suportar).

## Critérios de aceite
- [ ] A lista mostra os registros do mais recente ao mais antigo e pagina corretamente.
- [ ] Filtrar por empresa mostra apenas registros dela.
- [ ] Uma ação executada em `admin-assinaturas` ou `admin-cobrancas` aparece aqui com motivo.
- [ ] Registro sem empresa associada é exibido sem campos quebrados.
- [ ] Não existe nenhum controle de edição ou exclusão.

## Métricas de sucesso
Perguntas do tipo "quem alterou isso?" são respondidas pelo painel em segundos.
