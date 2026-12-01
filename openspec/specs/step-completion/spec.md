# step-completion Specification

## Purpose

Apoiar a realização de tarefas passo a passo, permitindo que a pessoa marque cada etapa como feita e acompanhe visualmente quanto falta para concluir a tarefa.

## Requirements

### Requirement: Marcar etapas individualmente
O aplicativo MUST permitir marcar e desmarcar cada etapa de uma tarefa como feita, e MUST manter essa marcação salva na conta.

#### Scenario: Marcar uma etapa
- **WHEN** a pessoa marca a segunda etapa de uma tarefa com três etapas
- **THEN** a segunda etapa aparece como feita
- **AND** as demais etapas continuam pendentes

#### Scenario: Marcação mantida ao entrar novamente
- **WHEN** a pessoa marca uma etapa, sai da conta e entra novamente, inclusive em outro computador
- **THEN** a etapa continua marcada como feita

### Requirement: Progresso de etapas separado por dia
Para tarefas diárias, o sistema MUST guardar as etapas feitas separadamente em cada dia.

#### Scenario: Etapas de outro dia não são afetadas
- **WHEN** a pessoa marca etapas de uma tarefa diária no dia de hoje
- **THEN** as etapas da mesma tarefa no dia seguinte continuam todas pendentes

### Requirement: Indicação visual de progresso
O aplicativo MUST mostrar, em cada tarefa com etapas, a quantidade de etapas feitas em relação ao total, de forma textual e visual.

#### Scenario: Progresso exibido
- **WHEN** uma tarefa tem quatro etapas e duas estão feitas
- **THEN** a tarefa mostra "2 de 4 etapas" e uma barra de progresso preenchida pela metade

#### Scenario: Tarefa sem etapas
- **WHEN** uma tarefa não possui etapas
- **THEN** nenhuma indicação de progresso de etapas é exibida

### Requirement: Conclusão automática ao terminar as etapas
O sistema MUST marcar a tarefa como concluída quando todas as suas etapas forem marcadas, e MUST voltá-la para pendente se uma etapa for desmarcada depois disso.

#### Scenario: Última etapa marcada
- **WHEN** a pessoa marca a última etapa pendente de uma tarefa
- **THEN** a tarefa passa a aparecer como concluída
- **AND** o lembrete dessa tarefa deixa de ser exibido

#### Scenario: Etapa desmarcada em tarefa concluída
- **WHEN** a pessoa desmarca uma etapa de uma tarefa concluída
- **THEN** a tarefa volta a aparecer como pendente

### Requirement: Conclusão manual da tarefa
O aplicativo MUST continuar permitindo concluir ou reabrir a tarefa inteira diretamente, sem alterar a marcação das etapas.

#### Scenario: Concluir tarefa com etapas pendentes
- **WHEN** a pessoa conclui diretamente uma tarefa que tem etapas pendentes
- **THEN** a tarefa aparece como concluída
- **AND** as etapas mantêm a marcação que tinham

### Requirement: Etapas alteradas reiniciam o progresso
Quando as etapas de uma ocorrência forem editadas, o sistema MUST reiniciar a marcação de etapas das ocorrências afetadas pela edição.

#### Scenario: Edição das etapas de um dia
- **WHEN** a pessoa edita as etapas de uma tarefa diária escolhendo "Somente este dia"
- **THEN** todas as etapas daquele dia aparecem como pendentes
- **AND** a marcação de etapas de outros dias não muda

### Requirement: Acessibilidade das etapas
Cada etapa marcável MUST poder ser operada pelo teclado e MUST informar seu estado (feita ou pendente) a tecnologias assistivas.

#### Scenario: Marcar etapa pelo teclado
- **WHEN** a pessoa navega até uma etapa com a tecla Tab e pressiona Espaço
- **THEN** a etapa muda de estado e o novo estado é anunciado por leitores de tela
