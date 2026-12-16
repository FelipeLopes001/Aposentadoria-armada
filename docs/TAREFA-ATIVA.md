# Tarefa ativa — Plano 2: personagem, mundo e interface

**Status:** Plano 2.2 concluído; subtarefa 2.3 em andamento — pipeline de geração criada; falta especificação, renderização real e revisão visual do protagonista.  
**Branch de trabalho:** `refatoramento`  
**Branch preservada:** `main`  
**Plano detalhado:** [PLANO-2.md](PLANO-2.md)  
**Arquitetura:** [ARQUITETURA-PLANO-2.md](ARQUITETURA-PLANO-2.md)

## Checklist

- [x] 2.1 — Auditoria de cenas, dados, controles, colisões, persistência e testes.
- [x] 2.2 — Projeto de integração da cena jogável; arquitetura nova modular aprovada.
- [~] 2.3 — Arte original do protagonista (pipeline e primeira spec criadas; render real e revisão visual pendentes).
- [ ] 2.4 — Controlador e animações do personagem.
- [ ] 2.5 — Controles desktop e touch.
- [ ] 2.6 — Câmera e limites do mundo.
- [ ] 2.7 — Colisões do mundo.
- [ ] 2.8 — Interação contextual.
- [ ] 2.9 — HUD principal.
- [ ] 2.10 — Barra rápida de nove posições.
- [ ] 2.11 — Interface de inventário.
- [ ] 2.12 — Responsividade e navegação por toque.
- [ ] 2.13 — Integração e validação final.

## Evidências e decisões

- `GameApplication` compõe Phaser e `SaveService`; a inicialização assíncrona precisa ser coordenada antes de consumir o estado.
- `GameState` é a fonte canônica para posição/direção, vida, vigor, mundo, dinheiro, ferramenta selecionada e inventário.
- `SaveService`/codec/repositório do Plano 1 serão reaproveitados como fronteira de persistência.
- Nova `WorldScene`, novos módulos de personagem, input, mundo, colisão, interação e UI serão criados; não haverá dependência de `FarmScene`.
- `FoundationScene` permanece isolada para regressão. Nenhum arquivo legado ou save será apagado.
- A arquitetura detalhada, responsabilidades, fluxo de estado e matriz de reaproveitamento estão em [ARQUITETURA-PLANO-2.md](ARQUITETURA-PLANO-2.md).

## Evidências recentes da subtarefa 2.3

- `tools/sprite-studio/generate.py` — wrapper de validação, geração de poses, renderização e verificação dos exports.
- `requirements-sprites.txt` — SpriteKiln 0.4.0 fixado.
- `.github/workflows/generate-sprites.yml` — geração manual isolada do build do jogo.
- `docs/SPRITE-STUDIO.md` — direção de arte e fluxo de QA.
- `art/specs/README.md` — estrutura das especificações autorais.
- `spritekiln.toml` — estilo global aprovado, densidade, câmera e destino de exportação.
- `art/specs/characters/protagonist/protagonist.yaml` — primeira interpretação visual de trabalho do protagonista; ainda não aprovada.
- Teste local com CLI simulada: sintaxe Python e sequência validate/pose/render/PNG+JSON passaram. SpriteKiln real ainda não foi instalado ou executado; não há sprite novo aprovado nesta etapa.

## Limites

Sem relógio avançando, agricultura, crafting, cozinha, economia, NPCs, animais, criaturas, espíritos, combate ou sistemas de etapas posteriores. Não alterar `main`, não remover saves legados e não introduzir regras fora do GDD.

## Próxima ação

Continuar somente a subtarefa 2.3: instalar/executar SpriteKiln real, validar a configuração e a spec do protagonista, gerar a pose de oito direções, revisar a imagem e corrigir a arte antes de renderizar animações ou integrar qualquer código de personagem.
