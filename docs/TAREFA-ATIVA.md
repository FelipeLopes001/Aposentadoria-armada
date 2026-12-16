# Tarefa ativa — Plano 1.01: núcleo de estado e salvamento

**Status:** planejamento aprovado; 1.01.7 e 1.01.8 implementadas inicialmente, validação automatizada pendente.  
**Branch de trabalho:** `refatoramento`  
**Branch preservada:** `main`  
**Checklist detalhado:** [PLANO-1-01.md](PLANO-1-01.md)  
**Regra:** uma subetapa por vez; marcar concluída somente após implementação e validação com evidência.

## Checklist atual

- [x] 1.01.1 — Inventário do salvamento existente.
- [x] 1.01.2 — Matriz de requisitos do GDD.
- [x] 1.01.3 — Contrato canônico aprovado.
- [x] 1.01.4 — Estratégia de migração por cópia e proteção aprovada.
- [x] 1.01.5 — Matriz de testes e critérios de aceite aprovados.
- [x] 1.01.6 — Inspeção das APIs reais e decomposição incremental da implementação.
- [~] 1.01.7 — Tipos canônicos, constantes de versão, validação pura e testes adicionados; typecheck/testes pendentes.
- [~] 1.01.8 — Codec JSON e conversor puro de SaveData v2 adicionados; execução dos testes pendente.
- [ ] 1.01.8 — Codec e conversor puro do SaveData v2.
- [ ] 1.01.9 — Upgrade seguro do IndexedDB preservando foundation/current.
- [ ] 1.01.10 — Repositório de slots e backups atômicos.
- [ ] 1.01.11 — Serviço de aplicação de persistência.
- [ ] 1.01.12 — Migração por cópia com relatório e recuperação idempotente.
- [ ] 1.01.13 — Adaptar FarmScene ao serviço.
- [ ] 1.01.14 — Adaptar HouseInteriorScene ao mesmo serviço.
- [ ] 1.01.15 — Testes E2E, CI e aceite final.

## Decisões operacionais aprovadas

- Preservar todos os slots legados; slot N continua slot N; sem limite arbitrário.
- Ler o localStorage bruto, sem chamar SaveSystem.load() durante migração.
- Migrar por cópia e manter todas as chaves legadas intactas.
- Não sobrescrever destino moderno em conflito.
- Preservar e sinalizar saves inválidos ou de versão futura.
- Em falha de quota/IndexedDB, abortar e preservar a origem.
- Backup antes de substituir, na mesma transação; restauração valida e protege o destino.
- Não descartar backups automaticamente.
- Autosave mantém 30 segundos e gatilhos existentes (ações, shutdown e F5).
- Todos os fluxos da fazenda e casa passarão por um serviço único.
- Não limpar/recriar o banco nem remover `foundation/current`.

## Evidência de auditoria

- `SaveSystem.ts`: SaveData v2 em localStorage; normalização permissiva; load pode regravar valores normalizados.
- `FarmScene.ts`: estado local da fazenda e salvamentos por ações, shutdown, F5 e intervalo de 30 segundos.
- `HouseInteriorScene.ts`: leitura/escrita direta para descanso, crafting, cozinha e consumo.
- `IndexedDbFoundationSaveRepository.ts`: banco `aposentadoria-armada`, versão 1, object store `foundation`, chave `current`.
- `package.json`: scripts existentes `typecheck`, `test:unit`, `test:e2e` e `build`.

## Próxima execução

As subetapas 1.01.7 e 1.01.8 têm implementação inicial. 1.01.7: `src/domain/save/GameState.ts`, `SaveEnvelope.ts`, `SaveEnvelopeValidator.ts` e `tests/unit/SaveEnvelopeValidator.test.ts`. 1.01.8: `LegacySaveDataV2.ts`, `SaveCodec.ts` e `tests/unit/SaveCodec.test.ts`. Próxima ação: executar `npm run typecheck`, `npm run test:unit` e `npm run build`, corrigir falhas e só então marcar as subtarefas como concluídas. O conversor não acessa storage e não modifica entrada. Nenhum armazenamento, SaveSystem legado, cena ou dado persistido foi alterado.

## Regras visuais

A cena de quadrados/figuras da Etapa 0 continua sendo um harness técnico temporário. Plano 1.01 não introduz elementos visuais e não precisa de sprites. Cada tarefa futura com arte terá sprites individuais e validação visual própria.

## Roadmap

A divergência antiga entre ROADMAP-MESTRA e PLANO-REINICIO permanece registrada; não altera o escopo deste Plano 1.01. Não harmonizar documentos nem reordenar fases sem tarefa e aprovação próprias.

---

## Histórico Etapa 0

A Etapa 0 foi concluída e aceita pelo usuário. O usuário confirmou que o deploy funcionou. `main` permanece preservada. O snapshot IndexedDB técnico da Etapa 0 não é o save completo e deverá continuar compatível durante a evolução do banco.
