# Auditoria da Etapa 0 — estado real da branch refatoramento

**Data da auditoria:** 15/16 de dezembro de 2026  
**Branch auditada:** `refatoramento`  
**Commit-base auditado:** `e5ae5bbe67508502a2102b891c9f2c2dccbfe5c0`  
**Escopo:** inspeção estática do repositório, GDD v1.0, plano de reinício, roadmap, configuração, cenas, sistemas, dados, assets e automações. Nenhum código de gameplay foi alterado nesta auditoria.

## 1. Resultado executivo

O repositório contém uma aplicação web real e compilável: Vite, TypeScript, Phaser 4, cenas, física Arcade, asset atlas, dados e integração Capacitor. Isso não demonstra que a fundação esteja validada: o jogo atual é um protótipo que mistura apresentação, entrada, estado, persistência e regras em cenas grandes. Não há framework de testes web nem testes de contrato/integração/execução de navegador configurados.

A Etapa 0 pode avançar sem apagar o legado, mas a reconstrução da base executável depende de aprovação de decisões técnicas listadas na seção 7.

## 2. Inventário auditado

| Área | Arquivos | Evidência/estado encontrado |
|---|---|---|
| Aplicação web | `package.json`, `package-lock.json`, `index.html`, `vite.config.ts`, `tsconfig.json` | Projeto ESM com scripts dev/build/preview/typecheck; TypeScript strict; Vite; Phaser ^4.3.0; Capacitor ^9.2.0. |
| Bootstrap | `src/main.ts`, `src/scenes/BootScene.ts` | `main.ts` instancia Phaser diretamente, injeta CSS e registra quatro cenas. BootScene imediatamente inicia FarmScene. |
| Fazenda | `src/scenes/FarmScene.ts`, `src/world/FarmMap.ts` | Cena de aproximadamente 29 KB que centraliza mundo, câmera, player, colisão, HUD, teclado/toque, relógio, inventário, catálogo, ferramentas, veículo, agricultura, autosave e transições. Mapa estático em constantes. |
| Casa | `src/scenes/HouseInteriorScene.ts` | Cena de aproximadamente 16 KB com desenho, colisões, input, interações, sono, livro, UI DOM, crafting/cozinha, consumo e escrita/leitura do save. |
| Floresta | `src/scenes/ForestScene.ts` | Protótipo de região com coleta, slime e combate simples; estado de coleta trafega pelo Phaser Registry. |
| Persistência | `src/systems/SaveSystem.ts` | localStorage, slot padrão 1, backup de valor anterior, import/export e migração permissiva para versão 2. Não oferece listagem de slots, indicador de último save ou contrato de armazenamento assíncrono. |
| Colisão | `src/systems/WorldCollisionSystem.ts` | Adaptador Phaser Arcade para criar blockers e paredes; usado em fazenda e casa. |
| Catálogos | `src/data/items.ts`, `mobs.ts`, `plants.ts`, `recipes.ts`, `tools.ts` | Tipos e pequenas definições; há receitas iniciais e ferramentas, mas vários catálogos são apenas schemas sem conteúdo populado. |
| Visual | `public/assets/farm-atlas.svg`, `src/styles.css` | Atlas SVG único 512×512 com frames de 64×64; CSS global e painéis/quickbar responsivos. Não é um conjunto de spritesheets animados. |
| Android | `capacitor.config.ts`, `android/` | Wrapper Capacitor/Gradle e recursos nativos presentes. O GDD define navegador HTML5 como alvo de PC e mobile; Android nativo não é requisito para aceitar a fundação web. |
| CI / Pages | `.github/workflows/build.yml`, `deploy-pages.yml`, `prepare-android.yml` | Workflow de build executa npm install, typecheck, build e upload de dist. Workflow Pages faz npm ci, typecheck, build e deploy separado. |
| Documentação | `docs/GDD-APOSENTADORIA-ARMADA.md`, `PLANO-REINICIO.md`, `ROADMAP-MESTRA.md`, `TAREFA-ATIVA.md`, `ARQUITETURA-TECNICA.md`, changelog e documentos de sistemas | Existem divergências de ordem entre roadmap e plano de reinício; arquitetura técnica está marcada como proposta, não aprovada. |

## 3. Auditoria por responsabilidade

