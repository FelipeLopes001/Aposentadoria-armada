# Tarefa ativa — Etapa 0: reconstrução e fundação técnica

**Status:** [~] planejamento iniciado  
**Branch:** `refatoramento`  
**Regra:** não iniciar a Etapa 1 até todos os critérios desta tarefa serem atendidos.

## Objetivo da tarefa

Entender o estado real do repositório e preparar uma base técnica limpa para reconstruir o jogo sem carregar decisões frágeis da implementação anterior. A auditoria não autoriza copiar automaticamente código antigo: cada módulo deve ser aprovado por responsabilidade, qualidade e compatibilidade com o GDD.

## Subtarefas desta etapa

| Status | Subtarefa | Entrega verificável |
|---|---|---|
| [x] | 0.1 Inventariar a estrutura atual | Mapa de diretórios, dependências, cenas, sistemas, assets e workflows; identificar código morto, duplicado e acoplamentos. |
| [~] | 0.2 Auditar a fundação existente | Verificar versões, scripts, configuração Phaser/Vite/TypeScript, carregamento de assets, ciclo de cena, erros conhecidos e build. |
| [ ] | 0.3 Definir arquitetura-alvo | Separar core, domínio/sistemas, dados, apresentação/cenas, UI, persistência e assets; definir contratos e fluxo de eventos. |
| [ ] | 0.4 Definir padrão visual e pipeline de arte | Paleta, escala, grade, perspectiva, tamanhos-base, nomenclatura, organização de spritesheets e regras para assets originais. |
| [ ] | 0.5 Definir base de testes | Testes unitários de domínio, testes de integração de sistemas, teste de inicialização e teste funcional de navegador. |
| [ ] | 0.6 Reconstruir o bootstrap mínimo | Aplicação inicia sem erro, carrega cena-base, adapta viewport, trata resize e mantém renderização estável em desktop/mobile. |
| [ ] | 0.7 Implementar input e ciclo de cena-base | Camada de input desacoplada (teclado/toque), gerenciamento de cena e ciclo de atualização sem lógica de jogo improvisada. |
| [ ] | 0.8 Validar e documentar a fundação | Typecheck, build, testes e execução real; atualizar arquitetura, changelog e roadmap com evidências. |

## Critérios de aceite

- [ ] O projeto inicia em ambiente limpo seguindo instruções documentadas.
- [ ] Não há dependência de código legado não auditado para iniciar.
- [ ] A estrutura separa regras de jogo, apresentação, dados e infraestrutura.
- [ ] Phaser, Vite e TypeScript têm versões/configuração coerentes e reproduzíveis.
- [ ] Resize, orientação e proporção de tela não quebram o canvas.
- [ ] Input possui interface comum para teclado e toque, ainda que ações de gameplay venham depois.
- [ ] Há teste automatizado para regras/configuração críticas e smoke test de inicialização.
- [ ] Não há sprites finais falsos: qualquer arte provisória está claramente identificada como temporária.
- [ ] Typecheck, build e testes passam.
- [ ] Execução real foi verificada; se o ambiente não permitir, a etapa não será marcada como concluída.

## Decisões que precisam ser tomadas durante a execução

- O que pode ser reaproveitado após auditoria e o que deve ser substituído.
- Se a versão atual do Phaser atende aos alvos de navegador e mobile.
- Estratégia de testes browser/headless disponível no CI.
- Se o projeto será organizado como módulos internos ou pacotes separados (decidir pela menor complexidade que preserve isolamento).

## Registro de execução

Ainda não iniciado. O planejamento foi criado antes da implementação. Cada subtarefa será atualizada conforme for executada e validada.
