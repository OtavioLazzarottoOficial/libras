# Definição do projeto

## Contexto e objetivo

Aplicativo web para ajudar pessoas autistas de diferentes idades a organizar atividades diárias, promovendo organização, autonomia e realização das atividades. A própria pessoa utilizará o aplicativo no computador.

## Escopo inicial

Confirmado: conta pessoal acessível em diferentes computadores; rotina visual; tarefas divididas em etapas; lembretes com avisos no aplicativo e notificações do navegador; personalização da interface. As notificações do navegador dependem da permissão e das condições de funcionamento do navegador.

Confirmado posteriormente: conclusão de tarefas, cores, tamanho de texto e ícones nas tarefas. Depois, também foram decididos a conclusão individual de etapas, a exclusão de tarefas e o modo de alto contraste. Nenhuma faixa etária é pré-definida.

## Atores e glossário

- Pessoa usuária: pessoa autista que acessa e organiza sua própria rotina.
- Rotina: apresentação das atividades diárias.
- Tarefa: atividade que pode ser dividida em etapas.
- Etapa: parte de uma tarefa.
- Lembrete: aviso associado a uma atividade; detalhes de programação ainda não definidos.

## Requisitos funcionais

- RF-001 — Criar e acessar uma conta pessoal, permitindo acesso em computadores diferentes. Confirmado. CA-001.
- RF-002 — Apresentar uma rotina visual com tarefas e suas etapas. Confirmado. CA-002.
- RF-003 — Apresentar lembretes na tela enquanto o aplicativo estiver aberto e oferecer notificações do navegador. Confirmado; programação e comportamento detalhado pendentes. CA-003.
- RF-004 — Permitir personalização da interface: cores, tamanho do texto, ícones nas tarefas e contraste (normal ou alto). Confirmado.
- RF-005 — Marcar tarefas como concluídas e marcar cada etapa como feita, separadamente por dia, com indicação de progresso. Ao marcar todas as etapas, a tarefa é concluída automaticamente; ao desmarcar uma etapa, volta a pendente. A tarefa inteira também pode ser concluída diretamente, sem alterar as etapas. Confirmado.
- RF-006 — Excluir tarefas com confirmação; em tarefas diárias, excluir somente o dia escolhido ou o dia escolhido e os próximos. Não há como desfazer. Confirmado.

## Regras de negócio

- RN-001 — A rotina pertence à conta da pessoa usuária e deve estar disponível quando ela acessar sua conta em outro computador. RF-001, RF-002.
- RN-002 — A pessoa usuária pode organizar uma tarefa em etapas. RF-002.
- As regras de repetição, reagendamento e conclusão de tarefas e lembretes ainda precisam ser definidas.

## Requisitos não funcionais

- RNF-001 — A interface deve ser utilizável em computadores e permitir personalização; critérios específicos de acessibilidade e apresentação serão definidos com a pessoa usuária e, idealmente, validados com pessoas autistas.
- RNF-002 — O acesso entre computadores exige armazenamento associado à conta; a tecnologia e a operação ainda não foram definidas.
- RNF-003 — A conta e os dados da rotina exigem proteção adequada; métodos de autenticação, recuperação e operação estão pendentes.

## Critérios de aceitação

- CA-001 (RF-001, RN-001) — Após criar uma conta e registrar sua rotina, a pessoa pode acessar a mesma rotina ao entrar em outro computador.
- CA-002 (RF-002, RN-002) — A pessoa consegue visualizar uma tarefa e identificar suas etapas na rotina.
- CA-003 (RF-003) — Com o aplicativo aberto e um lembrete programado, a pessoa visualiza o aviso; se conceder permissão e o navegador suportar a entrega, pode receber uma notificação do navegador. A programação e o comportamento em outras condições ainda precisam ser definidos.

## Decisões e questões em aberto