### 3.1 Bootstrap e ciclo de cenas
- `src/main.ts` contém composição/configuração do Phaser diretamente no ponto de entrada. Não há camada explícita de criação/destruição do jogo nem tratamento próprio para falha de inicialização.
- `BootScene` não carrega dependências nem prepara serviços: apenas troca para `FarmScene`.
- As cenas são registradas estaticamente no bootstrap. Transições usam pause/launch/resume/stop.
- `FarmScene` registra callbacks de resize, RESUME, SHUTDOWN e pointerdown. O listener de resize não aparece removido explicitamente no trecho auditado; o ciclo de vida precisa ser verificado e centralizado na reconstrução.
- Casa e floresta removem listeners de input em SHUTDOWN com `removeAllListeners`, uma limpeza ampla que merece revisão antes de reutilização.
- Não há cena neutra de fundação ou teste de bootstrap separada das mecânicas da fazenda.

### 3.2 Entrada, viewport e apresentação
- A fazenda e a casa oferecem teclado (WASD/setas) e movimento por toque/clique no mapa.
- O HUD da fazenda tem botões DOM grandes e barra horizontal responsiva; não há joystick virtual dedicado. Floresta e casa dependem principalmente de toque no mapa e teclado.
- `Phaser.Scale.RESIZE` está configurado e a fazenda ajusta zoom/HUD no resize. Não há tratamento explícito de orientação, safe areas além de `viewport-fit=cover`, nem teste automatizado de diferentes proporções.
- A apresentação e o input estão fortemente acoplados às cenas. Não há adaptador de entrada comum entre teclado e toque.

### 3.3 Estado e persistência
- Estado autoritativo está espalhado em propriedades de cenas (ex.: dia, horário, ferramentas, inventário, dinheiro, plantações e veículo).
- `SaveSystem` guarda um objeto de versão 2 no localStorage. A migração preenche valores ausentes e valida algumas estruturas superficiais, mas não valida profundamente todos os IDs/valores/relacionamentos.
- O backup é uma cópia simples do conteúdo anterior; `clear` remove o slot principal, mas não apresenta fluxo de recuperação/gestão.
- O save é acessado diretamente por FarmScene e HouseInteriorScene. Não há repositório injetado nem testes de migração.
- O GDD propõe IndexedDB e múltiplos slots, autosave, backup, export/import e validação/versionamento. A escolha de armazenamento e estratégia de migração deve ser aprovada antes de alterar saves existentes.

### 3.4 Mundo, colisões e dados
- `FarmMap.ts` fornece tamanho de tile, dimensões e coordenadas estáticas da fazenda/cabana/árvores.
- `WorldCollisionSystem` é código reutilizável como adaptador específico do Phaser, mas não é lógica de domínio.
- `items.ts`, `mobs.ts`, `plants.ts` descrevem tipos de conteúdo; não representam um catálogo de jogo completo.
- `recipes.ts` contém receitas concretas e regra de unlock simplificada; pertence a etapa de fabricação/cozinha, não à fundação.
- `tools.ts` contém sete ferramentas. Seu uso real é controlado diretamente pela FarmScene.

### 3.5 Android e automação
- Capacitor/Gradle está presente, mas não substitui a validação do navegador HTML5.
- O workflow `build.yml` usa `npm install`, enquanto Pages usa `npm ci`; para reprodutibilidade, a automação precisa convergir para instalação travada após aprovação.
- O workflow de Pages tem build e deploy em jobs separados; uma falha no deploy não significa que typecheck/build falharam.
- A execução de Actions previamente registrada mostrou build/upload aprovados e deploy Pages falho. Isso não é prova de execução funcional do jogo.

## 4. Classificação do legado (sem exclusões)

