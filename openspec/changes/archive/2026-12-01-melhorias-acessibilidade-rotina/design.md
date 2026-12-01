# Design

## Context

- Backend NestJS com `RoutineController` → `RoutineService` → `RoutineRepository` (abstrato) → `PrismaRoutineRepository`. Validação com Zod no controller.
- Tarefas ficam em `RoutineTask` (série com `startDate`, `endDate`, `daily`, `steps` em JSON). Cada dia que tem algo próprio (conclusão ou edição de "somente este dia") vira uma linha em `RoutineOccurrence`, única por `(taskId, date)`.
- A rotina é montada no frontend: `GET /routine/tasks` devolve séries e ocorrências, e as funções `forDay` (em `routes/rotina.tsx`) e `ReminderMonitor` (em `components/reminder-monitor.tsx`) calculam o que aparece em cada dia e quais lembretes estão pendentes. As duas repetem a mesma regra de "a tarefa existe nesta data".
- Preferências em `Preference` (`color`, `textSize`), aplicadas como classes CSS no `<main className="routine ...">`. O `index.css` usa muitas cores fixas, não apenas variáveis.
- Motivação e escopo: ver `proposal.md`. Requisitos: ver `specs/`.

## Goals / Non-Goals

**Goals:**
- Reaproveitar o modelo de série + ocorrência para exclusão e etapas, sem novas tabelas.
- Migração apenas aditiva (novas colunas com valor padrão), sem perder dados existentes.
- Manter a regra de conclusão automática no backend, para que o resultado seja igual em qualquer computador.

**Non-Goals:**
- Desfazer uma exclusão ou ter lixeira.
- Reordenar etapas ou concluir etapas de tarefas excluídas.
- Aplicar o alto contraste fora da página `/rotina` (cabeçalho, página de conta, apresentação).
- Traduzir para Libras com recursos próprios (vídeos gravados ou avatar próprio).
- Notificações com o aplicativo fechado.

## Decisions

### 1. VLibras pelo widget oficial no `index.html`
Incluir no `index.html`, fora do `#root`, o bloco `<div vw class="enabled">` e o script `https://vlibras.gov.br/app/vlibras-plugin.js`, inicializando com `new window.VLibras.Widget('https://vlibras.gov.br/app')` só se `window.VLibras` existir.
- *Por quê:* é a ferramenta oficial e gratuita do governo, mantida pela comunidade surda, e fica disponível em todas as rotas sem acoplar ao React (o roteador troca o conteúdo do `#root`, e o widget fica fora dele).
- *Alternativa descartada:* componente React que injeta o script. Dá mais trabalho e não traz ganho, já que o widget é global.
- *Alternativa descartada:* vídeos próprios em Libras. Fora do alcance do trabalho e não cobre conteúdo criado pela pessoa usuária.

### 2. Exclusão: `DELETE /routine/tasks/:id?date=AAAA-MM-DD&scope=one|future`
Parâmetros na query, porque corpo em `DELETE` é mal suportado por alguns clientes e proxies. Regras no repositório, dentro de uma transação:
- Tarefa avulsa: apaga o `RoutineTask`. As ocorrências saem junto pela exclusão em cascata. O `scope` é ignorado.
- Diária com `scope=one`: faz `upsert` da ocorrência com a nova coluna `deleted = true`.
- Diária com `scope=future`: se `date === startDate`, apaga a série inteira. Caso contrário, define `endDate = dia anterior` e apaga as ocorrências com `date >= date`, como já faz a edição "este dia e os próximos".
- Data fora do intervalo da série ou tarefa de outra conta: `404`, igual à edição.
- *Alternativa descartada:* apagar a linha da ocorrência para "somente este dia". Não funciona, porque sem a linha o dia volta a ser gerado pela série. Por isso é preciso uma marcação explícita.

A listagem passa a devolver `deleted` em cada ocorrência. `forDay` e `ReminderMonitor` ignoram ocorrências excluídas. Concluir, marcar etapa ou editar uma ocorrência excluída devolve `404`.

