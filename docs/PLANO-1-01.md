# Plano 1.01 — Auditoria do núcleo de estado e salvamento

**Branch de trabalho:** refatoramento  
**Base documental atual:** commit 081d5e50fed1429802a4c973b44176fe7b1ff75c  
**Estado:** [~] contrato aprovado pelo usuário; estratégia de migração e matriz de testes propostas; aguardando decisões operacionais antes da implementação  
**Fonte de comportamento:** GDD v1.0, especialmente as seções 16, 18, 19 e 21  
**Regra:** não modificar main; não apagar nem sobrescrever saves legados.

## Objetivo

Preparar a reconstrução do núcleo de estado e salvamento antes de alterar dados existentes. O resultado precisa sustentar estado versionado, múltiplos slots, autosave, backup, exportação/importação, validação e recuperação, conforme o GDD.

Esta tarefa não implementa ainda um novo formato de save nem executa migração.

## Checklist de execução

### 1.01.1 — Inventário do salvamento existente
- [x] Localizar o sistema legado de salvamento.
- [x] Registrar formato e versão atual dos dados.
- [x] Registrar operações disponíveis e limitações.
- [x] Identificar cenas que leem e escrevem saves.
- [x] Identificar o snapshot IndexedDB criado na Etapa 0 e confirmar que é independente do save completo.

**Evidência:** `src/systems/SaveSystem.ts`, `src/scenes/FarmScene.ts`, `src/scenes/HouseInteriorScene.ts`, `src/application/foundation/FoundationSnapshot.ts` e `src/infrastructure/persistence/IndexedDbFoundationSaveRepository.ts` inspecionados na branch de trabalho.

### 1.01.2 — Matriz de requisitos do GDD
- [x] Mapear versionamento e validação.
- [x] Mapear múltiplos slots.
- [x] Mapear autosave e indicação do último salvamento.
- [x] Mapear backup e recuperação.
- [x] Mapear exportação e importação.
- [x] Mapear preservação/migração de dados legados.

**Evidência:** GDD v1.0, seções 16, 18, 19 e 21; arquitetura técnica aprovada; decisões da Etapa 0.

### 1.01.3 — Definição do contrato canônico de estado
- [x] Mapear os campos atualmente persistidos e seus pontos de escrita/leitura.
- [x] Preparar proposta de envelope versionado e estado de jogo.
- [x] Preparar proposta de validação e tratamento de dados inválidos.
- [x] Obter aprovação do usuário para o contrato antes da implementação.

**Evidência:** inspeção integral de `SaveSystem.ts`, dos pontos de persistência de `FarmScene.ts` e `HouseInteriorScene.ts`, requisitos do GDD e aprovação expressa do usuário nesta conversa.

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

### Sistema legado — `src/systems/SaveSystem.ts`
- Formato `SaveData` versão 2.
- Armazenamento em `localStorage`, chave `aposentadoria-armada:save:slot-N`, com slot padrão 1.
- Há leitura, escrita, exportação, importação e limpeza de slot.
- A escrita mantém uma cópia simples do valor anterior na chave `:backup`.
- A migração atual é permissiva: completa campos ausentes com valores padrão e valida apenas parte das estruturas.
- Não há listagem/gerenciamento de slots, política de retenção de backups, indicador de último salvamento nem recuperação guiada.
- A importação usa a mesma normalização permissiva e a escrita não retorna confirmação tipada de persistência.

### Pontos de acoplamento
- `FarmScene` carrega e grava o save; também dispara gravações periódicas, em ações e no encerramento da cena.
- `FarmScene` mantém estado mutável local para jogador, relógio, solo, plantações, inventário, dinheiro, veículo e ferramenta selecionada.
- `FarmScene.saveGame()` preserva por cópia campos de jogador/mundo/veículo e os dados de habilidades, casa, animais, criaturas e espíritos que não são propriedade direta da cena.
- `HouseInteriorScene` lê e grava diretamente durante descanso, crafting, cozinha e consumo; altera mundo, saúde/vigor, solo irrigado, crescimento de plantações e inventário.
- As cenas dependem diretamente de métodos estáticos de `SaveSystem`; não usam um contrato de repositório injetado.
- O modelo legado inclui jogador, mundo, fazenda, ferramenta selecionada, inventário, dinheiro, veículo, habilidades, casa, animais, criaturas e espíritos.
- A cena técnica da Etapa 0 usa outro formato: `FoundationSnapshot` versão 1, com posição do jogador e ferramenta selecionada. Seu repositório IndexedDB é um teste de fundação, não é ainda o save completo do jogo.

