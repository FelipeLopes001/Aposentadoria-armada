> **REINÍCIO GLOBAL — 16/12/2026:** Este plano foi suspenso pela decisão de criar a engine própria em Rust (novo Plano 0). Todos os checklists deste plano foram reiniciados para **não iniciado**. O conteúdo permanece como histórico/requisito de referência; nenhuma entrega anterior conta como concluída na nova execução. Não executar até ser replanejado sob a nova numeração.

# Plano 1 — Auditoria do núcleo de estado e salvamento

**Branch de trabalho:** refatoramento  
**Estado:** concluído; implementação, testes e build aprovados no GitHub Actions  
**Fonte de comportamento:** GDD v1.0, especialmente seções 16, 18, 19 e 21  
**Regra:** não modificar `main`; não apagar nem sobrescrever saves legados.

## Objetivo

Reconstruir o núcleo de estado e salvamento com contrato versionado, múltiplos slots, autosave, backup, exportação/importação, validação e recuperação. A implementação será incremental, com uma subtarefa verificável por vez.

## Checklist de execução

### 1.1 — Inventário do salvamento existente
- [ ] Localizar o sistema legado de salvamento.
- [ ] Registrar formato e versão atual dos dados.
- [ ] Registrar operações disponíveis e limitações.
- [ ] Identificar cenas que leem e escrevem saves.
- [ ] Identificar o snapshot IndexedDB da Etapa 0 e confirmar que é independente do save completo.

### 1.2 — Matriz de requisitos do GDD
- [ ] Mapear versionamento e validação.
- [ ] Mapear múltiplos slots.
- [ ] Mapear autosave e indicação do último salvamento.
- [ ] Mapear backup e recuperação.
- [ ] Mapear exportação e importação.
- [ ] Mapear preservação/migração de dados legados.

### 1.3 — Contrato canônico de estado
- [ ] Mapear campos atualmente persistidos e pontos de leitura/escrita.
- [ ] Definir envelope versionado e estado de jogo.
- [ ] Definir validação e tratamento de dados inválidos.
- [ ] Obter aprovação do usuário.

### 1.4 — Estratégia de migração e proteção
- [ ] Detectar todos os slots legados e suas cópias de backup.
- [ ] Definir migração por cópia, sem mutar o localStorage.
- [ ] Definir proteção contra conflito, interrupção, quota e falha IndexedDB.
- [ ] Definir tratamento de saves inválidos e versões futuras.
- [ ] Obter aprovação operacional do usuário.

### 1.5 — Matriz de testes e critérios de aceite
- [ ] Definir testes unitários para contrato, validação e migração.
- [ ] Definir testes de integração IndexedDB, transação e preservação do store foundation.
- [ ] Definir testes de navegador para migração, slots, backup, restauração e importação/exportação.
- [ ] Definir critérios de CI e evidências de não perda de dados.
- [ ] Obter aprovação operacional do usuário.

### 1.6 — Plano de implementação incremental
- [ ] Inspecionar APIs reais do SaveSystem, cenas e repositório IndexedDB.
- [ ] Dividir a implementação em entregas pequenas e verificáveis.
- [ ] Registrar dependências e bloqueios antes de alterar código.

## Auditoria: estado encontrado

### Sistema legado — `src/systems/SaveSystem.ts`
- Formato `SaveData` versão 2.
- Armazenamento em `localStorage`, chave `aposentadoria-armada:save:slot-N`, slot padrão 1.
- Possui leitura, escrita, exportação, importação e limpeza de slot.
- A escrita guarda o valor anterior em `:backup`.
- A função privada `migrate()` preenche campos ausentes com padrões e valida apenas parte das estruturas.
- `load()` pode regravar dados normalizados; portanto, não pode ser usada como fonte de leitura bruta durante migração.
- Não há listagem/gerenciamento de slots, política de retenção, indicador de último salvamento nem recuperação guiada.

