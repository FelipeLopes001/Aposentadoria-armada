# Arquitetura técnica — Aposentadoria Armada

**Estado:** proposta para a Etapa 0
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