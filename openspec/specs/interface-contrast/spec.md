# interface-contrast Specification

## Purpose

Oferecer um modo de alto contraste para pessoas com baixa visão, sensibilidade visual ou dificuldade de distinguir elementos, como parte da personalização da interface salva na conta.

## Requirements

### Requirement: Opção de alto contraste
A personalização MUST oferecer a escolha entre contraste "Normal" e "Alto", com "Normal" como padrão para contas sem preferência salva.

#### Scenario: Conta sem preferência de contraste
- **WHEN** uma pessoa acessa a rotina sem ter escolhido o contraste
- **THEN** a opção de contraste aparece como "Normal"

#### Scenario: Ativar alto contraste
- **WHEN** a pessoa escolhe o contraste "Alto"
- **THEN** a rotina passa a ser exibida com fundo escuro, texto claro e bordas bem definidas
- **AND** uma mensagem informa que as preferências foram salvas

### Requirement: Legibilidade no alto contraste
No modo de alto contraste, textos, botões, campos e indicadores de foco MUST ter contraste mínimo de 7:1 em relação ao fundo.

#### Scenario: Elementos interativos visíveis
- **WHEN** o alto contraste está ativo e a pessoa navega pelo teclado
- **THEN** botões, campos, etapas e o elemento em foco ficam claramente destacados do fundo

### Requirement: Preferência salva na conta
A escolha de contraste MUST ficar salva na conta e ser aplicada ao entrar em qualquer computador.

#### Scenario: Contraste mantido em outro computador
- **WHEN** a pessoa ativa o alto contraste e depois entra na conta em outro computador
- **THEN** a rotina é exibida em alto contraste

### Requirement: Combinação com outras preferências
O alto contraste MUST funcionar em conjunto com a escolha de tamanho do texto, e MUST prevalecer sobre a escolha de cor enquanto estiver ativo.

#### Scenario: Alto contraste com texto muito grande
- **WHEN** a pessoa escolhe texto "Muito grande" e contraste "Alto"
- **THEN** a rotina é exibida com texto muito grande e em alto contraste
