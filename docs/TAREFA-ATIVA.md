# Tarefa ativa — Plano 1.01: núcleo de estado e salvamento

**Status:** [~] contrato aprovado; estratégia de migração por cópia e matriz de testes documentadas como propostas; decisões operacionais pendentes.  
**Branch de trabalho:** refatoramento  
**Branch preservada:** main  
**Checklist detalhado:** [PLANO-1-01.md](PLANO-1-01.md)  
**Regra de execução:** uma subtarefa por vez; só marcar [x] após implementação e validação com evidência.

## Etapa atual

- [x] 1.01.1 — Inventário do salvamento existente.
- [x] 1.01.2 — Matriz de requisitos do GDD.
- [x] 1.01.3 — Contrato canônico aprovado pelo usuário.
- [~] 1.01.4 — Estratégia de migração por cópia e proteção documentada; aprovação operacional pendente.
- [~] 1.01.5 — Matriz de testes e critérios de aceite documentados; aprovação operacional pendente.
- [ ] 1.01.4 — Estratégia de migração e proteção dos saves legados.
- [ ] 1.01.5 — Critérios de teste e aceite.
- [ ] Implementação do núcleo: não iniciada; depende da aprovação das definições acima.

A auditoria confirmou o SaveSystem legado em localStorage (SaveData v2), escrita/leitura distribuída entre FarmScene e HouseInteriorScene e um snapshot IndexedDB técnico separado, criado na Etapa 0. O envelope versionado e o GameState foram aprovados. A estratégia de migração não destrutiva e a matriz de testes estão documentadas em docs/PLANO-1-01.md e aguardam confirmação dos parâmetros operacionais. Nenhum save foi alterado, convertido ou migrado.

## Regras visuais e de escopo

A cena com formas geométricas da Etapa 0 continua sendo apenas um harness técnico. Não é arte final. O Plano 1.01 trata exclusivamente de estado e persistência, portanto não requer sprites. Cada etapa que introduzir personagens, objetos, cenários, criaturas ou interfaces visuais terá assets próprios, produzidos e validados separadamente.

## Divergência documental registrada

O PLANO-REINICIO coloca Núcleo de jogo e salvamento como Etapa 1, conforme sequência anteriormente aprovada. ROADMAP-MESTRA ainda chama casa/fabricação/cozinha de Fase 1. A divergência não será resolvida por alteração silenciosa de escopo; o Plano 1.01 segue a sequência de núcleo/salvamento já definida e a harmonização global permanece pendente.

---

## Histórico — Etapa 0: fundação técnica

**Status geral:** [x] Etapa 0 concluída em código e validação automatizada; publicação GitHub Pages pendente de regra externa  
**Branch de trabalho:** `refatoramento`  
**Branch preservada:** `main`  
**Autoridade de funcionamento:** GDD v1.0 e documentos complementares  
**Regra de bloqueio:** nenhuma etapa de gameplay posterior começa antes do aceite integral desta Etapa 0.

## Objetivo

Entregar uma fundação mínima em navegador, com bootstrap, cena-base, viewport, entrada PC/toque, colisões e persistência técnica mínima. Nenhum sistema de gameplay de fases posteriores foi implementado.

## Plano de subtarefas e situação real

| Status | ID | Subtarefa | Evidência |
|---|---|---|---|
| [x] | 0.1 | Inventariar a branch | Inventário registrado em `docs/AUDITORIA-ETAPA-0.md`. |
| [x] | 0.2 | Auditar responsabilidades e acoplamentos | Auditoria estática completa registrada em `docs/AUDITORIA-ETAPA-0.md`. |
| [x] | 0.3 | Mapear requisitos de fundação do GDD | Requisitos de plataforma, cena, viewport, input, colisão e persistência-base registrados na auditoria. |
| [x] | 0.4 | Classificar o legado | Classificação por arquivo registrada; cenas e sistemas antigos foram preservados. |
| [x] | 0.5 | Registrar decisões técnicas | Aprovação do usuário registrada em `docs/DECISOES-ETAPA-0.md`. |
| [x] | 0.6 | Consolidar arquitetura aprovada | `docs/ARQUITETURA-TECNICA.md` atualizado como arquitetura aprovada, com camadas e implementação real. |
| [x] | 0.7 | Criar base de testes | Vitest e Playwright configurados; testes unitários e smoke desktop/mobile emulado executados. |
| [x] | 0.8 | Preparar inicialização mínima | Bootstrap centralizado e `FoundationScene` carregada sem depender da antiga fazenda. |
| [x] | 0.9 | Preparar viewport e input | Phaser Scale RESIZE, teclado, toque/clique, controles responsivos e limpeza de listeners; viewport retrato/paisagem emulado. |
| [x] | 0.10 | Validar e registrar evidências finais | Typecheck, unitários, build e smoke browser desktop/mobile emulado passaram; falha de publicação Pages foi isolada como questão de ambiente/regras, separada do aceite técnico. |