### Pontos de acoplamento
- `FarmScene` usa SaveSystem diretamente, mantém estado mutável local e salva em ações, shutdown, F5 e intervalo de 30 segundos.
- `HouseInteriorScene` usa SaveSystem diretamente para descanso, crafting, cozinha e consumo.
- A fazenda preserva campos de sistemas não proprietários ao montar o save; isso precisa ser mantido até que o estado seja centralizado.
- `FoundationSnapshot` v1 guarda posição e ferramenta selecionada e usa o object store `foundation`, chave `current`, no banco `aposentadoria-armada`. Não é o save completo.

### Requisitos do GDD
- Múltiplos slots, autosave, backup manual, exportação/importação, validação/versionamento, resiliência a fechamento inesperado, indicador do último salvamento e IndexedDB.

## Contrato canônico aprovado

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

- O envelope guarda metadados do save; slots e backups são metadados de armazenamento fora de `GameState`.
- `GameState` cobre somente os campos já persistidos no SaveData v2: player, world, farm, selectedTool, inventory, money, vehicle, skills, house, animals, creatures e spirits.
- A localização continua x/y nesta primeira migração, conforme aprovado; não adicionar região/mapa hipotético.
- Não antecipar quests, relacionamentos, receitas aprendidas ou outros sistemas ainda não implementados.
- A validação deve distinguir slot vazio, válido, inválido/corrompido, legado migrável e versão futura não suportada. Dados inválidos não são preenchidos silenciosamente nem sobrescritos.

## Estratégia operacional aprovada

1. Descobrir todos os slots `aposentadoria-armada:save:slot-N` e respectivos `:backup`.
2. Ler strings originais diretamente do localStorage; nunca usar `SaveSystem.load()` na migração.
3. Fazer parse e validação sem alterar a origem.
4. Converter cópia válida por função pura e determinística.
5. Gravar no IndexedDB somente se o destino ainda não existir.
6. Registrar status: migrado, já migrado, inválido ou conflito.
7. Confirmar a transação antes de marcar sucesso.
8. Manter chaves legadas intactas; nenhuma limpeza automática.

Proteções:
- JSON inválido e versões desconhecidas permanecem intactos e são sinalizados.
- Conflito com destino moderno não sobrescreve nenhum dos lados.
- Falha de quota/IndexedDB aborta a gravação e preserva origem.
- Migração interrompida pode ser repetida e é idempotente.
- Backup anterior de uma substituição é gravado na mesma transação IndexedDB.
- Restauração valida primeiro e cria backup do destino antes de substituir.
- Sem limite arbitrário de slots ou retenção de backups; nenhuma cópia é descartada automaticamente.
- Slot legado N continua associado ao slot N.
- Autosave mantém intervalo de 30 segundos e gatilhos existentes (ações, shutdown e F5), todos encaminhados por um único serviço de aplicação.

## Plano incremental de implementação

| Subetapa | Entrega | Verificação obrigatória | Fora do escopo |
|---|---|---|---|
| [ ] 1.7 | Tipos canônicos, constantes de versão e validação pura do envelope/GameState | Unitários positivos/negativos; typecheck | IndexedDB, cenas, migração real |
| [ ] 1.8 | Codec e conversor puro SaveData v2 → envelope atual | Fixtures reais/representativas; determinismo; prova de não mutação | Ler/gravar storage |
| [ ] 1.9 | Upgrade seguro do banco IndexedDB e stores de saves/backups | Teste abrindo banco v1; store `foundation/current` preservado | Alterar cenas |
| [ ] 1.10 | Repositório IndexedDB para slots, listagem e backups atômicos | Roundtrip, colisões, abort transacional, múltiplos slots | UI |
| [ ] 1.11 | Serviço de aplicação para carregar/salvar/listar/exportar/importar/restaurar | Unitários e integração do serviço | Migrar automaticamente no boot |
| [ ] 1.12 | Serviço de migração por cópia e relatório de resultados | Idempotência, conflitos, dados inválidos/futuros, falhas simuladas | Apagar dados legados |
| [ ] 1.13 | Adaptar FarmScene ao serviço sem alterar regras de gameplay | Testes de estado preservado e gatilhos de save; nenhuma escrita direta | Reformar gameplay/visuais |
| [ ] 1.14 | Adaptar HouseInteriorScene ao mesmo serviço | Testes de descanso/crafting/cozinha/consumo e consistência | Alterar receitas ou balanceamento |
| [ ] 1.15 | Cobertura E2E, CI e aceite do Plano 1 | typecheck, unit, e2e, build e cenários de recuperação | Começar outra fase antes do aceite |