### 3. Etapas: coluna `completedSteps Json @default("[]")` em `RoutineOccurrence`
Guarda os índices das etapas feitas naquele dia. Nova rota `PATCH /routine/tasks/:id/steps` com o corpo `{ date, step, completed }`:
- O repositório calcula as etapas efetivas do dia (as da ocorrência, se tiver edição própria, ou as da série) e rejeita índice inválido com `400`/`404`.
- Atualiza o conjunto de índices. Se todas as etapas ficarem feitas, grava `completed = true`. Se uma etapa for desmarcada e a ocorrência estiver concluída, grava `completed = false`.
- A rota de conclusão da tarefa inteira (`/completion`) continua igual e não mexe em `completedSteps`.
- Na edição, se as etapas novas forem diferentes das efetivas, `completedSteps` volta a `[]` nas ocorrências afetadas (só a do dia no escopo "one"; as de `date >= date` no escopo "future").
- *Por que índices e não texto:* o texto pode se repetir ("Lavar as mãos" duas vezes). Os índices só deixam de valer quando as etapas mudam, e nesse caso o progresso é reiniciado de propósito.
- *Alternativa descartada:* tabela própria de etapas. Seria mais normalizado, mas exigiria migrar o JSON `steps` existente, o que é desproporcional para este trabalho.

No frontend, cada etapa vira um `<input type="checkbox">` com `<label>` (acessível pelo teclado e lido corretamente por leitores de tela), mais um `<progress>` com o texto "X de Y etapas". Depois de cada marcação, a rotina é recarregada pelo `refresh()` já existente.

### 4. Alto contraste: coluna `contrast String @default("normal")` em `Preference`
Valores `normal` e `high`, validados por Zod e devolvidos por `GET /routine/preferences`. O frontend aplica a classe `contrast-high` no `<main>` da rotina.
- O CSS usa um bloco de sobrescrita amplo: `.routine.contrast-high` com fundo `#000`, texto `#fff`, destaque amarelo `#ffd60a`, e `:where(*)` dentro dele forçando `background-color`, `color` e `border-color`, com regras específicas para botões, campos, `<progress>`, foco e o `<dialog>`. Isso dá contraste acima de 7:1.
- *Por quê:* como o `index.css` tem muitas cores fixas, trocar só as variáveis deixaria partes claras. Um bloco amplo é mais garantido e fica isolado.
- *Alternativa descartada:* usar `prefers-contrast` do sistema operacional. Não atende ao requisito de preferência salva na conta. Pode ser somado no futuro.

### 5. Testes
Estender `apps/backend/test/routine.integration.e2e-spec.ts` (já usa PostgreSQL real) com: exclusão nos três casos e isolamento entre contas; marcação de etapas com conclusão automática e reabertura; reinício do progresso ao editar etapas; preferência `contrast`. O frontend é verificado com `typecheck`, `lint` e teste manual no navegador.

## Risks / Trade-offs

- [O VLibras depende de um servidor externo e pode ficar lento ou fora do ar] → O script é carregado sem bloquear e a inicialização só ocorre se `window.VLibras` existir. O aplicativo funciona sem ele.
- [O `<dialog>` aberto com `showModal()` fica acima do widget, que não pode ser usado com o formulário aberto] → Aceito nesta versão e registrado. O conteúdo da rotina fora do formulário continua traduzível.
- [O VLibras usa uma política de segurança de conteúdo (CSP) permissiva] → O projeto não define CSP hoje. Se definir no futuro, liberar `vlibras.gov.br`.
- [A sobrescrita ampla de cores pode afetar ícones ou emojis] → Emojis não são afetados por `color`. Ícones SVG usam `currentColor` e ficam brancos ou amarelos, o que é desejado. Validar visualmente.
- [Índices de etapa ficam inválidos se as etapas forem editadas] → O progresso é reiniciado na edição, e o backend ignora índices fora do intervalo.
- [Duas abas abertas podem gravar marcações ao mesmo tempo] → Cada marcação lê e grava dentro de uma transação. A última gravação vale, o que é aceitável para uso individual.

## Migration Plan

1. Atualizar `schema.prisma` e gerar a migração `accessibility_improvements` com `npm run prisma:migrate -w @repo/backend` (ou o script equivalente do projeto), com o banco local ligado (`npm run db:up`).
2. As colunas novas têm valor padrão (`deleted=false`, `completedSteps=[]`, `contrast='normal'`), então os dados existentes continuam válidos.
3. Para reverter, basta voltar o código. As colunas extras são ignoradas pela versão anterior; uma migração de remoção é opcional.

## Open Questions

- Mensagem e posição exatas do aviso quando o VLibras não carregar (hoje nenhum aviso é exibido). Não muda as specs.