### Requisitos explícitos do GDD
- Múltiplos slots.
- Autosave.
- Backup manual.
- Exportação e importação.
- Validação e versionamento.
- Resistência a fechamento inesperado.
- Indicação do último salvamento.
- IndexedDB como tecnologia de persistência-alvo na seção 18.

## Contrato canônico aprovado pelo usuário

O usuário aprovou esta estrutura como base do novo salvamento. Ela ainda não foi implementada. Os campos de gameplay existentes são mantidos semanticamente; a proposta não cria mecânicas novas.

### 1. Separar envelope de armazenamento e estado do jogo

Proposta de envelope:

```ts
interface SaveEnvelope {
  format: 'aposentadoria-armada-save';
  formatVersion: number;
  saveId: string;
  createdAt: string;
  updatedAt: string;
  gameVersion: string;
  state: GameState;
}
```

- `format` identifica o tipo de arquivo e evita aceitar JSON arbitrário como save.
- `formatVersion` versiona o formato persistido e suas migrações, independentemente da versão do jogo.
- `saveId` identifica o progresso, não o slot onde ele está armazenado.
- `createdAt` e `updatedAt` pertencem ao envelope; o timestamp não deve ser atualizado silenciosamente ao apenas ler o save.
- `gameVersion` registra a versão do jogo que produziu o arquivo.
- `state` contém exclusivamente o estado serializável do jogo.

A lista de slots, os backups e os metadados de cada slot ficam fora de `GameState`. Assim, mover um save de slot não altera o estado de gameplay e exportar um save não precisa exportar toda a base local.

### 2. Mapa proposto de GameState

O primeiro contrato deve cobrir os dados já persistidos no SaveData v2, sem antecipar campos de sistemas ainda não implementados:

| Área | Campos já existentes | Responsabilidade atual / observação |
|---|---|---|
| `player` | posição x/y, direção, saúde, vigor | FarmScene mantém posição/direção; HouseInteriorScene altera saúde/vigor |
| `world` | dia, estação, hora, minuto, clima | FarmScene mantém relógio; HouseInteriorScene avança o dia e a estação |
| `farm` | solo preparado, solo regado, plantações por coordenada | FarmScene; HouseInteriorScene altera crescimento e limpa irrigação ao dormir |
| `selectedTool` | identificador da ferramenta | FarmScene |
| `inventory` | quantidades indexadas por itemId | FarmScene e HouseInteriorScene |
| `money` | saldo | FarmScene |
| `vehicle` | posição, combustível, melhorias | FarmScene; combustível e posição têm estado local na cena |
| `skills` | níveis por identificador | Preservado pelo SaveSystem; sistema proprietário ainda não implementado |
| `house` | estágio, cômodos liberados, armazenamento | Preservado pelo SaveSystem; sistema proprietário ainda não implementado |
| `animals` | identidade, espécie, nome, saúde, felicidade, alimentação | Preservado pelo SaveSystem; sistema proprietário ainda não implementado |
| `creatures` | identidade, espécie, confiança, atribuição | Preservado pelo SaveSystem; sistema proprietário ainda não implementado |
| `spirits` | espírito, nível de pacto, ativo, santuário | Preservado pelo SaveSystem; sistema proprietário ainda não implementado |

**Limite importante:** a proposta inicial não acrescenta região/mapa atual, quests, relacionamentos, receitas aprendidas ou outros campos hipotéticos. Quando os respectivos sistemas forem planejados, seus dados e migrações serão adicionados por tarefa própria. Antes de substituir o legado, será necessário decidir como representar localização completa se o jogo passar a ter múltiplas regiões jogáveis; o SaveData v2 só guarda x/y.

### 3. Validação proposta

