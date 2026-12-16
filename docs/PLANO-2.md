> **REINÍCIO GLOBAL — 16/12/2026:** Plano suspenso pela decisão de criar a engine própria em Rust (novo Plano 0). Checklists reiniciados como não iniciados. Conteúdo preservado como histórico/referência; nenhuma entrega anterior conta como concluída na nova execução. Não executar até replanejamento sob a nova numeração.

# Plano 2 — Personagem, mundo e interface

**Branch de trabalho:** `refatoramento`  
**Branch preservada:** `main`  
**Fonte de verdade de design:** `docs/GDD-APOSENTADORIA-ARMADA.md`  
**Arquitetura aprovada:** nova implementação modular, priorizando código e arte originais; reaproveitamento apenas após avaliação técnica.

## Objetivo

Entregar a primeira experiência jogável de exploração no mundo da fazenda: protagonista original, movimentação, câmera, colisões, interação contextual, HUD, barra rápida e inventário para desktop e mobile.

O Plano 2 não antecipa crafting, cozinha, agricultura completa, animais, economia, combate ou outros sistemas de etapas posteriores.

## Auditoria inicial — estado encontrado

- `GameApplication` compõe Phaser, `SaveService` e repositórios.
- `BootScene` inicia atualmente `FoundationScene`, que é um harness técnico com formas temporárias, obstáculos de teste e interação fictícia.
- `FarmScene` reúne mapa, personagem atlas, câmera, colisões, HUD, barra rápida, toque e persistência, mas também agrega sistemas de etapas futuras.
- `FoundationInputAdapter` foi criado para o harness técnico; `WorldCollisionSystem` está acoplado a `Phaser.Physics.Arcade.Sprite`.
- `GameState` já persiste posição/direção, vida, vigor, mundo, dinheiro, ferramenta selecionada e inventário.
- `TOOLS` contém sete ferramentas; o GDD prevê barra rápida com nove posições.
- O catálogo atual de itens não é suficiente para presumir uma interface definitiva com novos itens ou regras.
- Os testes E2E atuais cobrem a fundação e persistência, não a experiência final do Plano 2.

## Subtarefas e critérios

Legenda: `[ ]` não iniciada · `[ ]` em andamento/validação · `[ ]` concluída com evidência.

- [ ] **2.1 — Auditoria de cenas, dados, controles, colisões, persistência e testes.** Inventário documentado acima.
- [ ] **2.2 — Projeto de integração da cena jogável.** Arquitetura nova aprovada e registrada em `docs/ARQUITETURA-PLANO-2.md`; limites de responsabilidade, política de reaproveitamento, fluxo de estado e estratégia de migração definidos.
- [ ] **2.3 — Arte original do protagonista.** Geração final SpriteKiln aprovada visualmente pelo usuário em 16/12/2026; QA sem erros; arte aceita para integração.
- [ ] **2.4 — Controlador e animações do personagem.** Atlas publicado; 16 animações e PlayerController integrados; E2E confirmou idle/walk cardinal/diagonal e persistência de posição/ferramenta após recarga.
- [ ] **2.5 — Controles desktop e touch.** Teclado, clique/toque, E/I, teclas numéricas e scroll integrados; E2E aprovado.
- [ ] **2.6 — Câmera e limites do mundo.** Bounds X/Y baseados em FarmMap, follow e zoom responsivo; E2E verifica limites e separação HUD/barra em retrato/paisagem.
- [ ] **2.7 — Colisões do mundo.** Camada independente integrada; E2E confirmou passagem pelo portão e bloqueio pela cerca leste.
- [ ] **2.8 — Interação contextual.** Contrato puro de registro/seleção por proximidade e testes unitários criados. Não há alvo/ação funcional especificado pelo GDD que pertença ao Plano 2; não serão inventadas ações de cabana, bancada, veículo ou correio.
- [ ] **2.9 — HUD principal.** Dados do GameState e status de salvamento apresentados; E2E validou os dados do HUD.
- [ ] **2.10 — Barra rápida.** Nove slots, sete ferramentas existentes, seleção por teclado/clique/scroll e persistência de selectedTool; E2E validado.
- [ ] **2.11 — Interface de inventário.** Painel lista apenas quantidades reais do GameState; busca, categorias e favoritos temporários validados por E2E. Comparação de atributos permanece bloqueada pela ausência de catálogo com atributos reais.
- [ ] **2.12 — Responsividade e navegação por toque.** HUD/barra/inventário responsivos, toque para caminhar e captura de input ao abrir painel; E2E desktop/mobile emulado aprovado. Aparelho físico ainda não testado.
- [ ] **2.13 — Integração e validação final.** Nova cena renderiza 14 atlases do ambiente; E2E cobre movimento, HUD, hotbar, inventário, persistência, viewport, portão e câmera. Falta fechar bloqueios de conteúdo e regressão final.

