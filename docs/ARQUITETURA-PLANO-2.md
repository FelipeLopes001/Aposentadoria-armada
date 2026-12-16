# Arquitetura do Plano 2 — Mundo, personagem e interface

**Status:** aprovada para implementação  
**Branch:** `refatoramento`  
**Decisão:** construir uma experiência jogável nova e modular. Código anterior é referência/auditoria, não fundação obrigatória.

## 1. Princípios

- A nova experiência não depende de `FarmScene`, `FoundationScene` ou dos adaptadores de input antigos.
- A cena Phaser coordena módulos; não concentra regras de personagem, mundo, interface, inventário e persistência.
- Regras e estado de gameplay ficam fora da cena sempre que não dependerem diretamente do ciclo de vida/renderização do Phaser.
- Persistência é acessada pelo `SaveService`; módulos de UI e mundo não abrem IndexedDB nem localStorage diretamente.
- Dados exibidos vêm do `GameState` e de definições reais. Não criar itens, quantidades, regras de pilha ou mecânicas por conveniência visual.
- O GDD é a autoridade de gameplay. Esta arquitetura define organização técnica, não altera regras de design.
- Arte original é o padrão; assets anteriores só podem ser reutilizados após inspeção de qualidade, licença/origem e adequação visual.

## 2. Estrutura proposta

A implementação será organizada por responsabilidade, com nomes finais ajustáveis durante a subtarefa 2.3 quando os tipos reais exigirem:

```text
src/
  application/
    game-session/          # carregar/criar sessão e coordenar estado
    save/                  # SaveService existente; sem acesso paralelo
  core/
    GameApplication.ts     # composição e ciclo de vida
    gameConfig.ts          # configuração Phaser e registro de cenas
  domain/
    player/                # estado, direção e regras puras do protagonista
    world/                 # limites, coordenadas e contratos do mundo
    inventory/             # consultas/ações sobre inventário persistido
    interaction/           # contratos e seleção contextual de alvos
    save/                  # GameState e codec existentes
  infrastructure/
    persistence/           # IndexedDB existente
  platform/
    input/                 # adaptadores desktop e touch novos
  scenes/
    BootScene.ts           # inicialização e transição
    WorldScene.ts          # composição da experiência jogável
    FoundationScene.ts     # harness legado de regressão, isolado
  world/
    farm/                  # definição e renderização do mapa inicial
    collision/             # construção dos corpos/colisores Phaser
  character/
    PlayerView.ts          # sprite, animações e corpo físico
    PlayerController.ts    # coordenação de movimento
  interaction/
    InteractionSystem.ts  # proximidade, alvo e comando contextual
  ui/
    hud/                   # HUD e apresentação de estado
    hotbar/                # barra rápida de nove posições
    inventory/             # painel de inventário
  data/
    # definições orientadas a dados, sem catálogo inventado no Plano 2
```

A árvore é um mapa de responsabilidades, não uma ordem para criar arquivos vazios. Cada módulo será criado junto da funcionalidade que o utiliza e dos testes correspondentes.

## 3. Responsabilidades

### GameApplication e BootScene
- Compor dependências de aplicação, Phaser e persistência.
- Garantir que a inicialização assíncrona do serviço de save seja tratada antes de depender de dados carregados.
- Encaminhar para a experiência jogável somente quando o estado inicial estiver disponível e validado.
- Não armazenar regras de gameplay.

### WorldScene
- Ser a raiz de composição da área jogável.
- Criar/destruir os módulos da área, conectar eventos e encaminhar lifecycle/update.
- Não conter lógica de inventário, desenho detalhado do HUD, regras de movimentação ou acesso direto ao banco.
- Não carregar sistemas de agricultura, crafting, cozinha, NPCs ou combate nesta etapa.

### Mundo e colisões
- Definição de mapa separada da renderização.
- Colisões construídas a partir de dados/objetos do mapa, com limites explícitos.
- Arte visual e geometria de colisão são camadas distintas; não usar retângulos de teste como cenário final.
- O mapa inicial deve representar apenas o espaço necessário para a experiência do Plano 2, sem inventar interações de etapas futuras.

### Personagem
- Separar estado/regras de movimento da representação Phaser.
- Controlador recebe intenção de movimento dos adaptadores de input.
- View controla sprite, animações e corpo físico.
- Movimento diagonal normalizado; direção e posição sincronizadas com o estado persistido.
- O protagonista deve usar arte original validada, não o atlas antigo por padrão.

### Input
- Adaptadores novos para teclado/desktop e toque/mobile.
- A camada de input produz intenções; não altera diretamente dados de save.
- UI aberta captura comandos pertinentes e impede propagação de movimento/atalhos.
- Remover listeners e pointers ao destruir a cena/módulo.