## Decisões técnicas aprovadas

1. Manter Phaser 4, TypeScript e Vite nas versões declaradas, sem atualização arbitrária.
2. Arquitetura modular em um único projeto.
3. Vitest para unitários/integração e Playwright para smoke no navegador.
4. IndexedDB como persistência-alvo, preservando os saves antigos em localStorage sem apagá-los; migração completa fica para a etapa de núcleo/saves.
5. Na Etapa 0, implementar apenas snapshot mínimo para salvar/carregar e provar o contrato. Slots completos, backup gerenciável e importação/exportação ficam para a etapa própria.
6. Capacitor permanece opcional; aceite técnico principal ocorre no navegador.

## Implementação entregue

- `src/core/GameApplication.ts`: raiz de composição e descarte do jogo.
- `src/core/gameConfig.ts`: configuração Phaser, cenas, física, DOM e escala responsiva.
- `src/main.ts`: bootstrap e ciclo pagehide/pageshow.
- `src/scenes/BootScene.ts`: inicia a cena técnica.
- `src/scenes/FoundationScene.ts`: ambiente de validação sem regras de gameplay.
- `src/platform/input/FoundationInputAdapter.ts`: teclado, seleção 1–9, interação E e toque/clique.
- `src/application/foundation/`: contrato de snapshot e serviço de persistência.
- `src/infrastructure/persistence/IndexedDbFoundationSaveRepository.ts`: implementação IndexedDB.
- `tests/unit/FoundationSaveRepository.test.ts`: vazio inicial e roundtrip de persistência.
- `tests/e2e/foundation.spec.ts`: movimento, ferramenta, interação, salvar/recarregar, viewport mobile, toque e resize/orientação.
- `vitest.config.ts`, `playwright.config.ts`, workflows CI e dependências de teste.

A cena de fundação é um harness técnico provisório: o ponto de interação e as ferramentas não implementam mecânicas reais. A cena antiga da fazenda, casa e floresta permanece no repositório, mas não é carregada pelo novo bootstrap. O `SaveSystem.ts` antigo não foi alterado e os saves localStorage não foram apagados.

## Validação e evidências

- Commit de código validado: `1245c4075b36ec0dff9d93c2a3075cc735f2a08c`.
- Run build/testes: `49703306972` — sucesso completo: npm ci, typecheck, testes unitários, build, Chromium e smoke desktop/mobile; inclui colisão estática e tecla E.
- Run Pages: `49703613722` — `configure-pages`, build, testes e upload do artefato passaram; job separado `deploy` falhou antes de iniciar etapas. A publicação continua bloqueada por configuração/regras do ambiente GitHub Pages, não pelo código.
- Lockfile sincronizado e workflows usam `npm ci`.
- Branch `main` não foi modificada.

## Pendência externa de publicação (não bloqueia o aceite técnico da Etapa 0)

1. **GitHub Pages:** job `deploy` falha sem iniciar etapas, embora `configure-pages`, build, testes e upload passem. O motivo exato não foi exposto nos logs disponíveis. A hipótese mais provável é uma regra de proteção do ambiente `github-pages` que permite somente a branch padrão. A documentação oficial informa que as regras de proteção do ambiente prevalecem sobre a origem da branch. Para publicar esta branch de teste, verificar Settings → Environments → `github-pages` → Deployment branches and tags e permitir `refatoramento`. Não mesclar em `main` sem autorização.
2. **Aparelho físico:** não foi executado teste em telefone/tablet real; Chromium com viewport, touch, retrato/paisagem e resize emulados passou. O aceite mobile da Etapa 0 usa essa validação automatizada; o teste físico pode ser feito posteriormente no dispositivo.
3. **Roadmap:** `ROADMAP-MESTRA.md` e documentos auxiliares ainda têm divergência na ordem de produção. Não foram alterados nesta tarefa; harmonizar antes de iniciar a próxima etapa.

## Limites respeitados

- Não foi implementado crafting, agricultura, cozinha, inventário completo, economia, combate, criaturas, NPCs ou progressão.
- Nenhuma regra de gameplay foi inventada.
- Nenhuma cena/sistema legado de gameplay foi apagado.
- `main` não foi modificada.
- Build, execução em browser, testes unitários e smoke tests foram tratados como evidências distintas.
- A cena de validação não deve ser confundida com a primeira versão jogável final.

## Próximo passo

A Etapa 0 está concluída tecnicamente. Se a publicação online for necessária para teste manual, ajustar a regra do ambiente `github-pages` para permitir `refatoramento` e repetir o deploy. A divergência documental do roadmap deve ser resolvida antes de iniciar a próxima fase. A branch `main` permanece preservada.