| Arquivo/área | Classificação | Justificativa e tratamento recomendado |
|---|---|---|
| `package.json`, lock, Vite e TS config | Reaproveitável com revisão | Base web já existe e declara stack coerente com a proposta do GDD. Não atualizar versões sem necessidade/decisão. |
| `src/main.ts` | Precisa refatoração | Bootstrap direto e acoplado ao conjunto de cenas atual. Preservar configuração útil; separar composição conforme arquitetura aprovada. |
| `BootScene.ts` | Precisa refatoração | Cena é apenas um redirecionamento para gameplay; não fornece bootstrap/estado de carregamento. |
| `FarmScene.ts` | Legado de referência; precisa decomposição antes de reutilizar | Mistura muitos domínios e não deve ser a base da fundação. Não apagar; migrar comportamentos em tarefas futuras com testes. |
| `HouseInteriorScene.ts` | Legado de referência; fora do escopo da Etapa 0 | Contém gameplay de sono, crafting e cozinha, além de UI/persistência. Não modificar nesta etapa. |
| `ForestScene.ts` | Legado de referência; fora do escopo da Etapa 0 | Protótipo de exploração/combate/coleta; não usar como cena de fundação. |
| `SaveSystem.ts` | Reaproveitável somente como legado/migração | Contém formato de save existente; não é contrato final do GDD. Preservar leitura/exportação e planejar migração sem perda. |
| `WorldCollisionSystem.ts` | Reaproveitável com teste | Adaptador Phaser pequeno e localizado. Validar lifecycle e colisão no navegador antes de aceitar. |
| `FarmMap.ts` | Reaproveitável como referência | Dados de mapa iniciais simples; mapa manual está alinhado ao GDD, mas dimensões/arte ainda são provisórias. |
| `data/items.ts`, `mobs.ts`, `plants.ts` | Reaproveitável como rascunho de tipos | Schemas úteis, mas ainda incompletos e sujeitos à modelagem aprovada. |
| `data/recipes.ts`, `tools.ts` | Fora do escopo da Etapa 0; preservar | Conteúdo e regras pertencem às etapas de crafting/cozinha/ferramentas. |
| `farm-atlas.svg` | Reaproveitável provisoriamente | Asset original presente, mas atlas estático e visualmente provisório; pode apoiar teste técnico, não é arte final aprovada. |
| `styles.css` | Reaproveitável com revisão | Estilos de viewport e componentes DOM úteis; separar estilos de gameplay conforme a arquitetura aprovada. |
| `android/`, Capacitor | Reaproveitável opcional | Manter como wrapper; não bloquear a fundação web nem assumir que precisa ser reconstruído agora. |
| workflows | Reaproveitável com revisão | Build existente; unificar instalação travada e adicionar testes aprovados. Pages requer configuração/diagnóstico separado. |
| documentos de arquitetura e roadmaps | Revisar consistência | Não representam decisões técnicas automaticamente; divergências precisam ser resolvidas pelo usuário. |

Nenhum arquivo foi classificado como seguramente descartável nesta auditoria. Não houve exclusão ou substituição.

## 5. Requisitos da fundação extraídos do GDD e plano de reinício

Pertencem à fundação, sem implementar mecânicas posteriores:
1. Aplicação 2D single-player em navegador HTML5, PC e mobile.
2. Stack proposta Phaser 4 + TypeScript + Vite; o GDD exige confirmar compatibilidade/desempenho antes de congelar dependências.
3. Cenas e transições com ciclo de vida consistente.
4. Mapa manual, câmera e colisões como infraestrutura de mundo.
5. Entrada de teclado e toque, com controles adequados às telas.
6. Resize/viewport e legibilidade em proporções desktop e mobile.
7. Base de estado/salvamento com validação e versionamento; GDD propõe IndexedDB, slots, autosave, backup, importação/exportação e recuperação. O plano de reinício pede salvar/recarregar na fundação, mas a lista de etapas separa o núcleo completo de save como etapa seguinte. O limite exato precisa ser alinhado.
8. Typecheck, build, testes e execução real em navegador; build isolado não é aceite.

Fora do escopo da Etapa 0: crafting, agricultura, cozinha, inventário completo, economia, combate, IA, criaturas, NPCs, progressão e conteúdo de regiões.

## 6. Inconsistências documentais detectadas

- `PLANO-REINICIO.md` coloca Etapa 0 como reconstrução da fundação e impede começar fases seguintes antes dela.
- `TAREFA-ATIVA.md` também define Etapa 0 como bloqueio.
- `ROADMAP-MESTRA.md` ainda chama a Fase 1 de casa/crafting/cozinha e a coloca como próxima etapa; a lista também contém uma Fase 0 de auditoria/arquitetura.
- O GDD, seção 21, lista fundação como primeiro marco e vida rural como segundo; crafting/cozinha aparece depois em construção/aprendizado.
- O changelog e STATUS ainda descrevem a Fase 1/crafting como etapa atual.
- Portanto, a ordem de produção está ambígua entre os documentos auxiliares. Nesta rodada, o pedido explícito do usuário para concluir o Plano/Etapa 0 foi seguido; a harmonização integral dos documentos deve ser confirmada antes de alterar a lista-mestra.

