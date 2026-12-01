# Rotina visual

Base de um aplicativo web para organização de atividades diárias por pessoas autistas de diferentes idades.

## Desenvolvimento

Requisitos: Node.js 24.15 ou superior, npm e Docker com Compose.

```powershell
npm install
npm run db:up
npm run dev
```

Frontend: http://localhost:5173. Backend: http://localhost:3000. A página `/connection` testa a comunicação. Para parar o banco sem remover seus dados: `npm run db:stop`.

Os arquivos `.env` são locais e não devem ser versionados; os exemplos estão nas respectivas apps. O código de `packages/shared` é compilado antes das apps; após alterá-lo durante o desenvolvimento, execute `npm run build -w @repo/shared` e reinicie os processos que o consomem. A hospedagem da SPA deve direcionar rotas desconhecidas ao `index.html`.

Verificações: `npm run build`, `npm run typecheck`, `npm run lint`, `npm test` e `npm run test:e2e`.

Cadastro e entrada com e-mail e senha estão disponíveis em /conta; rotina, tarefas, lembretes e personalização em /rotina. Recuperação de senha ainda não está implementada. Para aplicar migrações locais, execute npm run prisma:deploy -w @repo/backend. Consulte a [definição do projeto](docs/project-definition.md) e o [plano de implementação](docs/implementation-plan.md).

## Acessibilidade em Libras

O aplicativo carrega o widget oficial [VLibras](https://www.gov.br/governodigital/pt-br/vlibras) (Governo Federal), que traduz o conteúdo das páginas para Libras por meio de um avatar. O botão de acesso aparece na lateral direita de todas as páginas, inclusive para visitantes. O widget depende de internet e do serviço `vlibras.gov.br`; sem ele, o botão não aparece e o restante do aplicativo continua funcionando. Enquanto o formulário de tarefa (janela modal) estiver aberto, o widget fica encoberto por ele.
