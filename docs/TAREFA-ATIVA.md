# Tarefa ativa — Plano 2: personagem, mundo e interface

**Status:** Plano 2.2 concluído; subtarefa 2.3 em andamento — pipeline real comprovada; protótipo aprovado com ressalvas; design final em Modo Diretor.  
**Branch de trabalho:** `refatoramento`  
**Branch preservada:** `main`  
**Plano detalhado:** [PLANO-2.md](PLANO-2.md)  
**Arquitetura:** [ARQUITETURA-PLANO-2.md](ARQUITETURA-PLANO-2.md)

## Checklist

- [x] 2.1 — Auditoria de cenas, dados, controles, colisões, persistência e testes.
- [x] 2.2 — Projeto de integração da cena jogável; arquitetura nova modular aprovada.
- [~] 2.3 — Arte original do protagonista (pipeline real validada; protótipo aprovado com ressalvas; revisão do design final pendente).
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
- Workflow real [49717332437](https://github.com/FelipeLopes001/Aposentadoria-armada/actions/runs/49717332437) concluído com sucesso; artefato `sprite-output-3` contém PNG/JSON, previews, mapas auxiliares e QA.
- Protótipo genérico foi visualmente aprovado como teste da ferramenta, com ressalvas registradas em [DIRETOR-PROTAGONISTA.md](DIRETOR-PROTAGONISTA.md). Não é arte final aprovada.

## Limites

Sem relógio avançando, agricultura, crafting, cozinha, economia, NPCs, animais, criaturas, espíritos, combate ou sistemas de etapas posteriores. Não alterar `main`, não remover saves legados e não introduzir regras fora do GDD.

## Próxima ação

Continuar somente a subtarefa 2.3: conduzir o briefing do Modo Diretor para fechar a aparência física e a base sem equipamento; depois projetar camadas equipáveis, aprovar o documento diretor e só então atualizar a spec e gerar nova arte.