- Validar o envelope antes de interpretar `state`.
- Validar cada seção obrigatória e os tipos/limites dos valores, não apenas se o objeto existe.
- Rejeitar números não finitos, quantidades negativas quando não permitidas, coordenadas não finitas, enums desconhecidos e identificadores vazios.
- Validar consistência entre coleções relacionadas (por exemplo, chaves de solo/plantações e IDs), conforme regras já documentadas pelo domínio.
- Não preencher silenciosamente dados obrigatórios inválidos com valores padrão durante a migração.
- Distinguir: slot vazio, save válido, formato inválido/corrompido, versão antiga migrável e versão futura não suportada.
- Um save inválido ou de versão futura deve permanecer intacto; não sobrescrever nem apagar automaticamente.
- Migrações devem ser funções determinísticas e testáveis: versão N entra, versão N+1 sai; somente após validação do resultado pode ser gravada uma nova cópia.

### 4. Persistência proposta

- IndexedDB é o destino, conforme decisão já aprovada na Etapa 0 e GDD.
- Evoluir o banco existente `aposentadoria-armada` com upgrade de versão, preservando o object store técnico `foundation` durante a transição; não recriar nem apagar o banco.
- Separar conceitualmente registros de slots e registros de backup. A estrutura exata dos object stores e índices será fechada após aprovação do contrato e da estratégia de migração.
- `GameState` deve ser serializável e independente de Phaser, DOM e APIs de armazenamento.
- Cenas não devem escrever diretamente no repositório; casos de uso/serviços de aplicação coordenam leitura, alteração e persistência.


## 1.01.4 — Estratégia de migração e proteção (proposta para aprovação operacional)

### Migração sem perda

1. Descobrir todas as chaves legadas `aposentadoria-armada:save:slot-N` e respectivas cópias `:backup`; não presumir que somente o slot 1 exista.
2. Ler cada valor legado sem chamar `SaveSystem.load()`, pois esse método pode normalizar e regravar dados antigos.
3. Fazer parse e validar o formato original sem modificar o conteúdo de `localStorage`.
4. Converter uma cópia válida para o envelope canônico por função pura e determinística.
5. Gravar no IndexedDB apenas se o destino correspondente ainda não existir; nunca sobrescrever silenciosamente um slot moderno.
6. Registrar origem e resultado da migração em metadados, distinguindo migrado, já migrado, inválido e conflito.
7. Confirmar a transação IndexedDB antes de registrar sucesso.
8. Manter as chaves legadas intactas após a migração. Nenhuma limpeza automática.

Se o processo for interrompido, uma nova execução poderá inspecionar o estado novamente. A presença de um destino moderno não autoriza sobrescrevê-lo. Um conflito será reportado para resolução explícita.

### Saves inválidos e versões desconhecidas

- Slot ausente: permanece vazio.
- Save v2 válido: elegível para migração por cópia.
- JSON malformado ou estrutura inválida: não migrar; preservar a string original e reportar.
- Versão futura/desconhecida: não tentar normalizar nem sobrescrever; preservar original e reportar como não suportada.
- Erro de quota ou falha IndexedDB: abortar a migração do registro e manter a origem legada.
- Nunca substituir um save válido por um registro vazio ou padrão durante recuperação.

### Backup e recuperação

- A cópia legada original funciona como fonte de recuperação e permanece no `localStorage`.
- No IndexedDB, manter uma cópia anterior antes de substituir um slot existente, dentro da mesma transação que grava a nova versão.
- Backup manual/exportado deve produzir arquivo independente do banco local.
- Restauração deve validar o arquivo antes de gravar e criar backup do destino antes de substituí-lo.
- Retenção e quantidade de backups não serão limitadas até decisão explícita; não descartar cópias silenciosamente.

### Slots

- Preservar o número do slot legado na correspondência de migração (slot 1 continua slot 1, etc.).
- O identificador do slot é metadado de armazenamento, não parte do `GameState`.
- O GDD pede múltiplos slots, mas a auditoria disponível não confirmou um número máximo. A implementação não deve inventar um limite antes da decisão do usuário.

### Autosave

A `FarmScene` atual chama `saveGame()` em intervalo de 30 segundos, além de eventos de ação, shutdown e tecla F5. A proposta é preservar inicialmente esses gatilhos no novo fluxo, mas encaminhar tudo por um serviço único de aplicação. A cena da casa também grava em ações de descanso, crafting, cozinha e consumo; essas alterações deverão passar pelo mesmo serviço. Não criar dois autosaves concorrentes nem gravar diretamente de cenas.

