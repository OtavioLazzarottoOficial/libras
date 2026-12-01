# task-deletion Specification

## Purpose

Permitir que a pessoa usuária remova da sua rotina tarefas criadas por engano ou que deixaram de fazer sentido, sem afetar outras tarefas ou outras contas.

## Requirements

### Requirement: Confirmação antes de excluir
O aplicativo MUST pedir confirmação antes de excluir uma tarefa e MUST permitir cancelar a exclusão sem alterar a rotina.

#### Scenario: Exclusão cancelada
- **WHEN** a pessoa escolhe excluir uma tarefa e depois cancela a confirmação
- **THEN** a tarefa continua na rotina sem alterações

#### Scenario: Exclusão confirmada
- **WHEN** a pessoa confirma a exclusão de uma tarefa
- **THEN** a tarefa deixa de aparecer na rotina daquele dia
- **AND** uma mensagem informa que a tarefa foi excluída

### Requirement: Exclusão de tarefa avulsa
Ao excluir uma tarefa que não se repete, o sistema MUST removê-la por completo, incluindo sua conclusão e o progresso das etapas.

#### Scenario: Tarefa avulsa excluída
- **WHEN** a pessoa confirma a exclusão de uma tarefa que não se repete
- **THEN** a tarefa não aparece mais em nenhuma data
- **AND** nenhum lembrete é exibido para ela

### Requirement: Exclusão de ocorrência de tarefa diária
Para uma tarefa diária, o sistema MUST permitir excluir somente o dia escolhido ou o dia escolhido e os próximos, mantendo os dias anteriores.

#### Scenario: Excluir somente o dia escolhido
- **WHEN** a pessoa exclui uma tarefa diária escolhendo "Somente este dia"
- **THEN** a tarefa não aparece no dia escolhido
- **AND** continua aparecendo nos dias anteriores e nos dias seguintes

#### Scenario: Excluir o dia escolhido e os próximos
- **WHEN** a pessoa exclui uma tarefa diária escolhendo "Este dia e os próximos"
- **THEN** a tarefa não aparece no dia escolhido nem em nenhum dia posterior
- **AND** continua aparecendo nos dias anteriores, com suas conclusões preservadas

#### Scenario: Excluir a partir do primeiro dia
- **WHEN** a pessoa exclui uma tarefa diária escolhendo "Este dia e os próximos" no primeiro dia da tarefa
- **THEN** a tarefa não aparece em nenhuma data

### Requirement: Lembretes de tarefas excluídas
O sistema MUST deixar de exibir lembretes de ocorrências excluídas.

#### Scenario: Lembrete atrasado de tarefa excluída
- **WHEN** existe um lembrete pendente para uma ocorrência e a pessoa exclui essa ocorrência
- **THEN** o lembrete deixa de aparecer na lista de lembretes

### Requirement: Exclusão restrita à própria conta
O sistema MUST permitir excluir apenas tarefas da conta conectada.

#### Scenario: Tentativa de excluir tarefa de outra conta
- **WHEN** uma requisição tenta excluir uma tarefa que pertence a outra conta
- **THEN** o sistema responde que a tarefa não foi encontrada
- **AND** a tarefa da outra conta permanece inalterada
