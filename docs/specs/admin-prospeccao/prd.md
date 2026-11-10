# PRD: Prospecção (funil de empresas prospectadas)

## Problema
Empresas que a Murel está tentando conquistar ficam em conversas, planilhas e na memória de cada pessoa. Não se sabe quem está em que etapa, o que já foi conversado, por que se perdeu um negócio nem quais viraram clientes.

## Objetivo
A equipe cadastra empresas prospectadas, acompanha cada uma por etapas, registra interações e, ao fechar, vincula a prospecção à empresa cliente criada, ou registra o motivo da perda.

## Usuário-alvo
Comercial e administradores da Murel.

## Requisitos funcionais
- RF1: Cadastrar prospect: nome (obrigatório), CNPJ, contato, e-mail, telefone (DDD + número), cidade, UF e observação.
- RF2: Lista paginada com busca por texto e filtro por etapa (Novo, Em contato, Proposta, Convertido, Perdido); mostra contato, cidade/UF, responsável pelo cadastro e data da última interação.
- RF3: Visão alternativa em quadro por etapa, com a mesma informação resumida.
- RF4: Ficha do prospect: dados, etapa, histórico de interações em ordem cronológica e, se convertido, a empresa vinculada.
- RF5: Editar os dados do prospect.
- RF6: Alterar etapa: Convertido exige escolher a empresa cliente; Perdido exige anotação com o motivo; as demais aceitam anotação opcional, que vai para o histórico.
- RF7: Registrar interação: anotação e data de quando aconteceu (vazio = agora; não pode ser no futuro).
- RF8: Validação de CNPJ, e-mail, telefone e UF antes do envio.
- RF9: Prospects convertidos ou perdidos continuam consultáveis e identificáveis por cor e texto.

## Fora de escopo
Importação em massa; atribuição a vendedores específicos; lembretes e tarefas; envio de e-mail ou mensagem pelo painel; propostas comerciais.

## Critérios de aceite
- [ ] Prospect com nome válido é criado e aparece na lista como "Novo".
- [ ] Mover para Perdido sem anotação é barrado; mover para Convertido sem empresa é barrado.
- [ ] Interação com data futura é barrada.
- [ ] A ficha mostra interações da mais recente para a mais antiga e a data da última interação na lista é atualizada.
- [ ] Editar um prospect preserva histórico e etapa.
- [ ] CNPJ, e-mail e telefone inválidos exibem erro junto ao campo.

## Métricas de sucesso
Proporção de prospects com ao menos uma interação registrada; conversões vinculadas a empresas; motivos de perda preenchidos.