Confirmado pela pessoa solicitante: público de diferentes idades, uso em computador, conta para acesso entre computadores, rotina visual, etapas, avisos na tela, notificações do navegador e personalização.

Pendentes para detalhar a primeira entrega: repetição e reagendamento; histórico; detalhes de cadastro e recuperação de conta; comportamento quando notificações forem recusadas ou o aplicativo estiver fechado; plataforma de hospedagem e operação. Não há hipóteses delegadas como decisões.

## Decisões adicionais confirmadas

- A pessoa poderá criar tarefas com data, horário opcional e etapas, editá-las e marcá-las como concluídas.
- A personalização inclui cores, tamanho do texto, ícones nas tarefas e contraste (normal ou alto). O alto contraste usa fundo preto, texto branco e destaques amarelos, vale para a página da rotina e prevalece sobre a cor escolhida.
- O acesso será por e-mail e senha. A recuperação de senha e o serviço de envio de e-mails permanecem em aberto.


## Decisões sobre repetição e lembretes

- Uma tarefa pode repetir diariamente. Ao editar uma tarefa repetida, a pessoa poderá escolher entre alterar apenas uma ocorrência ou a escolhida e as próximas.
- O progresso de ocorrências é separado por dia. O lembrete de tarefa com horário é previsto para 15 minutos antes.
- Ao abrir o aplicativo, lembretes atrasados de tarefas não concluídas devem ser apresentados. Detalhes de fuso horário e limite de busca histórica permanecem pendentes.

## Implementação inicial da rotina

Por decisão de implementação, datas e horários são interpretados no fuso local do computador; ao mudar de fuso, o mesmo horário de parede é usado. A tela lista lembretes pendentes do dia atual e dos seis dias anteriores e considera tarefas do dia seguinte quando estiverem a até 15 minutos do horário. Notificações dependem da permissão do navegador e do aplicativo aberto. Essas escolhas podem ser revistas.

A primeira versão permite editar conteúdo e horário de uma ocorrência ou das ocorrências seguintes de uma tarefa diária; a data inicial e a frequência não são editáveis após a criação. A recuperação de senha, envio de e-mail e hospedagem de produção continuam em aberto. Validação de acessibilidade com pessoas autistas ainda não foi realizada.

## Cadastro e navegação por estado da conta

- RF-001: novos cadastros solicitam nome, e-mail e senha. O nome é obrigatório, tem até 120 caracteres e é salvo sem espaços no início ou no fim. Contas anteriores podem permanecer sem nome e continuam acessíveis; não há ainda tela para completar esses nomes.
- Visitantes visualizam a página de apresentação e as opções de entrar ou criar conta, sem o menu de navegação da área conectada. Pessoas conectadas veem o menu da aplicação; ao acessar a raiz, são encaminhadas para a rotina, sem exibir a apresentação.
- CA-004 (RF-001): ao cadastrar nome, e-mail e senha válidos, a conta é criada com o nome informado; nome ausente ou composto apenas por espaços é rejeitado, sem criar conta.
- CA-005: ao entrar e acessar a página inicial, a pessoa é encaminhada para sua rotina; ao sair, volta à tela de acesso e vê as opções para visitantes.

## Melhorias de acessibilidade (disciplina de Libras)

- Público ampliado: além de pessoas autistas, o aplicativo considera pessoas surdas e outras pessoas que se beneficiam de apoio visual. Lembretes e avisos são visuais e não dependem de som.
- Tradução para Libras: o widget oficial VLibras é carregado em todas as páginas, inclusive para visitantes. Depende de internet e do serviço `vlibras.gov.br`; sem ele, o aplicativo continua funcionando sem o botão. Limitação conhecida: com o formulário de tarefa aberto, o widget fica encoberto.
- A validação com pessoas autistas e surdas não será realizada neste trabalho acadêmico; a avaliação se apoia em diretrizes (WCAG 2.1, orientações do W3C para acessibilidade cognitiva e o método TEACCH).