### Interação contextual
- Registro de alvos com identificador estável, alcance e ação declarada.
- Seleção do alvo mais apropriado conforme regras definidas na implementação e aprovadas pelo GDD.
- Indicador visual e acionamento por tecla/toque.
- Nesta etapa, suportar somente pontos de interação previstos no GDD e pertencentes ao escopo do Plano 2; não simular crafting, cama ou estações.

### UI
- HUD, barra rápida e inventário são módulos separados da cena.
- HUD apresenta somente os campos já existentes no estado.
- Barra rápida tem nove posições visuais conforme GDD, mas não cria ferramentas ou itens para preencher espaços vazios.
- Inventário consulta os itens realmente persistidos. Busca/categorias/filtros/favoritos/comparação não podem alterar quantidade nem criar conteúdo.
- Painéis precisam capturar foco/input e funcionar em desktop e touch.

### Persistência e estado
- `SaveService` é a única fronteira de leitura/escrita de slots nesta arquitetura.
- `GameState` existente é o contrato canônico; qualquer extensão requer migração/versionamento e testes próprios.
- Posição, direção, ferramenta selecionada e inventário devem ser sincronizados sem sobrescrever campos não relacionados.
- Não remover `foundation/current`, saves legados ou backups.

## 4. Política de reaproveitamento

| Elemento existente | Decisão | Motivo |
|---|---|---|
| `SaveService`, codec, repositório e `GameState` | Reaproveitar | Contrato de persistência validado no Plano 1; é a fonte de estado. |
| `GameApplication` | Adaptar | Composição útil, mas inicialização assíncrona precisa ser coordenada corretamente. |
| `gameConfig` | Adaptar | Configuração Phaser útil; registro de cenas será atualizado com cuidado. |
| `FoundationScene` | Preservar isolada | Harness de regressão da Etapa 0, não cena do jogo final. |
| `FarmScene` | Não reutilizar como base | Mistura sistemas de etapas futuras; consultar como referência de comportamento apenas. |
| `FoundationInputAdapter` | Não reutilizar por padrão | Acoplado ao harness; criar adaptadores de input próprios. |
| `WorldCollisionSystem` | Não reutilizar por padrão | Acoplamento específico ao sprite Arcade; desenhar contrato independente e testar. |
| `FarmMap` / `farm-atlas.svg` | Avaliar separadamente | Só reaproveitar se inspeção visual e estrutural confirmar adequação ao GDD e à nova direção de arte. |
| `SaveSystem` legado/localStorage | Preservar, não usar na nova experiência | Compatibilidade/migração; evitar segundo caminho de persistência. |

Nenhum arquivo legado será apagado como consequência desta decisão.

## 5. Fluxo de dados

1. A aplicação inicializa o `SaveService` e resolve o estado de jogo por meio do contrato já existente.
2. A sessão entrega um estado válido à `WorldScene`.
3. Input gera intenções; controlador aplica movimento; view atualiza sprite/corpo.
4. Mundo e colisão limitam movimento; interação contextual consulta alvos ativos.
5. HUD, hotbar e inventário recebem projeções do estado, sem se tornarem donos dos dados.
6. Alterações persistíveis são encaminhadas à camada de aplicação/`SaveService`, preservando campos não modificados.
7. Ao encerrar ou trocar de contexto, o fluxo de salvamento aguarda a operação e não descarta estado pendente.

O detalhe de quando salvar e a política de autosave já definida no Plano 1 devem ser respeitados; esta arquitetura não cria novos intervalos ou gatilhos.

## 6. Sequência de implementação

1. **2.3 Arte:** fechar desenho, escala, pivô, transparência, grade de animação e validar cada sprite.
2. **2.4 Personagem:** implementar view/controlador e testes de movimento/animação.
3. **2.5 Input:** teclado e touch com bloqueio de atalhos quando UI captura foco.
4. **2.6–2.7 Mundo:** mapa, câmera, limites e colisões em módulos separados.
5. **2.8 Interação:** contratos, proximidade, indicador e acionamento.
6. **2.9–2.11 UI:** HUD, hotbar e inventário com estado real.
7. **2.12–2.13 Integração:** responsividade, persistência, regressão, E2E, build e testes.

A ordem pode ser ajustada somente se uma dependência técnica comprovada exigir; atualizar o plano antes de executar a mudança.

## 7. Critérios técnicos de aceite da arquitetura

- A cena nova não importa `FarmScene` nem depende de seus campos privados.
- A cena técnica permanece disponível e seus testes continuam executáveis.
- A nova camada não escreve diretamente em IndexedDB/localStorage.
- Estado de save não é substituído por valores fixos ou dados de demonstração.
- Módulos podem ser testados isoladamente onde não dependam do Phaser.
- Listeners, timers, tweens, inputs e objetos são liberados no encerramento.
- Nenhuma mecânica fora do Plano 2 é ativada.
