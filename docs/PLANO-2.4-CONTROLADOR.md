# Plano 2.4 — Controlador e animações do protagonista

**Branch:** `refatoramento`  
**Plano pai:** [PLANO-2.md](PLANO-2.md)  
**Arquitetura:** [ARQUITETURA-PLANO-2.md](ARQUITETURA-PLANO-2.md)  
**Arte aprovada:** [DIRETOR-PROTAGONISTA.md](DIRETOR-PROTAGONISTA.md)  
**Status:** planejamento registrado; execução incremental.

## Objetivo

Integrar o protagonista aprovado ao runtime e implementar uma base modular de movimento/animação que possa ser controlada futuramente pelos adaptadores desktop e touch, sem antecipar a subtarefa 2.5.

## Fonte de verdade e limites

- O GDD define que o protagonista era um herói experiente, mas as lesões comprometeram vigor, mobilidade e canalização de energia. Esta tarefa não cria penalidades, atributos ou regras novas.
- O estado persistido existente usa `player.x`, `player.y` e `player.facing` com quatro direções cardeais. Não alterar o formato do save nem adicionar campos.
- O atlas aprovado contém oito direções e animações `idle` (6 frames/direção) e `walk` (8 frames/direção), com frames de 64×64. A arte exportada é um atlas composto; não declarar camadas de equipamento dinâmicas.
- O movimento recebe uma intenção vetorial abstrata. Leitura de teclado, toque, teclas numéricas e comandos de interface pertencem à 2.5.
- Colisões, câmera, limites do mundo, velocidade definitiva, aceleração, corrida, stamina durante movimento e interações ficam fora desta tarefa, salvo valores já exigidos por contratos existentes. Não inventar balanceamento.

## Subtarefas

### 2.4.1 — Contrato puro de movimento e orientação <concluída>
- Definir tipos e funções independentes do Phaser para normalizar intenção vetorial, derivar orientação compatível com os oito setores visuais e decidir estado idle/walk.
- Preservar o contrato persistido de facing cardinal; a orientação visual diagonal não deve exigir migração de save.
- Testes unitários para vetor nulo, eixos, diagonais, normalização e transições idle/walk.
- Aceite: regras determinísticas, sem dependência de DOM/Phaser e sem alterar GameState.

### 2.4.2 — PlayerView e integração do atlas <em execução>
- Verificar e incorporar ao repositório o atlas PNG e metadados JSON exatos do artefato aprovado, preservando proveniência e licença.
- Implementar view Phaser responsável por carregar/exibir frames, pivô, escala e profundidade do protagonista.
- Não criar placeholders geométricos como sprite final; não ativar FarmScene.
- Aceite: protagonista aparece com arte aprovada, sem cortes, escala/pivô coerentes e assets carregados pelo pipeline normal.

### 2.4.3 — Animações idle/walk e orientação
- Registrar as 8 orientações e os 6/8 frames por direção a partir dos metadados reais do atlas.
- Reproduzir idle quando não há deslocamento e walk quando há deslocamento; transições sem reset/flash indevido.
- Aceite: todas as orientações e animações reproduzidas com frames corretos e ciclo estável.

### 2.4.4 — PlayerController e ciclo de atualização
- Conectar intenção abstrata ao movimento do corpo/sprite com velocidade configurável em uma única fonte, sem capturar input diretamente.
- Evitar drift quando a intenção é nula; atualizar orientação e animação de modo coerente; liberar listeners/recursos no shutdown.
- Aceite: controlador funciona isoladamente e integrado à cena, sem dependência de adaptadores da 2.5.

### 2.4.5 — Sincronização com GameState e regressão
- Inicializar posição/direção com o GameState carregado e publicar mudanças pelo fluxo de aplicação/SaveService já existente, sem escrita direta em IndexedDB/localStorage.
- Não chamar `save()` a cada frame; respeitar política de persistência existente e evitar sobrescrever campos não relacionados.
- Testes para projeção de posição/direção, preservação dos demais campos e lifecycle.
- Aceite: movimento não corrompe dados existentes e o estado reaparece corretamente após recarga no fluxo de sessão.

## Arquivos previstos

Criar módulos sob `src/domain/player/` e `src/character/`; adaptar `WorldScene` e composição de aplicação apenas quando os contratos reais forem conhecidos. Adicionar testes em `tests/unit/` e cobertura E2E mínima quando a cena jogável estiver conectada. Assets aprovados serão colocados sob `public/assets/characters/protagonist/` com metadados/versionamento.

## Dependências e riscos

- O artefato SpriteKiln é um atlas composto, não camadas independentes de roupa/equipamento. Equipamento modular permanece uma limitação explícita.
- O atlas está no artefato do workflow, não versionado em `public/`; confirmar o ZIP e seu conteúdo antes de integrar.
- Phaser Arcade e GameState têm contratos existentes; não misturar o controlador com leitura de teclado/toque nem alterar save schema.
- A aplicação atual inicia `SaveService.initialize()` sem aguardar. A integração não pode assumir estado carregado antes de confirmar o fluxo real de sessão.
- A escala de personagem (48 px de altura visual em frame 64 px) e pivô exportado devem ser verificados com o atlas real, não recalculados por suposição.

## Fora de escopo

Input desktop/touch (2.5), câmera/limites (2.6), colisões do mundo (2.7), interação (2.8), HUD (2.9), hotbar (2.10), inventário (2.11), responsividade (2.12), agricultura, combate, stamina dinâmica, animações de ataque, equipamentos/camadas runtime e alterações de save schema.

## Gate de conclusão

Todos os cinco blocos devem passar seus testes e revisão funcional. A 2.5 só começa após integração real do atlas, idle/walk nas oito direções, movimento controlado por intenção abstrata, estado persistido preservado e typecheck/testes/build/browser smoke aprovados.

## Evidência de 2.4.1 — 16/12/2026

- Commit de regras puras: `2e6aedf8fe43345b376429541e3a6bda24b2c7aa`.
- Commit de testes: `9cd03c66eb34d3d30aebbd86b167ba4e1ab83807`.
- Workflow `49723295385`: sucesso em TypeScript, testes unitários/persistência, build de produção e browser smoke test.
- Não há alteração do contrato `GameState` nem do schema de save.

## Pipeline de publicação do atlas — em validação

- Commit do workflow: `e7f527826f833bad7fd8a626f8a35137c7ec12f4`.
- Workflow `49723983069` deve copiar o atlas aprovado, JSON, mapas auxiliares e QA para `public/assets/characters/protagonist/` e versionar esses arquivos em `refatoramento`.
- A subtarefa 2.4.2 só será aceita após confirmar os arquivos publicados e testar seu carregamento real no Phaser.
