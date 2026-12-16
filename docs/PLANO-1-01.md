# Plano 1.01 — Auditoria do núcleo de estado e salvamento

**Branch de trabalho:** refatoramento  
**Base:** commit 5e5abf949d4c17a49cf5721cef3f14b7ad097ae2  
**Estado:** [~] auditoria estática concluída; decisões de contrato e migração aguardam aprovação  
**Fonte de comportamento:** GDD v1.0, especialmente as seções 16 e 19  
**Regra:** não modificar main; não apagar nem sobrescrever saves legados.

## Objetivo

Preparar a reconstrução do núcleo de estado e salvamento antes de alterar dados existentes. O resultado precisa sustentar estado versionado, múltiplos slots, autosave, backup, exportação/importação, validação e recuperação, conforme o GDD.

Esta tarefa começa pela auditoria do estado real. Não implementa ainda um novo formato de save nem executa migração.

## Checklist de execução

### 1.01.1 — Inventário do salvamento existente
- [x] Localizar o sistema legado de salvamento.
- [x] Registrar formato e versão atual dos dados.
- [x] Registrar operações disponíveis e limitações.
- [x] Identificar cenas que leem e escrevem saves.
- [x] Identificar o snapshot IndexedDB criado na Etapa 0 e confirmar que é independente do save completo.

**Evidência:** src/systems/SaveSystem.ts, src/scenes/FarmScene.ts, src/scenes/HouseInteriorScene.ts, src/application/foundation/FoundationSnapshot.ts e src/infrastructure/persistence/IndexedDbFoundationSaveRepository.ts inspecionados na branch de trabalho.

### 1.01.2 — Matriz de requisitos do GDD
- [x] Mapear versionamento e validação.
- [x] Mapear múltiplos slots.
- [x] Mapear autosave e indicação do último salvamento.
- [x] Mapear backup e recuperação.
- [x] Mapear exportação e importação.
- [x] Mapear preservação/migração de dados legados.

**Evidência:** GDD v1.0, seção 19; arquitetura técnica aprovada; decisões da Etapa 0.

### 1.01.3 — Definição do contrato canônico de estado
- [ ] Mapear cada campo persistente do GDD e seu sistema proprietário.
- [ ] Propor estrutura versionada do estado completo.
- [ ] Definir validações de integridade e tratamento de dados inválidos.
- [ ] Submeter o contrato ao usuário antes de implementar.

### 1.01.4 — Estratégia de migração e proteção dos saves
- [ ] Definir como detectar e preservar os slots localStorage existentes.
- [ ] Definir como fazer backup antes de qualquer migração.
- [ ] Definir comportamento para save incompleto, inválido ou de versão desconhecida.
- [ ] Aprovar a estratégia antes de escrever ou migrar dados.

### 1.01.5 — Critérios de teste e aceite
- [ ] Definir matriz de testes unitários, integração e navegador para o contrato aprovado.
- [ ] Incluir cenários de save vazio, save válido, múltiplos slots, backup, restauração, exportação/importação e migração.
- [ ] Confirmar que falhas não apagam nem corrompem o save anterior.
- [ ] Registrar critérios finais antes da implementação.

## Auditoria concluída: estado encontrado

### Sistema legado — src/systems/SaveSystem.ts
- Formato SaveData versão 2.
- Armazenamento atual em localStorage, com chave por slot e slot padrão 1.
- Há leitura, escrita, exportação, importação e limpeza de slot.
- A escrita mantém uma cópia simples do valor anterior como backup.
- A migração atual é permissiva: completa campos ausentes com valores padrão e valida apenas parte das estruturas.
- Não há listagem/gerenciamento de slots, política de retenção de backups, indicador de último salvamento nem recuperação guiada.

### Pontos de acoplamento
- FarmScene carrega e grava o save; também dispara gravações periódicas, em ações e no encerramento da cena.
- HouseInteriorScene carrega e grava diretamente durante sono, crafting, cozinha e consumo.
- As cenas dependem diretamente de métodos estáticos de SaveSystem; não usam um contrato de repositório injetado.
- O modelo de dados legado inclui jogador, mundo, fazenda, ferramenta selecionada, inventário, dinheiro, veículo, habilidades, casa, animais, criaturas e espíritos.
- A cena técnica da Etapa 0 usa outro formato: FoundationSnapshot versão 1, com posição do jogador e ferramenta selecionada. Seu repositório IndexedDB é um teste de fundação, não é ainda o save completo do jogo.

### Requisitos explícitos do GDD
- Múltiplos slots.
- Autosave.
- Backup manual.
- Exportação e importação.
- Validação e versionamento.
- Resistência a fechamento inesperado.
- Indicação do último salvamento.

## Limites desta tarefa

- Não alterar SaveSystem.ts nesta fase de auditoria.
- Não gravar, converter, apagar ou migrar dados do usuário.
- Não definir número de slots, intervalo/gatilhos de autosave, retenção de backups ou política de recuperação sem aprovação.
- Não implementar relógio/calendário ou mecânicas de gameplay por antecipação.
- Não criar sprites nesta tarefa: ela trata exclusivamente do núcleo de estado e persistência e não introduz elementos visuais. Tarefas com objetos, personagens, cenários ou interfaces visuais terão seus próprios sprites e validação visual.
- Não marcar a Fase 1 como concluída enquanto todos os fluxos aprovados não estiverem implementados e testados.

## Decisões pendentes do usuário

As opções técnicas serão apresentadas com recomendação e consequências antes de qualquer implementação que possa afetar compatibilidade ou dados existentes. Em especial:
1. política de migração dos saves localStorage para o armazenamento definitivo;
2. quantidade/organização dos slots;
3. frequência e gatilhos do autosave;
4. política de backup e recuperação;
5. comportamento diante de dados inválidos ou versões futuras.

## Critérios de conclusão do Plano 1.01

- Contrato de estado aprovado.
- Estratégia de migração aprovada e documentada.
- Matriz de testes aprovada.
- Nenhum save legado alterado ou perdido durante a preparação.
- Próxima tarefa de implementação definida sem antecipar sistemas fora do GDD.