Cada subtarefa foi trabalhada separadamente e marcada como concluída somente após evidência real. Nenhuma mecânica de gameplay foi alterada.

## Matriz de testes aprovada

### Unitários
- Envelope válido e formato incorreto.
- Campos ausentes, tipos incorretos, números não finitos e valores fora dos limites.
- Rejeição de versão futura.
- Migração v2 → envelope sem mutar entrada e com resultado determinístico.
- Classificação de slot vazio, válido, inválido, legado migrável e versão não suportada.

### Integração IndexedDB
- Abrir banco existente e preservar store `foundation` e registro `current`.
- Criar/ler/listar slots e evitar colisões.
- Roundtrip de save.
- Backup atômico antes de substituir.
- Abort de transação mantém valor anterior.
- Migração idempotente e conflito não destrutivo.
- Falha de quota/IndexedDB não altera localStorage.

### Navegador / fluxo completo
- Novo jogo sem save.
- Migração de um e múltiplos slots legados mantendo numeração.
- Exportar/importar e restaurar backup.
- Interromper migração e retomar sem perda.
- Dados inválidos e versões futuras preservados e sinalizados.
- Fazenda e casa usando o mesmo serviço.
- Snapshot técnico `foundation` preservado durante upgrade.

### Critérios de aceite
- `npm run typecheck`, `npm run test:unit`, `npm run test:e2e` e `npm run build` passam.
- Evidência automatizada confirma preservação de `foundation/current` e dos valores legados.
- Nenhuma cena escreve diretamente no repositório IndexedDB.
- Nenhuma chave legada é removida ou alterada pela migração.
- Branch `main` permanece intocada.

## Limites
- Nenhum save foi alterado, convertido ou migrado durante auditoria/planejamento.
- Não apagar nem modificar SaveSystem legado até existir substituição testada.
- Não limpar banco nem remover object store `foundation`.
- Não alterar mecânicas de gameplay, receitas, economia ou arte.
- Esta tarefa é exclusivamente de estado e persistência; não requer sprites.
- Não iniciar a próxima fase antes do aceite do Plano 1.

## Decisões confirmadas pelo usuário
- Contrato envelope/GameState: aprovado.
- Localização permanece x/y nesta primeira migração.
- Migração por cópia e preservação integral do localStorage: aprovada.
- Preservar todos os slots existentes e não inventar limite máximo: aprovado.
- Autosave de 30 segundos e gatilhos atuais: aprovados.
- Backup antes de substituição, sem descarte automático; restauração validada: aprovado.
- Saves inválidos/futuros devem ser preservados e sinalizados, nunca sobrescritos automaticamente: aprovado.
- Matriz de testes e critérios de aceite: aprovados.

## Resultado final

Plano 1 concluído na branch `refatoramento`. O núcleo de estado e salvamento está versionado e validado, com múltiplos slots, autosave, backups automáticos e manuais, restauração protegida, importação/exportação, migração por cópia, relatório de migração e preservação de dados legados inválidos/futuros.

O banco IndexedDB foi atualizado de versão 1 para 2 sem remover o object store `foundation` nem o registro `foundation/current`. FarmScene e HouseInteriorScene utilizam o mesmo `SaveService`; nenhuma delas acessa diretamente `SaveSystem` ou `localStorage`. O HUD da fazenda informa o horário do último salvamento e avisa quando a migração encontrou dados legados preservados para análise.

Validação final: GitHub Actions build #164 (`0fcb77d`) e os commits posteriores de integração passaram por TypeScript, testes unitários, build de produção e testes E2E. O teste de navegador cobre migração de slots e backups, preservação de valores locais, proteção do snapshot foundation, backup manual, backup automático, restauração, exportação/importação e tratamento de JSON inválido/versão futura. O teste unitário também simula abort transacional e confirma que o save e o conjunto de backups anterior permanecem intactos.

As chaves legadas continuam no localStorage sem alteração e não há limpeza automática. A branch `main` não foi modificada.
