# Arquitetura técnica — Aposentadoria Armada

**Estado:** aprovada pelo usuário em 16/12/2026; base da Etapa 0 implementada e validada em CI
**Branch:** refatoramento
**Fonte de design:** GDD v1.0 e documentos complementares

## Princípios
- O GDD define comportamento e regras; a arquitetura organiza sua implementação.
- Regras de domínio não dependem de Phaser, DOM ou armazenamento.
- Cenas apresentam o mundo e encaminham comandos; não são donas das regras.
- Dados de conteúdo usam IDs estáveis e definições orientadas a dados.
- Sistemas se comunicam por contratos explícitos e eventos tipados.
- Persistência é infraestrutura e recebe estado serializável validado.
- PC e mobile compartilham comandos; adaptadores de entrada variam por dispositivo.
- Nenhuma migração remove comportamento antes de existir teste ou equivalência documentada.

## Camadas e responsabilidades
| Camada | Responsabilidade | Limite |
|---|---|---|
| core | bootstrap, ciclo, configuração, composição e eventos | sem regras específicas de cultivo/crafting |
| domain | entidades, tipos, invariantes e regras puras | sem Phaser, DOM ou APIs de armazenamento |
| data | catálogos e definições de itens, receitas, plantas, criaturas e ferramentas | sem estado mutável da sessão |
| application | casos de uso, comandos, consultas e orquestração | sem renderização ou acesso direto ao navegador |
| infrastructure | persistência, migrações, backup e adaptadores externos | sem decisões de apresentação |
| platform | input, viewport e ciclo de página | sem regras de jogo |
| presentation | cenas, câmera, renderizadores e animações | sem regras de negócio |
| ui | HUD, inventários, painéis, menus e componentes | sem persistência direta |
| assets | mapas, atlas, sprites, áudio, fontes e metadados | sem lógica de domínio |

## Organização-alvo
```text
src/
  core/
  domain/ (shared, player, world, inventory, time, farming, crafting, cooking, economy, combat)
  application/ (commands, queries, ports)
  data/ (catalog, definitions)
  infrastructure/ (persistence, migrations, backup)
  platform/ (input, viewport)
  presentation/ (scenes, world, entities, camera)
  ui/ (hud, menus, panels, components)
  assets/ (maps, atlases, sprites, audio, fonts)
tests/ (unit, integration, smoke)
```
Diretórios de domínio serão criados conforme cada tarefa começar. A árvore define limites, não autoriza antecipar conteúdo de fases futuras. A decisão é manter módulos internos em um único projeto Vite/TypeScript; não há evidência que justifique monorepo.

## Direção das dependências
- presentation e ui chamam casos de uso de application.
- application depende de contratos e regras de domain.
- domain não importa Phaser, HTML, CSS, Vite, Capacitor ou armazenamento.
- infrastructure implementa contratos de persistência.
- platform traduz teclado e toque em comandos abstratos.
- core compõe implementações e inicia o ciclo.

## Contratos essenciais
- Comando: ação solicitada; recebe entrada validável e retorna resultado explícito.
- Consulta: leitura sem alterar estado.
- Resultado: sucesso ou falha tipada; falhas não consomem recursos nem alteram estado parcialmente.
- Evento: fato ocorrido após mudança válida; não substitui casos de uso.
- Repositório de save: carregar, gravar, listar slots, criar backup, importar e exportar estado versionado.
- Input: adaptadores físicos produzem os mesmos comandos de jogo.
- Cena: possui ciclo de vida e descarte de recursos/listeners; não mantém cópia autoritativa paralela do estado.

## Estado e persistência
O estado de sessão deve ser serializável, versionado e validado na entrada e saída da persistência. A implementação atual em localStorage é legado a auditar, não o contrato definitivo. A migração futura para IndexedDB deve preservar saves existentes, criar backup antes de migrações destrutivas, validar dados e permitir recuperação. Slots, autosave, importação/exportação e indicação do último salvamento seguem o GDD.

## Cenas, viewport e input
As cenas Phaser serão adaptadores de apresentação. A composição registra serviços e casos de uso; cenas recebem dependências explicitamente. Transições definem criação, pausa, retomada e descarte. Um serviço de viewport tratará resize e orientação. Adaptadores de teclado e toque convertem eventos físicos em ações abstratas; o domínio não conhece o dispositivo.

## Testes e validação
- Unitários: regras puras, validações, receitas, inventário, tempo e migrações.
- Integração: casos de uso com repositórios em memória e contratos de sistemas.
- Smoke: bootstrap, registro de cenas, carregamento e renderização inicial.
- Funcionais: fluxos jogáveis em navegador desktop e viewport/touch mobile.
- Qualidade: typecheck, build de produção e testes automatizados no CI.
Build aprovado não substitui teste de execução real. Limitações devem ser registradas sem marcar aceite indevido.