### Fechamento da subtarefa 2.3 — aprovada em 16/12/2026

- O usuário aprovou a quinta geração SpriteKiln (workflow 49722030520, artefato sprite-output-11); a aprovação fecha o gate visual.
- Arte aprovada: atlas 512x1024 RGBA, 112 frames 64x64, oito direções, idle (6 quadros/direção) e walk (8 quadros/direção), com mapas normal/emissive e metadados.
- QA da geração aprovada: ok=true, zero erros e 29 avisos documentados (margens mínimas e detalhes ocluídos/pequenos em direções específicas).
- A arte é um atlas composto; o projeto não declara camadas de equipamento dinâmicas. A possibilidade de armadura modular continua uma melhoria separada, não entregue nesta subtarefa.
- O artefato aprovado foi baixado e inspecionado novamente durante a 2.4: PNGs e JSON presentes; o JSON declara 112 frames e tags para idle/walk nas oito direções.

### Andamento da subtarefa 2.4 — controlador e animações

- Plano detalhado criado em `docs/PLANO-2.4-CONTROLADOR.md`, com cinco subtarefas, limites e critérios de aceite.
- **2.4.1 concluída:** módulo puro `src/domain/player/PlayerMotion.ts` e testes `tests/unit/PlayerMotion.test.ts`; cobre normalização, vetores inválidos, oito orientações, projeção cardinal compatível com save antigo e estados idle/walk.
- Evidência real: workflow [49723295385](https://github.com/FelipeLopes001/Aposentadoria-armada/actions/runs/49723295385) passou TypeScript, testes unitários/persistência, build de produção e browser smoke test.
- Velocidade de referência de 142 px/s foi identificada na antiga `FarmScene`; será tratada como valor herdado de referência e centralizada, não duplicada. A lógica de leitura de input dessa cena não será reutilizada.
- Para integrar o asset aprovado sem cópia manual, o workflow Sprite Studio foi ajustado para publicar PNG, JSON, mapas auxiliares e QA em `public/assets/characters/protagonist/` na branch `refatoramento`. Workflow [49723983069](https://github.com/FelipeLopes001/Aposentadoria-armada/actions/runs/49723983069) está em execução; a publicação ainda não é considerada concluída.
- O build/deploy disparado pelo ajuste do pipeline também está em execução (runs 49723983057 e 49723983082).
- Próximo passo: confirmar a publicação real dos arquivos; então criar PlayerView, animações e PlayerController usando os metadados reais. A 2.5 permanece bloqueada até o aceite completo da 2.4.



### Implementação integrada — rodada atual (16/12/2026)

- Publicação do atlas aprovada confirmada no workflow [49724214854](https://github.com/FelipeLopes001/Aposentadoria-armada/actions/runs/49724214854), conclusão success; PNG, JSON, normal/emissive maps e QA existem em `public/assets/characters/protagonist/`.
- Criados `PlayerView` e `PlayerController`; o atlas real fornece os nomes de frames para idle/walk nas oito direções (16 animações), sem presumir frames inexistentes.
- `BootScene` carrega/migra o slot 1 via `SaveService` antes de iniciar `WorldScene`; `GameState` e versão do save não foram alterados. A rota `?scene=foundation` mantém a regressão do harness.
- Criado `PlayerInputAdapter` para teclado, clique/toque, atalhos, interação e rolagem; interface DOM é ignorada pela movimentação.
- Câmera usa as dimensões reais de `FarmMap.ts`; zoom reage ao resize. `FarmCollisionLayer` mantém colisores invisíveis e destrói handles no shutdown.
- HUD, barra de nove slots e painel de inventário foram separados em módulos. Os dois slots sem ferramenta permanecem vazios; inventário não cria itens/quantidades e favoritos não alteram o save.
- Criado `InteractionSystem` puro com seleção por alcance e desempate determinístico. O GDD não descreve ação contextual jogável do escopo do Plano 2; os objetos conhecidos pertencem a sistemas futuros. A implementação não deve fingir entrada na cabana, crafting, uso do veículo ou correio.
- Testes E2E adicionados para a nova cena, hotbar/inventário, persistência de seleção, responsividade e passagem pelo portão. Ainda aguardam execução verde no CI; nenhum desses itens está marcado como concluído.
- O cenário atual ainda usa geometria temporária para o terreno; a arte final do ambiente não foi gerada/aprovada. Isso permanece um gate visual antes do aceite integral do Plano 2.



### Produção de arte aprovada — 16/12/2026
- Documento [DIRETOR-FAZENDA-INICIAL.md](DIRETOR-FAZENDA-INICIAL.md) aprovado pelo usuário.
- Specs em `art/specs/environment/`: grass_tile, grass_variant, dirt_path, fence_section, gate_section, cabin_body, cabin_roof, farm_tree, pine_tree, apple_tree, farm_well, farm_mailbox, farm_workbench e farm_pickup.
- Workflow [49808147075](https://github.com/FelipeLopes001/Aposentadoria-armada/actions/runs/49808147075) executa geração em lote. Nenhum sprite será copiado para o runtime até inspeção visual e QA dos outputs.

## Evidência E2E aprovada — 16/12/2026
- Workflow [49726917853](https://github.com/FelipeLopes001/Aposentadoria-armada/actions/runs/49726917853) terminou com sucesso: typecheck, testes unitários/persistência, build de produção e **10/10 testes E2E**.
- Workflow [49726995951](https://github.com/FelipeLopes001/Aposentadoria-armada/actions/runs/49726995951) também terminou com sucesso após adicionar persistência de posição após reload e carregar atlas por caminho relativo ao deployment base.
- Coberturas: harness FoundationScene, persistência do Plano 1, movimento e animações cardinal/diagonal, portão e cerca, HUD, inventário, bloqueio de atalhos com campo de texto focado, seleção/persistência da ferramenta e viewport retrato/paisagem com toque.
- Workflow posterior [49726995951](https://github.com/FelipeLopes001/Aposentadoria-armada/actions/runs/49726995951) está em validação para incluir teste adicional de posição do jogador persistida após recarga e caminho relativo do atlas para deploy em subpath.
- A evidência 10/10 não fecha o Plano 2: interação sem alvo de gameplay definido, comparação de atributos sem catálogo, arte final do ambiente e validação final continuam pendentes.

## Limites explícitos do Plano 2

Não implementar relógio avançando, calendário/clima dinâmico, agricultura, casa funcional, cama, livro de projetos, bancada/crafting, cozinha, lojas/economia, NPCs, animais, criaturas, espíritos, combate, habilidades, invasões ou defesa. Esses sistemas permanecem nas etapas posteriores.

## Regras de implementação e validação

A skill obrigatória do projeto está em [Modo Diretor + Planejamento](../.agents/skills/director-mode/SKILL.md). Aplicá-la antes de qualquer nova tarefa ou asset.

1. Uma subtarefa por vez; não iniciar a seguinte enquanto a atual tiver falhas.
2. Antes de alterar código, conferir tipos/fluxos reais e definir arquivos, dependências e testes.
3. Trabalhar somente em `refatoramento`; preservar `main`.
4. Não apagar o `SaveSystem` legado nem dados/snapshots. Usar o `SaveService` do Plano 1 como fronteira de persistência.
5. Criar novo por padrão. Reaproveitar código legado somente quando a revisão demonstrar qualidade, isolamento e compatibilidade; documentar cada decisão.
6. Não alterar regras de gameplay nem inventar conteúdo. A liberdade criativa se limita à arte original prevista no GDD.
7. Não marcar tarefa como concluída apenas porque compila ou mostra uma interface; validar comportamento e persistência.
8. Acompanhar testes/builds até sucesso/falha, corrigindo em ciclos limitados; parar e pedir informação se não houver diagnóstico confiável.
9. Atualizar checklist e `docs/TAREFA-ATIVA.md` com evidências. Registrar alterações em `docs/CHANGELOG-IMPLEMENTACAO.md`.
10. Manter o harness técnico da Etapa 0 disponível para regressão até a nova experiência cobrir seus testes.

## Critério de aceite do Plano 2

O jogador inicia numa área jogável com sprite original, move-se por teclado e touch, não atravessa obstáculos, é acompanhado pela câmera, reconhece e aciona interações contextuais previstas, visualiza HUD e barra rápida de nove posições, navega pelo inventário e mantém estado persistido após recarregar. A experiência funciona em desktop e mobile, com typecheck, build, testes unitários e E2E aprovados.

## Nota sobre roadmaps

`PLANO-REINICIO.md` define a ordem macro vigente. `ROADMAP-MESTRA.md` contém decomposição funcional detalhada, mas tem numeração/ordem histórica divergente; não deve reordenar a execução sem reconciliação explícita.


## Tarefa de correções da fazenda — 2.C

Plano detalhado: [PLANO-2-CORRECOES-FAZENDA.md](PLANO-2-CORRECOES-FAZENDA.md).

- [ ] **2.C — Correções visuais, colisões e ambientação.** Planejada em 16/12/2026 após validação visual no navegador; subtarefas 2.C1–2.C6. A execução será sequencial e cada item só será fechado com evidência.
- Animais domésticos continuam fora do Plano 2 conforme limites explícitos; serão tratados no plano de manejo animal/vida da fazenda.
