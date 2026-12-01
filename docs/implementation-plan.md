# Plano de implementação

## Próxima entrega

Uma primeira versão web para computador que permita acessar uma conta em diferentes computadores, visualizar a rotina e as etapas das tarefas, receber lembretes e personalizar a interface. Os detalhes pendentes em project-definition.md precisam ser resolvidos antes da implementação dependente.

## Tarefas em ordem

- T-001 — Detalhar criação e edição de atividades, lembretes, personalização e acesso. Referências: RF-001 a RF-004; CA-001 a CA-003. Dependências: nenhuma. Conclusão: decisões e critérios observáveis registrados. Status: em andamento.
- T-002 — Definir tecnologia, hospedagem e proteção da conta e dos dados. Referências: RNF-002 e RNF-003. Dependência: T-001. Conclusão: escolhas e operação documentadas. Status: em andamento.
- T-003 — Implementar acesso à conta e armazenamento da rotina. Referências: RF-001, RN-001, CA-001. Dependências: T-001 e T-002. Conclusão: acesso e recuperação da rotina verificados em computadores diferentes. Status: em andamento (implementado e testado localmente; acesso em computadores distintos ainda não verificado).
- T-004 — Implementar rotina visual e etapas conforme decisões de T-001. Referências: RF-002, RN-002, CA-002, RNF-001. Dependências: T-001 a T-003. Conclusão: tarefas e etapas podem ser organizadas e visualizadas conforme critérios definidos. Status: em andamento.
- T-005 — Implementar lembretes e tratamento da permissão de notificação. Referências: RF-003, CA-003. Dependências: T-001, T-003 e T-004. Conclusão: avisos e notificações verificadas nas condições acordadas. Status: em andamento.
- T-006 — Implementar opções de personalização e validar a experiência. Referências: RF-004, RNF-001. Dependências: T-001 e T-004. Conclusão: opções acordadas funcionam e experiência é revisada. Status: em andamento.

## Histórico de acompanhamento

Planejamento inicial; nenhuma tarefa de implementação foi concluída. A conclusão de tarefas foi confirmada posteriormente; a conclusão individual de etapas permanece em aberto.

Decisões confirmadas: tarefas com data, horário opcional e etapas, edição e conclusão; cores, tamanho do texto e ícones; acesso por e-mail e senha. Permanecem abertas as regras de lembretes e recuperação de senha. A base técnica está em preparação e não representa a conclusão das tarefas de produto.

Base técnica gerada: workspaces, backend, frontend, pacote compartilhado e conexão de diagnóstico. Compilação, tipos, lint, testes e validação do Prisma executados; tarefas de produto permanecem abertas.


Progresso: implementação inicial de conta por e-mail e senha no backend, migração aplicada ao banco local e tela inicial de cadastro e entrada. Testes unitários e HTTP com repositório em memória passaram; a rotina e o armazenamento das atividades ainda não foram implementados, portanto T-003 segue em andamento. Repetição diária, edição de uma ocorrência ou das próximas e lembretes atrasados foram confirmados e aguardam implementação.


## Execução desta entrega

- T-001: decisões principais registradas; fuso local e janela de sete dias adotados como escolhas de implementação.
- T-002: stack local definida (NestJS, PostgreSQL, React); hospedagem e operação de produção ainda pendentes.
- T-003 e T-004: conta, armazenamento de tarefas e interface implementados; integração local com PostgreSQL verificada. A data e a frequência da tarefa ainda não podem ser alteradas depois da criação.
- T-005: avisos enquanto o aplicativo está aberto e integração com a permissão de notificações implementados; o recebimento da notificação do sistema operacional ainda requer validação manual com permissão concedida.
- T-006: cores, tamanho de texto e ícones implementados; validação de acessibilidade com pessoas autistas ainda pendente.


Atualização: o cadastro passou a exigir nome, e a navegação distingue visitantes de pessoas conectadas. Migração não destrutiva aplicada; contas anteriores sem nome permanecem acessíveis. Cadastro, autenticação, separação da navegação e redirecionamento para a rotina foram verificados; a inclusão posterior de nome em contas antigas permanece pendente.

## Melhorias de acessibilidade (OpenSpec: melhorias-acessibilidade-rotina)

- Tradução para Libras com o widget VLibras em todas as páginas; o aplicativo funciona sem o serviço.
- Exclusão de tarefas com confirmação (tarefa avulsa, somente o dia escolhido ou o dia escolhido e os próximos), com remoção dos lembretes correspondentes.
- Conclusão individual de etapas por dia, com barra de progresso, conclusão automática ao terminar as etapas e reinício do progresso quando as etapas são editadas.
- Opção de alto contraste salva na conta, combinável com o tamanho do texto.
- Verificação: build, tipos, lint, testes unitários e testes de integração com PostgreSQL (16) passaram; fluxo verificado no navegador (marcação de etapas por mouse e teclado, exclusão, lembrete removido, alto contraste mantido após recarregar, avatar do VLibras aberto). Validação com pessoas autistas e surdas não faz parte deste trabalho acadêmico.