## Auditoria inicial
- src/main.ts instancia Phaser diretamente e registra as cenas.
- FarmScene concentra lógica de mundo, input, HUD, interação e parte do estado.
- HouseInteriorScene monta painéis DOM e também contém receitas, validação/consumo e persistência.
- SaveSystem usa localStorage, slot padrão único e backup simples; migra dados para versão 2, mas não implementa o contrato completo do GDD.
- src/data/recipes.ts separa algumas definições, mas tipos e regras ainda estão acoplados ao fluxo da cena.
- WorldCollisionSystem é adaptador Phaser e deve permanecer fora do domínio.
- package.json declara Phaser 4.3.0, TypeScript ~5.9.3 e Vite ^7.2.2.
- A configuração não declara framework nem scripts de testes.
- Android/Capacitor existe; o alvo primário do GDD é navegador HTML5 e a integração nativa não deve ditar o domínio.

## Sequência de adoção
1. Fechar auditoria de dependências, build, ciclo de cena e execução.
2. Criar contratos de domínio/aplicação e testes-base sem migrar gameplay em massa.
3. Reconstruir bootstrap, viewport, input e cena-base.
4. Migrar módulos existentes somente após responsabilidade e testes claros.
5. Validar desktop e mobile antes de encerrar a Etapa 0.

A arquitetura será revista quando implementação e testes demonstrarem necessidade real. Não serão criadas abstrações ou módulos de conteúdo por antecipação.

## Implementação aprovada da fundação — Etapa 0

A estrutura abaixo foi criada sem migrar nem excluir as cenas de gameplay antigas:

| Responsabilidade | Implementação atual | Observação |
|---|---|---|
| Composição/bootstrap | `src/core/GameApplication.ts`, `src/core/gameConfig.ts`, `src/main.ts` | A raiz compõe serviços e cria Phaser; o serviço é disponibilizado à cena durante `preBoot`. |
| Inicialização | `src/scenes/BootScene.ts` | Direciona para a cena técnica da fundação, não para a antiga fazenda. |
| Cena de validação | `src/scenes/FoundationScene.ts` | Ambiente técnico temporário para validar movimento, colisão, interação, seleção de ferramenta e persistência. Não representa gameplay final nem introduz regras de jogo. |
| Input de plataforma | `src/platform/input/FoundationInputAdapter.ts` | Converte WASD/setas, teclas 1–9/E e toque/clique no mapa em dados de entrada comuns. Remove listeners no shutdown. |
| Aplicação | `src/application/foundation/FoundationPersistenceService.ts`, `FoundationSnapshot.ts` | Define o contrato mínimo e encaminha salvar/carregar para um repositório injetado. |
| Persistência | `src/infrastructure/persistence/IndexedDbFoundationSaveRepository.ts` | Snapshot técnico versionado no IndexedDB. Não substitui ainda o save completo do jogo. |
| Interface técnica | `src/styles.css` e DOM HUD da cena | Botões grandes e responsivos para interação, salvar/carregar e selecionar ferramentas durante validação. |
| Testes | `tests/unit`, `tests/e2e`, `vitest.config.ts`, `playwright.config.ts` | Teste unitário do repositório e smoke de navegador desktop/mobile emulado. |

### Limites explícitos da implementação atual
- A cena é um harness de validação: personagem, ponto de interação e ferramentas são elementos técnicos provisórios, sem efeitos de gameplay.
- O save IndexedDB armazena somente um snapshot mínimo de posição/ferramenta para comprovar persistência. Slots, backup, exportação/importação e migração completa permanecem para a etapa de núcleo/saves.
- O `SaveSystem.ts` antigo e seus dados em localStorage foram preservados sem alteração; nenhum dado legado foi apagado ou convertido nesta etapa.
- A execução mobile validada é em Chromium com viewport/touch emulado; nenhum aparelho físico foi testado nesta rodada.
- O workflow de build, typecheck, testes unitários, smoke desktop/mobile e build de produção passou. O job separado de deploy do GitHub Pages falhou antes de executar etapas mesmo após `actions/configure-pages@v5` e `upload-pages-artifact@v4`; run mais recente `49703613722` confirmou que configuração, build, testes e upload passam. A hipótese mais provável é proteção do ambiente `github-pages` que não permite a branch `refatoramento`. Isso não invalida o resultado de build/testes, mas impede confirmar publicação do site.

### Evidência de validação
- Commit testado: `1245c4075b36ec0dff9d93c2a3075cc735f2a08c`.
- GitHub Actions build: `49703306972` — concluído com sucesso.
- GitHub Actions Pages: `49702943721` — build, testes e upload do artefato passaram; job `deploy` falhou sem iniciar etapas.
- Testes de navegador cobrem movimento por teclado, toque, seleção de ferramenta, feedback de interação por botão e tecla E, colisão com obstáculos estáticos, salvar/recarregar em IndexedDB, HUD responsivo e redimensionamento/orientação emulada.

A próxima etapa de produção só deve começar após registrar o aceite das limitações externas (aparelho físico e publicação Pages) e resolver a divergência documental do roadmap sem alterar a ordem por suposição.
