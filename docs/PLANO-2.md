# Plano 2 — Personagem, mundo e interface

**Branch de trabalho:** `refatoramento`  
**Branch preservada:** `main`  
**Fonte de verdade de design:** `docs/GDD-APOSENTADORIA-ARMADA.md`  
**Sequência macro:** Etapa 0 — fundação técnica → Plano 1 — núcleo de estado e salvamento → **Plano 2 — personagem, mundo e interface** → Plano 3 — casa, bancada e fabricação → Plano 4 — cozinha e alimentação → Plano 5 — agricultura e vida rural.

## Objetivo

Transformar a fundação técnica em uma primeira experiência jogável de exploração no mundo da fazenda, com protagonista visualmente finalizado, movimentação, câmera, colisões, interação contextual e interface de jogo para desktop e dispositivos touch.

O Plano 2 entrega a camada de personagem/mundo/interface. Ele não antecipa os sistemas de crafting, cozinha, agricultura completa, animais, economia ou combate.

## Auditoria inicial — estado encontrado

- `GameApplication` compõe o Phaser, o `SaveService` e o repositório de persistência.
- `BootScene` inicia atualmente `FoundationScene`.
- `FoundationScene` é um ambiente técnico temporário: personagem retangular, obstáculos de teste, ponto de interação fictício e HUD de validação. Não é a apresentação final do jogo.
- `FarmScene` já contém um mapa de fazenda, personagem baseado em atlas, câmera seguindo o jogador, colisões, HUD, barra rápida, movimentação por teclado/toque e integração com `SaveService`. Entretanto, não é a cena inicial ativa e reúne sistemas de outras etapas; sua reutilização precisa ser seletiva, não uma ativação automática.
- `FoundationInputAdapter` implementa teclado, seleção numérica, tecla E e toque para mover, mas foi construído para a cena de teste.
- `WorldCollisionSystem` já oferece bloqueadores estáticos, mas está acoplado a `Phaser.Physics.Arcade.Sprite`.
- `GameState` já persiste posição, direção, vida, vigor, horário, dinheiro, ferramenta selecionada e inventário.
- `TOOLS` contém sete ferramentas iniciais. A especificação do GDD prevê barra rápida com nove posições.
- `items.ts` contém tipos de item/raridade/infusão, mas ainda não fornece um catálogo completo de itens para uma interface de inventário definitiva.
- A interface de inventário completa não foi encontrada na cena inicial técnica.
- Os testes E2E atuais validam a fundação técnica e a persistência; precisarão ser ampliados para a experiência jogável.

## Subtarefas e critérios

Legenda: `[ ]` não iniciada · `[~]` em andamento/validação · `[x]` concluída com evidência.

