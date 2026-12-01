# Tasks

## 1. Modelo de dados

- [x] 1.1 Adicionar `deleted Boolean @default(false)` e `completedSteps Json @default("[]")` em `RoutineOccurrence`, e `contrast String @default("normal")` em `Preference`, no `apps/backend/prisma/schema.prisma`; verificar com `npm run prisma:validate -w @repo/backend`
- [x] 1.2 Gerar e aplicar a migração `accessibility_improvements` com o banco local ligado (`npm run db:up`, depois `npm run prisma:migrate -w @repo/backend -- --name accessibility_improvements`); verificar que o SQL só adiciona colunas com valor padrão e que `prisma:generate` conclui

## 2. Tradução para Libras (VLibras)

- [x] 2.1 Incluir no `apps/frontend/index.html`, fora do `#root`, o bloco `vw` do VLibras e o script oficial, com inicialização protegida por `if (window.VLibras)`; verificar no navegador que o botão aparece em `/`, `/conta` e `/rotina`, e que o app funciona com o script bloqueado
- [x] 2.2 Registrar no `README.md` e em `docs/project-definition.md` o uso do VLibras e a limitação com o formulário aberto; verificar que o texto descreve a dependência de internet

## 3. Exclusão de tarefas

- [x] 3.1 Adicionar `remove(accountId, id, date, scope)` ao `RoutineRepository` e ao `RoutineService`, implementar no `PrismaRoutineRepository` (avulsa, diária "one" e "future", incluindo o primeiro dia), devolver `deleted` na listagem e recusar concluir/editar ocorrência excluída; verificar com `npm run typecheck`
- [x] 3.2 Expor `DELETE /routine/tasks/:id?date=&scope=` no `RoutineController` com validação Zod e `404` para tarefa inexistente, de outra conta ou data fora do intervalo; incluir exemplo no `apps/backend/requests.http`; verificar com os testes de 3.3
- [x] 3.3 Estender `apps/backend/test/routine.integration.e2e-spec.ts` com os cenários de `specs/task-deletion` (avulsa, só este dia, este dia e os próximos, primeiro dia, outra conta); verificar com `npm run test:e2e -w @repo/backend`
- [x] 3.4 Na `/rotina`, adicionar o botão "Excluir" em cada tarefa, com `<dialog>` de confirmação (escolha de escopo para tarefas diárias), mensagem de sucesso, e filtrar ocorrências `deleted` em `forDay` e no `ReminderMonitor`; verificar no navegador os cenários de cancelar, confirmar e lembrete removido

## 4. Conclusão de etapas

- [x] 4.1 Adicionar `toggleStep(accountId, id, date, step, completed)` ao repositório e ao serviço, com a regra de conclusão automática e reabertura, e reiniciar `completedSteps` em `edit` quando as etapas mudarem; devolver `completedSteps` na listagem; verificar com `npm run typecheck`
- [x] 4.2 Expor `PATCH /routine/tasks/:id/steps` com corpo `{ date, step, completed }` validado por Zod (`400` para índice inválido, `404` para tarefa não encontrada ou excluída); incluir exemplo no `requests.http`; verificar com os testes de 4.3
- [x] 4.3 Estender o teste de integração com os cenários de `specs/step-completion` (marcação por dia, conclusão automática, reabertura, conclusão manual sem mexer nas etapas, reinício ao editar); verificar com `npm run test:e2e -w @repo/backend`
- [x] 4.4 Na `/rotina`, trocar a lista de etapas por checkboxes com `<label>` e mostrar "X de Y etapas" com `<progress>`; verificar no navegador a marcação pelo mouse e pelo teclado (Tab + Espaço) e a conclusão automática
- [x] 4.5 Atualizar `docs/project-definition.md` (RF-005: conclusão individual de etapas decidida, com conclusão automática); verificar que a pendência "conclusão de etapas" não aparece mais como em aberto

## 5. Alto contraste

- [x] 5.1 Incluir `contrast: 'normal' | 'high'` no tipo `Preferences`, no repositório (padrão `normal`) e no schema Zod de preferências; estender o teste de integração para salvar e ler `contrast`; verificar com `npm run test:e2e -w @repo/backend`
- [x] 5.2 Na `/rotina`, adicionar o seletor "Contraste" (Normal/Alto) e aplicar a classe `contrast-high` no `<main>`; criar no `index.css` o bloco de alto contraste (fundo preto, texto branco, destaque amarelo, foco, botões, campos, `<progress>` e `<dialog>`); verificar no navegador com texto "Muito grande" e navegação pelo teclado
- [x] 5.3 Registrar a nova opção de personalização em `docs/project-definition.md`; verificar que a lista de personalizações cita cores, tamanho do texto, ícones e contraste

## 6. Verificação integrada

- [x] 6.1 Rodar `npm run build`, `npm run typecheck`, `npm run lint`, `npm test` e `npm run test:e2e` na raiz; verificar que todos passam
- [x] 6.2 Percorrer no navegador o fluxo completo (entrar, criar tarefa diária com etapas, marcar etapas, excluir um dia, ativar alto contraste, abrir o VLibras); verificar que todos os cenários das specs são observados e atualizar `docs/implementation-plan.md` com o progresso

## Workflow follow-up

- Arquivar a mudança com o OpenSpec depois da revisão do trabalho.