O intervalo e os gatilhos devem ser confirmados antes da implementação final. O salvamento deve serializar uma fotografia consistente do estado, impedir gravações concorrentes conflitantes e expor resultado/erro ao chamador.

## 1.01.5 — Matriz de testes e aceite (proposta)

### Unitários
- Validar envelope válido e rejeitar formato incorreto.
- Rejeitar versões futuras, campos obrigatórios ausentes, tipos incorretos, números não finitos e valores fora dos limites do domínio.
- Validar migração v2 → envelope atual sem mutar o objeto/string de origem.
- Confirmar migração determinística para a mesma entrada.
- Distinguir slot vazio, válido, inválido, legado migrável e versão não suportada.

### Integração IndexedDB
- Abrir banco existente versão 1 e confirmar que o object store `foundation` e seu registro `current` continuam legíveis.
- Criar/ler/listar slots sem colisão de IDs.
- Gravar novo save e confirmar leitura roundtrip.
- Substituir save com backup atômico.
- Simular erro/abort da transação e confirmar que o valor anterior permanece.
- Migração idempotente: rodar duas vezes não duplica nem sobrescreve.
- Conflito de slot moderno não destrói o registro existente.
- Falha de quota/IndexedDB não altera `localStorage`.

### Navegador / fluxo completo
- Novo jogo sem save.
- Migrar um slot legado válido e restaurar estado.
- Migrar múltiplos slots mantendo numeração.
- Importar/exportar e restaurar backup.
- Interromper/forçar falha durante migração e retomar sem perda.
- Dados inválidos e versões futuras permanecem intactos e são sinalizados.
- Confirmar que o fluxo da casa e da fazenda usa o mesmo serviço de estado/persistência.
- Confirmar que o snapshot técnico `foundation` permanece preservado durante upgrade do banco.

### Critérios de aceite
- Todos os testes acima passam no CI.
- `npm run typecheck`, `npm run test:unit`, `npm run test:e2e` e `npm run build` passam.
- Evidência automatizada demonstra preservação do store `foundation` e dos valores legados.
- Nenhuma cena escreve diretamente no repositório IndexedDB.
- Nenhuma chave legada é removida ou alterada pela migração.
- A branch `main` permanece intocada.

## Limites desta tarefa

- Não alterar `SaveSystem.ts` nesta fase de definição.
- Não gravar, converter, apagar ou migrar dados do usuário.
- Não definir número de slots, intervalo/gatilhos de autosave, retenção de backups ou política de recuperação sem aprovação.
- Não implementar relógio/calendário ou mecânicas de gameplay por antecipação.
- Não criar sprites nesta tarefa: ela trata exclusivamente do núcleo de estado e persistência e não introduz elementos visuais. Tarefas com objetos, personagens, cenários ou interfaces visuais terão seus próprios sprites e validação visual.
- Não marcar a Fase 1 como concluída enquanto todos os fluxos aprovados não estiverem implementados e testados.

## Decisões pendentes do usuário

1. Contrato envelope/GameState: aprovado.
2. Confirmar se a localização atual deve permanecer x/y nesta primeira migração ou se o contrato já deve reservar um identificador de região/mapa (sem inventar regiões ainda).
3. Aprovar a migração por cópia descrita na seção 1.01.4.
4. Definir quantidade de slots exibidos/permitidos; a proposta preserva todos os slots legados e evita limite arbitrário.
5. Confirmar preservação do intervalo atual de 30 segundos e dos gatilhos de ação, shutdown e F5.
6. Aprovar backup anterior transacional, exportação independente e restauração validada; definir se haverá limite de retenção.
7. Aprovar preservar e sinalizar dados inválidos/futuros sem sobrescrever.

## Critérios de conclusão do Plano 1.01

- Contrato de estado aprovado.
- Estratégia de migração aprovada e documentada.
- Matriz de testes aprovada.
- Nenhum save legado alterado ou perdido durante a preparação.
- Próxima tarefa de implementação definida sem antecipar sistemas fora do GDD.
