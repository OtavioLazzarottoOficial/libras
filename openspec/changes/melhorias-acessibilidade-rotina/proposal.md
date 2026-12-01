# Proposal

## Why

O aplicativo de rotina visual já permite organizar tarefas em etapas, mas ainda não oferece acesso em Libras, não permite desfazer uma tarefa criada por engano, não acompanha o avanço etapa por etapa e oferece poucas opções de conforto visual. Como o trabalho é da disciplina de Libras e o público passa a incluir pessoas autistas, pessoas surdas e outras pessoas que se beneficiam de apoio visual, essas lacunas impedem que a proposta de autonomia seja demonstrada de forma completa.

## What Changes

- Disponibilizar a tradução do conteúdo do aplicativo para Libras por meio do widget oficial VLibras, em todas as páginas.
- Permitir excluir uma tarefa, com confirmação. Para tarefas diárias, a pessoa escolhe excluir somente o dia escolhido ou o dia escolhido e os próximos.
- Permitir marcar cada etapa de uma tarefa como feita, de forma independente em cada dia, com indicação visual de progresso ("2 de 4 etapas"). Quando todas as etapas forem marcadas, a tarefa é concluída automaticamente.
- Adicionar uma opção de alto contraste na personalização, salva na conta e combinável com o tamanho do texto.

## Capabilities

### New Capabilities
- `libras-translation`: disponibilidade de tradução do conteúdo da interface para Libras.
- `task-deletion`: exclusão de tarefas avulsas e de ocorrências de tarefas diárias.
- `step-completion`: conclusão individual de etapas por dia e progresso visual da tarefa.
- `interface-contrast`: modo de alto contraste como preferência de personalização da conta.

### Modified Capabilities
<!-- Nenhuma: o projeto ainda não possui specs registradas em openspec/specs. -->

## Impact

- Banco de dados (Prisma): novos campos em `RoutineOccurrence` (marcação de exclusão e etapas concluídas) e em `Preference` (contraste); migração não destrutiva.
- API `/routine`: nova rota de exclusão de tarefa, nova rota de marcação de etapa e novo campo `contrast` nas preferências.
- Frontend: página `/rotina` (etapas marcáveis, barra de progresso, confirmação de exclusão, opção de contraste), estilos de alto contraste e `index.html` (script do VLibras).
- Dependência externa: o VLibras é carregado de `vlibras.gov.br`; sem internet, o widget não aparece, mas o aplicativo continua funcionando.
- Documentação: `docs/project-definition.md` passa a registrar a decisão sobre conclusão de etapas, que estava em aberto.
