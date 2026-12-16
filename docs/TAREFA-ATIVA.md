# Tarefa ativa — Etapa 0: fundação técnica

**Status geral:** [~] implementação e validação automatizada concluídas; aceite final depende de limitações externas registradas  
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
| [~] | 0.10 | Validar e registrar evidências finais | Typecheck, unitários, build e smoke browser passaram; publicação Pages e teste em aparelho físico não foram confirmados. |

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
- Run Pages anterior: `49702943721` — build, testes e upload passaram; job separado `deploy` falhou antes de iniciar etapas. Workflow foi atualizado com `actions/configure-pages@v5` e `upload-pages-artifact@v4`; novo deploy ainda será verificado.
- Lockfile sincronizado e workflows usam `npm ci`.
- Branch `main` não foi modificada.

## Pendências que impedem marcar 0.10 como aceite integral

1. **GitHub Pages:** job `deploy` falha sem iniciar etapas, embora build, testes e upload passem. O motivo exato não foi exposto nos logs disponíveis. É necessário verificar no GitHub a configuração do Pages e as regras de implantação do ambiente `github-pages`, especialmente se a branch `refatoramento` está autorizada a publicar. Não mesclar em `main` sem autorização.
2. **Aparelho físico:** a validação mobile foi feita em Chromium com viewport e touch emulados; falta teste em telefone/tablet real. A limitação está documentada, mas ainda não foi explicitamente aceita pelo usuário.
3. **Roadmap:** `ROADMAP-MESTRA.md` e documentos auxiliares ainda têm divergência na ordem de produção. Não foram alterados nesta tarefa; harmonizar antes de iniciar a próxima etapa.

## Limites respeitados

- Não foi implementado crafting, agricultura, cozinha, inventário completo, economia, combate, criaturas, NPCs ou progressão.
- Nenhuma regra de gameplay foi inventada.
- Nenhuma cena/sistema legado de gameplay foi apagado.
- `main` não foi modificada.
- Build, execução em browser, testes unitários e smoke tests foram tratados como evidências distintas.
- A cena de validação não deve ser confundida com a primeira versão jogável final.

## Próximo passo

Resolver/aceitar as limitações externas acima e então fechar formalmente a Etapa 0. Nenhuma fase de gameplay deve começar antes disso.
