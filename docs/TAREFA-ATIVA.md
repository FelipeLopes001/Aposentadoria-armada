# Tarefa ativa — Plano 1: núcleo de estado e salvamento

**Status:** Plano 1 concluído; implementação e validação automatizada aprovadas.  
**Branch de trabalho:** `refatoramento`  
**Branch preservada:** `main`  
**Checklist detalhado:** [PLANO-1.md](PLANO-1.md)  
**Regra:** uma subetapa por vez; marcar concluída somente após implementação e validação com evidência.

## Checklist atual

- [x] 1.1 — Inventário do salvamento existente.
- [x] 1.2 — Matriz de requisitos do GDD.
- [x] 1.3 — Contrato canônico aprovado.
- [x] 1.4 — Estratégia de migração por cópia e proteção aprovada.
- [x] 1.5 — Matriz de testes e critérios de aceite aprovados.
- [x] 1.6 — Inspeção das APIs reais e decomposição incremental da implementação.
- [x] 1.7 — Tipos canônicos, constantes de versão, validação pura e testes unitários (CI aprovado).
- [x] 1.8 — Codec JSON e conversor puro de SaveData v2 (CI aprovado).
- [x] 1.9 — Upgrade do IndexedDB v1→v2 preservando foundation/current; teste de integração aprovado no CI.
- [x] 1.10 — Repositório de slots, backups automáticos/manuais, restauração e migração atômica; testes de integração e abort transacional aprovados.
- [x] 1.11 — Serviço de aplicação com operações serializadas, importação/exportação e inicialização da migração; testes unitários aprovados.
- [x] 1.12 — Migração por cópia com relatório, idempotência, conflitos e preservação de inválidos/futuros; fluxo E2E aprovado.
- [x] 1.13 — FarmScene encaminhada ao SaveService, mantendo autosave de 30 segundos, F5, ações e shutdown; CI aprovado.
- [x] 1.14 — HouseInteriorScene encaminhada ao SaveService para descanso, crafting, cozinha e consumo; CI aprovado.
- [x] 1.15 — Testes E2E completos, CI final e aceite do Plano 1.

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
- Todos os fluxos de salvamento da fazenda e da casa passam pelo mesmo serviço de aplicação.
- Não limpar/recriar o banco nem remover `foundation/current`.

## Evidência de auditoria

- `SaveSystem.ts`: SaveData v2 em localStorage; normalização permissiva; load pode regravar valores normalizados.
- `FarmScene.ts`: estado local da fazenda e salvamentos por ações, shutdown, F5 e intervalo de 30 segundos.
- `HouseInteriorScene.ts`: leitura/escrita direta para descanso, crafting, cozinha e consumo.
- `IndexedDbFoundationSaveRepository.ts`: banco `aposentadoria-armada`, versão 1, object store `foundation`, chave `current`.
- `package.json`: scripts existentes `typecheck`, `test:unit`, `test:e2e` e `build`.

## Resultado final

Plano 1 concluído na branch `refatoramento`. O contrato canônico, codec, repositório IndexedDB, serviço de aplicação, migração por cópia, backups, restauração, importação/exportação e integração das cenas foram implementados. O upgrade preserva `foundation/current`; saves legados e backups permanecem intactos no localStorage.

A validação automatizada final passou: `npm run typecheck`, `npm run test:unit`, `npm run build` e `npm run test:e2e`. Os testes de navegador validam migração, slots, backup, restauração, importação/exportação e preservação do legado; os testes unitários validam abort transacional. O HUD da fazenda informa o último salvamento e a cena avisa quando dados legados inválidos/futuros foram preservados.

`main` permanece intacta. Nenhuma chave legada foi removida e nenhuma mecânica de gameplay foi alterada.

## Regras visuais

A cena de quadrados/figuras da Etapa 0 continua sendo um harness técnico temporário. Plano 1 não introduz elementos visuais e não precisa de sprites. Cada tarefa futura com arte terá sprites individuais e validação visual própria.

## Roadmap

O Plano 1 trata exclusivamente do núcleo de estado e salvamento. A divergência documental entre ROADMAP-MESTRA e PLANO-REINICIO não altera este escopo.

---

## Histórico Etapa 0

A Etapa 0 foi concluída e aceita pelo usuário. O usuário confirmou que o deploy funcionou. `main` permanece preservada. O snapshot IndexedDB técnico da Etapa 0 não é o save completo e deverá continuar compatível durante a evolução do banco.
