# Tarefa ativa — Plano 2: personagem, mundo e interface

**Status:** implementação integrada de 2.4–2.13 em validação no CI; nenhum bloco novo será fechado sem evidência E2E/build. O atlas já foi publicado com sucesso.  
**Branch de trabalho:** `refatoramento`  
**Branch preservada:** `main`  
**Plano detalhado:** [PLANO-2.md](PLANO-2.md)  
**Direção de arte:** [DIRETOR-PROTAGONISTA.md](DIRETOR-PROTAGONISTA.md)  
**Arquitetura:** [ARQUITETURA-PLANO-2.md](ARQUITETURA-PLANO-2.md)

## Checklist

- [x] 2.1 — Auditoria de cenas, dados, controles, colisões, persistência e testes.
- [x] 2.2 — Projeto de integração da cena jogável; arquitetura nova modular aprovada.
- [x] 2.3 — Arte original do protagonista (aprovada visualmente; workflow 49722030520, QA ok=true, 0 erros e 29 avisos documentados).
- [x] 2.4 — Controlador e animações (atlas, idle/walk oito direções e persistência após reload aprovados).
- [x] 2.5 — Controles desktop e touch (E2E aprovado).
- [~] 2.6 — Câmera e limites do mundo (follow/zoom integrados; teste específico de viewport no limite em execução).
- [x] 2.7 — Colisões do mundo (E2E portão/cerca aprovado).
- [~] 2.8 — Interação contextual (sistema puro criado; sem ações de gameplay aprovadas no escopo atual).
- [x] 2.9 — HUD principal (E2E aprovado).
- [x] 2.10 — Barra rápida de nove posições (E2E e persistência aprovados).
- [~] 2.11 — Interface de inventário (quantidades do GameState, busca/categorias/favoritos de sessão; E2E pendente).
- [x] 2.12 — Responsividade e navegação por toque (E2E retrato/paisagem e toque emulado aprovados).
- [~] 2.13 — Integração e validação final (testes E2E criados; CI pendente).

## Evidência E2E
- [49726917853](https://github.com/FelipeLopes001/Aposentadoria-armada/actions/runs/49726917853): sucesso, 10/10 testes E2E, typecheck, unitários/persistência e build.
- [49726995951](https://github.com/FelipeLopes001/Aposentadoria-armada/actions/runs/49726995951): sucesso, incluindo persistência de posição após reload e carregamento do atlas com caminho relativo.
- [49726995951](https://github.com/FelipeLopes001/Aposentadoria-armada/actions/runs/49726995951): validação adicional de posição persistida e URL relativa do atlas em andamento.

## Implementação atual em validação

- Workflow SpriteKiln [49724214854](https://github.com/FelipeLopes001/Aposentadoria-armada/actions/runs/49724214854) concluiu com sucesso e publicou o atlas aprovado em `public/assets/characters/protagonist/`.
- Criados PlayerView/PlayerController, PlayerInputAdapter, FarmCollisionLayer, MainHud, Quickbar, InventoryPanel e InteractionSystem.
- Nova WorldScene é a experiência padrão; FoundationScene continua acessível em `?scene=foundation` para regressão.
- Testes E2E criados para cena, movimento, seleção de ferramenta, inventário, persistência, responsividade e passagem pelo portão. Os workflows de código ainda precisam terminar verdes.
- O cenário usa geometria temporária; arte final do ambiente ainda não foi gerada/aprovada.
- O sistema contextual está pronto como contrato/testável, mas nenhuma ação específica de objeto foi inventada: cabana, veículo, poço, correio e bancada dependem de sistemas posteriores.

## Evidências e decisões

- GameApplication compõe Phaser e SaveService; a inicialização assíncrona precisa ser coordenada antes de consumir o estado.
- GameState é a fonte canônica para posição/direção, vida, vigor, mundo, dinheiro, ferramenta selecionada e inventário.
- SaveService/codec/repositório do Plano 1 serão reaproveitados como fronteira de persistência.
- Nova WorldScene, novos módulos de personagem, input, mundo, colisão, interação e UI serão criados; não haverá dependência de FarmScene.
- FoundationScene permanece isolada para regressão. Nenhum arquivo legado ou save será apagado.
- A arquitetura detalhada, responsabilidades, fluxo de estado e matriz de reaproveitamento estão em ARQUITETURA-PLANO-2.md.

## Evidências recentes da subtarefa 2.3

- tools/sprite-studio/generate.py — wrapper de validação, geração de poses, renderização e verificação dos exports.
- requirements-sprites.txt — SpriteKiln 0.4.0 fixado.
- .github/workflows/generate-sprites.yml — geração manual isolada do build do jogo.
- docs/SPRITE-STUDIO.md — direção de arte e fluxo de QA.
- art/specs/README.md — estrutura das especificações autorais.
- spritekiln.toml — estilo global aprovado, densidade, câmera e destino de exportação.
- art/specs/characters/protagonist/protagonist.yaml — especificação final de revisão; exporta atlas com 112 frames de 64x64, oito direções e idle/walk.
- Workflow real [49717332437](https://github.com/FelipeLopes001/Aposentadoria-armada/actions/runs/49717332437) concluído com sucesso; artefato de teste continha PNG/JSON, previews, mapas auxiliares e QA.
- O usuário confirmou: aparência adulta, porte atlético moderado, cabelo castanho-escuro e rosto simples/sereno; adicionou olho esquerdo cego com cicatriz marcante atravessando a região, além de cicatrizes nos braços, peito e costas.
- O usuário definiu o traje cotidiano: jaquetinha jeans, camiseta com gola quadriculada, calça jeans, botas, chapéu de palha e talo de trigo na boca.
- O documento diretor foi aprovado; cinco iterações reais de SpriteKiln foram executadas e inspecionadas. A quinta (workflow 49722030520, sprite-output-11) terminou com QA ok=true, 0 erros e 29 avisos documentados. A inspeção confirmou leitura melhorada do rosto, olho cego, cicatriz e antebraços; a gola foi simplificada e posicionada na base do pescoço.

## Limites

Sem relógio avançando, agricultura, crafting, cozinha, economia, NPCs, animais, criaturas, espíritos, combate ou sistemas de etapas posteriores. Não alterar main, não remover saves legados e não introduzir regras fora do GDD.

## Próxima ação

Executar a primeira subtarefa de 2.4 conforme `PLANO-2.4-CONTROLADOR.md`. Não iniciar 2.5 até que controlador, sprite e animações passem nos critérios e testes.
