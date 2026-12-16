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

Legenda: `[ ]` não iniciada · `[~]` em andamento/validação · `[x]` concluída com evidência.

- [x] **2.1 — Auditoria de cenas, dados, controles, colisões, persistência e testes.** Inventário documentado acima.
- [x] **2.2 — Projeto de integração da cena jogável.** Arquitetura nova aprovada e registrada em `docs/ARQUITETURA-PLANO-2.md`; limites de responsabilidade, política de reaproveitamento, fluxo de estado e estratégia de migração definidos.
- [x] **2.3 — Arte original do protagonista.** Geração final SpriteKiln aprovada visualmente pelo usuário em 16/12/2026; QA sem erros; arte aceita para integração.
- [~] **2.4 — Controlador e animações do personagem.** Estados de repouso/movimento, orientação e transições coerentes; movimento diagonal normalizado.
- [ ] **2.5 — Controles desktop e touch.** WASD/setas, teclas 1–9 e scroll quando aplicável; toque no mundo para deslocamento; comandos de interface não podem mover o personagem.
- [ ] **2.6 — Câmera e limites do mundo.** Seguir o protagonista, respeitar limites e adaptar zoom/viewport sem esconder HUD ou áreas jogáveis.
- [ ] **2.7 — Colisões do mundo.** Bloquear obstáculos e limites sólidos sem prender o personagem nem permitir atravessamentos; colisores invisíveis quando apropriado.
- [ ] **2.8 — Interação contextual.** Detectar alvos próximos, indicar ação disponível e aceitar teclado/toque. Ativar apenas interações definidas no GDD e pertencentes ao Plano 2.
- [ ] **2.9 — HUD principal.** Exibir dados já existentes: dia/estação/horário, vida, vigor e dinheiro. Não implementar avanço do relógio.
- [ ] **2.10 — Barra rápida.** Nove posições, seleção por teclado/toque, rolagem em mobile e indicação visual; persistir seleção pelo `SaveService`.
- [ ] **2.11 — Interface de inventário.** Exibir somente itens realmente presentes no estado persistido; categorias, busca, filtros, favoritos e comparação previstos no GDD. Não inventar catálogo, quantidades, receitas, fontes de obtenção ou regras de empilhamento.
- [ ] **2.12 — Responsividade e navegação por toque.** Validar retrato/paisagem, alvos touch, painéis, foco/teclado e área jogável.
- [ ] **2.13 — Integração e validação final.** Fluxo de entrada, movimento, colisão, interação, HUD, barra rápida, inventário, salvar/recarregar; testes unitários/E2E, typecheck e build.

### Andamento da subtarefa 2.3 — geração completa; aguardando aprovação visual

- Criado `tools/sprite-studio/generate.py`, wrapper determinístico que valida a especificação, renderiza poses, exporta atlas e metadados e verifica os arquivos de saída.
- Criado `requirements-sprites.txt` com SpriteKiln `0.4.0` fixado, sem adicionar dependências ao runtime do jogo.
- Criado workflow manual `.github/workflows/generate-sprites.yml`, isolado do build normal, para gerar e publicar artefatos.
- Criado `docs/SPRITE-STUDIO.md` com direção de arte, processo de produção e QA; `art/specs/README.md` define a organização das especificações.
- Execução real do SpriteKiln 0.4.0 concluída com sucesso no workflow [49717332437](https://github.com/FelipeLopes001/Aposentadoria-armada/actions/runs/49717332437); artefato `sprite-output-3` contém atlas PNG/JSON, previews idle/walk/attack, normal/emissive maps e QA.
- Direção visual global aprovada pelo usuário e registrada em `spritekiln.toml`.
- O protótipo foi aprovado com ressalvas: base visual boa, mas deve ser simplificado, sem equipamento/acessórios embutidos, e preparado para armaduras em camadas independentes. A aparência final ainda será definida no [Modo Diretor](DIRETOR-PROTAGONISTA.md).
- A spec atual permanece um protótipo técnico genérico; não deve ser considerada design final nem ser integrada ao jogo.
- O usuário confirmou aparência adulta, porte atlético moderado, cabelo castanho-escuro e rosto simples/sereno; acrescentou olho esquerdo cego com cicatriz marcante e outras cicatrizes nos braços, peito e costas.
- O usuário definiu o traje cotidiano: jaquetinha jeans, camiseta com gola quadriculada, calça jeans, botas, chapéu de palha e talo de trigo na boca.
- O usuário aprovou o documento diretor em 16/12/2026.
- A especificação YAML inicial foi refeita: corpo-base com cicatrizes, camiseta, painéis e mangas da jaqueta jeans, calça, botas, chapéu e trigo; olho esquerdo opaco/cego e cicatriz facial foram associados a peças dedicadas.
- A especificação preserva as oito direções e as animações idle/walk herdadas; remove espada, casaco genérico, cinto e ataque do template.
- Workflow 49720855001 concluiu a geração técnica e publicou o artefato sprite-output-7 (PNG/JSON, mapas, previews idle/walk e QA). A inspeção encontrou chapéu cobrindo o rosto e QA com dois cortes no topo durante walk/n, além de avisos de legibilidade em direções laterais/traseiras.
- Segunda geração (workflow 49721158704, artefato sprite-output-8) concluiu com QA ok=true, 0 erros e 24 avisos; o chapéu passou a revelar o rosto e eliminou os cortes de topo. Inspeção ampliada ainda apontou leitura insuficiente das cicatrizes de antebraço e do padrão quadriculado da gola.
- Terceira geração (workflow 49721484549, artefato sprite-output-9) concluiu com QA ok=true, zero erros e avisos esperados de oclusão/margem. Inspeção ampliada mostrou que a gola quadriculada estava baixa demais e a cicatriz do antebraço ainda discreta.
- Quarta geração (workflow 49721755898, artefato sprite-output-10) concluiu com QA ok=true e zero erros; gola está na base do pescoço, e marcas de antebraço estão presentes. Inspeção ampliada identificou contraste insuficiente nas cicatrizes, que podiam parecer highlights.
- Quinta geração concluída no workflow 49722030520; artefato sprite-output-11. QA: ok=true, zero erros e 29 avisos documentados (margens de 1 px e oclusão/baixa contagem de pixels em direções onde os detalhes ficam parcialmente ocultos).
- Inspeção visual confirmou o chapéu menor e inclinado, olho esquerdo cego e cicatriz facial mais legíveis nas vistas frontais, cicatrizes dos antebraços com maior contraste e gola quadriculada simplificada na base do pescoço.
- Exportação: atlas 512x1024 RGBA, JSON com 112 frames de 64x64, oito direções, idle (6 quadros/direção) e walk (8 quadros/direção), normal/emissive maps, contact sheets e GIFs.
- Build 49722030569 passou TypeScript, testes unitários/persistência, build de produção e browser smoke test. Não houve integração do sprite no jogo. A subtarefa 2.3 aguarda aprovação visual do usuário; após o aceite, iniciar 2.4.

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
