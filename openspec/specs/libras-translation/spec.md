# libras-translation Specification

## Purpose

Garantir que pessoas surdas usuárias de Libras possam acessar o conteúdo textual do aplicativo traduzido para a Língua Brasileira de Sinais.

## Requirements

### Requirement: Tradução da interface para Libras
O aplicativo MUST oferecer, em todas as páginas, um acesso visível à tradução do conteúdo textual para Libras, disponível tanto para visitantes quanto para pessoas conectadas.

#### Scenario: Acesso à tradução em qualquer página
- **WHEN** a pessoa abre qualquer página do aplicativo com conexão à internet
- **THEN** um botão de acesso à tradução em Libras é exibido na tela
- **AND** ao ativá-lo e selecionar um texto, o conteúdo é apresentado em Libras por um avatar

#### Scenario: Tradução disponível sem entrar na conta
- **WHEN** um visitante acessa a página de apresentação ou a página de conta
- **THEN** o botão de tradução em Libras também é exibido

### Requirement: Funcionamento sem o serviço de tradução
O aplicativo MUST continuar funcionando normalmente quando o serviço externo de tradução para Libras não estiver disponível.

#### Scenario: Serviço de tradução indisponível
- **WHEN** a pessoa abre o aplicativo sem acesso ao serviço de tradução
- **THEN** o botão de tradução não é exibido
- **AND** a rotina, as tarefas, os lembretes e a personalização continuam utilizáveis