## 7. Decisões técnicas necessárias antes da implementação

### Recomendação para aprovação do usuário
1. **Stack:** manter Phaser 4 + TypeScript + Vite atuais, sem atualização de versões nesta etapa; medir compatibilidade e desempenho em navegador antes de congelar.
2. **Arquitetura:** adotar a proposta modular de `ARQUITETURA-TECNICA.md` como limites internos do mesmo projeto (core, domain, data, application, infrastructure, platform, presentation, ui, assets), sem monorepo e sem antecipar módulos de gameplay.
3. **Testes:** adicionar Vitest para unitários/integração e Playwright para smoke funcional no navegador. Os testes não devem depender de mecânicas de gameplay.
4. **Save:** planejar contrato de persistência com IndexedDB, conforme proposta do GDD, preservando importação do formato localStorage atual. Definir se a Etapa 0 implementa apenas um save mínimo de fundação ou se o contrato completo fica para a Etapa 1 do Plano de Reinício.
5. **Android:** manter Capacitor como wrapper opcional; aceitar a Etapa 0 pelo navegador, sem gerar APK como critério.

### Bloqueio atual
Não iniciar a reestruturação do bootstrap, inclusão de dependências, escolha do armazenamento, alteração de workflow ou migração de saves até o usuário aprovar/rejeitar as propostas acima. A implementação é técnica e depende de decisões explícitas.

## 8. Evidências e limites desta auditoria

- Arquivos e conteúdo foram inspecionados na branch `refatoramento` no commit indicado no cabeçalho.
- O inventário confirma código-fonte, configuração e automações existentes.
- O CI anterior confirma typecheck/build web naquele commit anterior específico; não confirma o comportamento visual ou interação.
- Esta auditoria é estática. Nenhum navegador real, dispositivo móvel, teste automatizado web ou build novo foi executado nesta rodada.
- Não houve alteração em código de jogo, dependências, assets ou branch `main`.


## 9. Resultado da implementação após aprovação

Após a aprovação do pacote técnico pelo usuário, a fundação foi implementada na branch `refatoramento`:

- Bootstrap e composição em `src/core/GameApplication.ts` e `src/core/gameConfig.ts`.
- `src/main.ts` gerencia o ciclo pagehide/pageshow; `BootScene` direciona para `FoundationScene`.
- `FoundationScene` é um ambiente técnico temporário para validar movimento, colisão, interação, seleção de ferramenta e persistência. Não é a implementação de gameplay da fazenda.
- Input extraído para `src/platform/input/FoundationInputAdapter.ts`.
- Contrato de snapshot e serviço de aplicação em `src/application/foundation/`.
- Repositório IndexedDB em `src/infrastructure/persistence/IndexedDbFoundationSaveRepository.ts`.
- Testes unitários Vitest e smoke Playwright desktop/mobile emulado.
- Workflows de build e Pages executam npm ci, typecheck, unitários, smoke de navegador e build; Pages tenta publicar somente depois dessas etapas.

### Resultado de validação

No commit `1245c4075b36ec0dff9d93c2a3075cc735f2a08c`, GitHub Actions run `49703306972` concluiu com sucesso:
- instalação com lockfile;
- typecheck;
- testes unitários;
- build de produção;
- smoke em Chromium desktop;
- smoke em viewport mobile com touch e resize/orientação emulada.

O run Pages `49702943721` passou por build, testes e upload do artefato, mas o job separado `deploy` falhou sem iniciar etapas. O workflow foi atualizado com `configure-pages@v5` e `upload-pages-artifact@v4`; novo resultado ainda pendente. O log de job não expôs a causa; a publicação do site não pode ser declarada como concluída.

### Limitações de aceite

- Nenhum aparelho físico foi testado; mobile foi emulado.
- A migração dos saves completos de localStorage para IndexedDB não foi executada. O sistema antigo e seus dados foram preservados, e a migração completa permanece na etapa de núcleo/saves.
- A divergência entre `ROADMAP-MESTRA.md` e `PLANO-REINICIO.md` continua registrada, sem alteração não autorizada.
- A Etapa 0 está implementada e validada automaticamente; o aceite final permanece parcial até resolver/aceitar as limitações externas.