- [x] **2.1 — Auditoria de cenas, dados, controles, colisões, persistência e testes.** Resultado: inventário acima, com distinção entre código ativo, legado reutilizável e harness temporário.
- [ ] **2.2 — Projeto de integração da cena jogável.** Definir, a partir da auditoria, o caminho de migração entre `FoundationScene` e `FarmScene`, os limites de responsabilidade das cenas/sistemas e os dados que cada componente consome. Não ativar código legado sem revisão.
- [ ] **2.3 — Arte original do protagonista.** Criar e validar sprites individuais/spritesheet para as direções e animações de movimento necessárias. Referência de escala do GDD: personagem maior que tiles 32×32, faixa inicial de 48×64 a 64×80; validar leitura no mapa. Não usar retângulos ou placeholders como entrega final.
- [ ] **2.4 — Controlador e animações do personagem.** Integrar sprites, estados de repouso/movimento, orientação e transições coerentes com a direção do movimento; manter velocidade consistente e movimento diagonal normalizado.
- [ ] **2.5 — Controles desktop e touch.** Teclado WASD/setas, seleção de ferramenta por 1–9 e scroll quando aplicável; toque no mundo para deslocamento e alvos adequados em telas pequenas. Impedir que comandos de interface também movam o personagem.
- [ ] **2.6 — Câmera e limites do mundo.** Seguir o protagonista com enquadramento estável, respeitar limites do mapa e adaptar zoom/viewport sem esconder HUD ou áreas jogáveis.
- [ ] **2.7 — Colisões do mundo.** Bloquear passagem por obstáculos e limites sólidos; garantir que colisões não prendam o personagem nem permitam atravessar objetos. Usar colisores invisíveis quando apropriado, sem substituir a arte do cenário.
- [ ] **2.8 — Interação contextual.** Detectar alvos interativos próximos, indicar a ação disponível e aceitar teclado/toque. A infraestrutura será genérica, mas só serão ativadas interações já definidas no GDD e pertencentes ao Plano 2; esta etapa não implementa crafting, cozinha ou funcionamento interno da casa.
- [ ] **2.9 — HUD principal.** Exibir informações já existentes no estado do jogo, com leitura adequada em desktop/mobile: dia/estação/horário, vida, vigor e dinheiro. Não implementar avanço do relógio nesta etapa.
- [ ] **2.10 — Barra rápida.** Nove posições conforme GDD, seleção por teclado e toque, rolagem horizontal em mobile e indicação visual da seleção. Persistir a seleção pelo `SaveService`.
- [ ] **2.11 — Interface de inventário.** Exibir os itens realmente presentes no estado persistido; implementar categorias, busca, filtros, favoritos e comparação previstos no GDD. Não inventar itens, quantidades, receitas, fontes de obtenção ou regras de empilhamento. A organização de baús e armazenamento será integrada quando o sistema de casa/depósitos for desenvolvido.
- [ ] **2.12 — Responsividade e navegação por toque.** Validar retrato/paisagem, alvos touch, abertura/fechamento de painéis, foco/teclado e ausência de sobreposição com a área de jogo.
- [ ] **2.13 — Integração e validação final.** Testar o fluxo de entrada, movimento, colisão, interação, HUD, barra rápida, inventário, salvar/recarregar e voltar a jogar. Atualizar testes unitários/E2E, typecheck, build e checklist; registrar limitações de teste manual quando o ambiente não permitir.

## Limites explícitos do Plano 2

Não implementar nesta etapa:
- relógio avançando, calendário sazonal ou clima dinâmico;
- preparo de solo, plantio, irrigação, crescimento ou colheita;
- casa funcional, cama, livro de projetos, bancada, crafting, fogão ou cozinha;
- loja, compra/venda, contratos, NPCs ou economia;
- animais, criaturas, espíritos, domesticação ou pactos;
- combate, habilidades, invasões ou defesa;
- conteúdo de catálogo além do necessário para exibir os dados já existentes.

Esses sistemas permanecem nas etapas posteriores do GDD/Plano de Reinício.

## Regras de implementação e validação

1. Uma subtarefa por vez; não iniciar a seguinte enquanto a atual tiver falhas.
2. Antes de alterar código, conferir os tipos e fluxos reais e definir arquivos, dependências e testes da subtarefa.
3. Preservar `main`; trabalhar somente em `refatoramento`.
4. Não apagar o `SaveSystem` legado nem os dados/snapshots existentes. Usar o `SaveService` do Plano 1.
5. Não alterar regras de gameplay nem inventar conteúdo. A liberdade criativa se limita à arte original prevista no GDD.
6. Não marcar tarefa como concluída apenas porque compila ou mostra uma interface; validar o fluxo real e persistência.
7. Em testes/builds, acompanhar a execução até sucesso/falha. Corrigir falhas em ciclos limitados; se houver repetição sem diagnóstico confiável, parar e pedir a informação necessária.
8. Atualizar este checklist e `docs/TAREFA-ATIVA.md` com evidência real. Registrar alterações em `docs/CHANGELOG-IMPLEMENTACAO.md`.
9. Manter a cena técnica da Etapa 0 disponível para regressão até a cena jogável substituir seu papel com testes equivalentes.

## Critério de aceite do Plano 2

O jogador inicia numa área jogável com sprite original, move-se por teclado e touch, não atravessa obstáculos, é acompanhado pela câmera, consegue reconhecer e acionar interações contextuais previstas, visualiza HUD e barra rápida de nove posições, abre e navega pelo inventário, e mantém posição/direção/ferramenta/inventário persistidos após recarregar. A experiência funciona em desktop e mobile, com typecheck, build, testes unitários e E2E aprovados.

## Nota sobre documentos de roadmap

`PLANO-REINICIO.md` define a ordem macro vigente. `ROADMAP-MESTRA.md` contém decomposição funcional detalhada, mas possui numeração/ordem histórica divergente em relação ao Plano de Reinício; não deve ser usada para reordenar esta execução sem reconciliação explícita.
