# Registro de implementação — Aposentadoria Armada

## 16 de dezembro de 2026 — Etapa 0: fundação técnica

### Implementado
- Centralizado o bootstrap em `GameApplication` e `gameConfig`; o ponto de entrada passou a gerenciar criação, descarte e retorno de page cache.
- `BootScene` agora inicia `FoundationScene`, uma cena técnica neutra. As cenas antigas de fazenda, casa e floresta continuam preservadas, fora do bootstrap inicial.
- Configurada escala Phaser `RESIZE`, física Arcade, limites de mundo e colisões estáticas no ambiente de validação.
- Criado adaptador de input para WASD/setas, teclas numéricas 1–9, interação E e toque/clique para mover.
- Criado serviço de aplicação e repositório IndexedDB com snapshot mínimo versionado para provar salvar/carregar.
- Criada interface técnica responsiva de validação, sem implementar efeitos de gameplay.
- Configurados Vitest, fake-indexeddb e Playwright; workflows agora usam `npm ci`, typecheck, testes unitários, build e smoke browser.
- Lockfile sincronizado com as dependências de teste.

### Testes executados
- Vitest: repositório sem snapshot retorna vazio; snapshot versionado salva e carrega corretamente.
- Playwright desktop: bootstrap, movimento por teclado, seleção numérica, resposta de interação, salvar, recarregar e carregar snapshot.
- Playwright mobile emulado: HUD dentro do viewport, movimento por toque, seleção de ferramenta, resize e orientação retrato/paisagem.
- GitHub Actions run `49703306972` no commit `1245c4075b36ec0dff9d93c2a3075cc735f2a08c`: typecheck, testes unitários, build e smoke desktop/mobile aprovados; smoke também valida colisão estática e tecla E.
- GitHub Pages run `49703613722`: configuração, build, testes e upload do artefato aprovados; job separado de deploy falhou antes de executar etapas. A hipótese mais provável é restrição de branch no ambiente `github-pages`.

### Limitações e pendências
- O teste mobile foi emulado em Chromium; aparelho físico ainda não testado.
- A publicação Pages não foi confirmada. O job deploy falha antes de iniciar passos, embora o artefato seja gerado. Investigar configuração/regras do ambiente `github-pages` e permissão da branch `refatoramento`.
- O save IndexedDB é apenas o snapshot técnico da fundação. O `SaveSystem.ts` antigo e dados localStorage foram preservados; migração completa, slots e backups ficam para a etapa de núcleo/saves.
- Nenhuma mecânica de gameplay posterior foi implementada.

### Commits principais desta etapa
- Auditoria e decisões: `0e1a08a`, `dcbf87b`, `3b803d9` (registro de aprovação).
- Bootstrap, cena e persistência: commits sequenciais na branch `refatoramento`.
- Testes e CI: commits sequenciais; lockfile sincronizado pelo workflow.
- Último commit de código validado: `1245c4075b36ec0dff9d93c2a3075cc735f2a08c`.

---

## 15/16 de dezembro de 2026 — Primeira entrega da Fase 1 (em validação)

### Implementado nesta rodada
- Criado `src/data/recipes.ts` com receitas de crafting e cozinha orientadas a dados.
- Interior da casa agora possui uma bancada de crafting identificada, separada da mesa comum.
- Bancada abre uma interface com grade 3×3, receitas, ingredientes, quantidades e resultado.
- Receitas iniciais: tábua, peça de cerca e baú simples.
- Fogão abre uma interface de cozinha com receitas iniciais: refeição simples e sopa de ervas.
- Livro de receitas/projetos acessível ao lado da cama.
- Ingredientes só são consumidos depois da validação; resultados entram no inventário compartilhado.
- Refeições podem ser consumidas e recuperam saúde/vigor.
- Corrigido o salvamento da fazenda que antes sobrescrevia inventário e dinheiro com valores fixos. Agora esses dados são preservados do estado carregado.
- Adicionados estilos responsivos aos painéis de crafting e cozinha.

### Commits desta entrega
- `dbd4b96` — dados das receitas iniciais.
- `54ca608` — primeira implementação das estações da casa (commit intermediário com falha de formatação, corrigida em commit posterior).
- `03cc38e` — correção de formatação do código da cena.
- `77bfac0` — preservação de inventário/dinheiro no save.
- `fe9af20` — livro ao lado da cama e consumo de refeições.
- `5b4a4d1` — estilos finais dos botões de cozinha.

### Validação
- Build anterior ao último ajuste: TypeScript e build aprovados no run `49693797573`.
- Build do commit atual `5b4a4d1`: aguardando resultado do GitHub Actions.
- Teste real no navegador/desktop e em toque: ainda não executado; portanto, os itens permanecem `[~]` no roadmap e não estão marcados como concluídos.
- Próximo passo: aguardar build atual, corrigir qualquer erro, testar entrada/interação/fabricação/cozinha/consumo/sono/saída e persistência; só então fechar esta etapa.


## 16 de dezembro de 2026 — Plano 1: auditoria inicial do núcleo e salvamento

### Auditoria realizada
- Inspecionado o SaveSystem legado: SaveData versão 2, localStorage, operações de leitura/escrita/importação/exportação/limpeza e backup simples do valor anterior.
- Identificados os pontos de acesso direto: FarmScene e HouseInteriorScene.
- Identificado que o snapshot IndexedDB da Etapa 0 é um contrato técnico mínimo separado, não o save completo do jogo.
- Mapeados os requisitos explícitos do GDD: múltiplos slots, autosave, backup manual, exportação/importação, validação/versionamento, resistência a fechamento inesperado e indicação do último salvamento.

### Resultado
- Criado docs/PLANO-1.md com checklist granular, evidências, limites e decisões pendentes.
- Atualizado docs/TAREFA-ATIVA.md para acompanhar o Plano 1.
- Atualizado o status da Etapa 1 em docs/PLANO-REINICIO.md.
- Nenhum código de gameplay ou save foi modificado; nenhum dado legado foi gravado, convertido ou apagado.
- Não foram gerados sprites porque esta tarefa é exclusivamente de persistência e não possui conteúdo visual.

### Próximo bloqueio
Definir e aprovar o contrato canônico do estado e a estratégia de migração antes de implementar o repositório definitivo. A quantidade de slots, os gatilhos do autosave e a política de backups não foram presumidos.


## 16 de dezembro de 2026 — Plano 2.2: arquitetura nova da experiência jogável

### Decisão aprovada pelo usuário
- Reconstruir a experiência priorizando autenticidade e implementação nova, com reaproveitamento seletivo apenas do que demonstrar qualidade.
- Criar uma nova `WorldScene` modular, independente da `FarmScene`.
- Preservar `FoundationScene` isolada como harness de regressão; não apagar cenas, código legado ou saves.

### Arquitetura registrada
- Criado `docs/ARQUITETURA-PLANO-2.md` com princípios, responsabilidades, estrutura proposta, fluxo de estado, política de reaproveitamento e critérios técnicos.
- Reaproveitar `SaveService`, codec, repositório e `GameState` do Plano 1 como fronteira canônica de persistência.
- Adaptar `GameApplication` e `gameConfig` para compor a nova cena e coordenar inicialização assíncrona.
- Criar módulos novos para personagem, input, mundo, colisões, interação, HUD, barra rápida e inventário.
- Não usar `FarmScene` como base; ela permanece apenas como referência auditável. Não reutilizar automaticamente `FoundationInputAdapter` ou `WorldCollisionSystem`.
- Mapa e atlas antigos só serão reaproveitados após inspeção visual/estrutural independente.

### Atualização de acompanhamento
- Marcadas 2.1 e 2.2 como concluídas documentalmente; nenhuma implementação de gameplay foi iniciada nesta subtarefa.
- Próxima subtarefa: 2.3 — arte original do protagonista.
- Nenhum código de runtime, asset binário, save ou configuração de produção foi alterado nesta entrega.
- Nenhum teste/build foi declarado ou necessário para esta mudança exclusivamente documental; a validação desta subtarefa é a revisão dos documentos e consistência do checklist.



## 16 de dezembro de 2026 — Plano 2.3: primeira versão da pipeline Sprite Studio

### Pesquisa e decisão técnica
- Avaliadas abordagens de pixel art procedural por composição 2D, renderização 3D procedural e exportação de sprite sheets.
- Selecionado SpriteKiln 0.4.0 como motor inicial: especificações declarativas, rig, materiais, iluminação consistente, renderização multi-direcional, pixelização e QA. A ferramenta é externa e isolada do runtime; o código/documentação são MIT, enquanto assets de demonstração têm licenças separadas.
- Adotados princípios complementares de pipeline em estágios (td2d) e rig/peças com paleta e iluminação compartilhadas (PixelForge), sem copiar código ou arte.

### Implementado
- `tools/sprite-studio/generate.py`: wrapper para validate, pose, render/export e verificação dos artefatos PNG/JSON.
- `requirements-sprites.txt`: dependência SpriteKiln 0.4.0 fixada.
- `.github/workflows/generate-sprites.yml`: workflow manual isolado do build principal, com artefatos de geração.
- `docs/SPRITE-STUDIO.md`: arquitetura, direção de arte, fluxo de QA e política de licenças.
- `art/specs/README.md`: organização das especificações autorais.

### Validação e limitações
- `python -m py_compile` aprovado no wrapper.
- Teste funcional do wrapper aprovado com CLI simulada: validate → pose → render/export → checagem de PNG e JSON.
- A instalação/execução do SpriteKiln real não pôde ser feita neste ambiente por indisponibilidade de rede no terminal.
- A especificação YAML autoral do protagonista ainda não foi criada; nenhuma imagem foi gerada/aprovada e nenhum asset foi integrado ao jogo.
- Subtarefa 2.3 permanece em andamento; o checklist não foi marcado como concluído.


## 16 de dezembro de 2026 — Plano 2.3: primeira especificação do protagonista aprovada e submetida à geração

### Direção aprovada
- O usuário aprovou o documento diretor do protagonista: aparência adulta, cabelo castanho-escuro, porte atlético moderado, olho esquerdo cego com cicatriz facial marcante, outras cicatrizes nos braços/peito/costas e roupa de fazendeiro com jaqueta jeans, camiseta de gola quadriculada, calça jeans, botas, chapéu de palha e trigo na boca.
- As cicatrizes do tronco foram modeladas na base corporal para que as roupas possam ocultá-las; mangas foram pensadas com antebraços expostos para mostrar cicatrizes de braço.

### Especificação
- Substituída a interpretação antiga de roupa verde/cinto por materiais autorais de pele, camisa, denim, couro, palha, trigo, padrão quadriculado e cicatriz.
- Removidos espada, casaco genérico, cinto e animação de ataque do template; preservados repouso/caminhada e oito direções.
- Partes de roupa e acessórios foram separadas como peças na spec. A exportação atual é um atlas composto; a separação real em camadas de runtime ainda precisa de validação/etapa própria antes de afirmar troca dinâmica de equipamentos.

### Validação pendente
- O commit da especificação aciona o workflow Generate pixel-art sprites via evento push.
- Ainda não há evidência de validação/render concluídos nem inspeção do PNG/JSON; portanto 2.3 permanece em andamento e nenhum asset foi integrado.
- Próximo: acompanhar workflow, corrigir erros de spec, inspecionar pose/atlas/QA em escala nativa e escala de jogo, iterar e pedir aceite visual.


### Iteração visual 1 — revisão do artefato sprite-output-7
- Geração técnica aprovada pelo workflow 49720855001; arquivos exportados e inspecionados em escala ampliada.
- A pose de frente mostrou que a aba do chapéu escondia olhos e cicatriz. O QA confirmou dois cortes no topo em caminhada norte (quadros 2 e 6) e margens mínimas de 1 px em algumas vistas.
- A cicatriz facial e o olho esquerdo estavam abaixo do limiar de destaque em direções nas quais o rosto fica parcialmente oculto; isso é esperado em vistas traseiras, mas a leitura frontal precisa melhorar.
- A spec foi ajustada para aba menor e mais inclinada para cima, copa um pouco mais baixa e cicatriz mais espessa. O alvo de QA do cabelo foi removido porque o chapéu o oclui intencionalmente no traje cotidiano.
- Próxima validação: novo workflow, verificar se o rosto está legível em s/sw e se não há cortes de chapéu em walk/n; inspecionar o padrão da gola e a leitura da roupa.


### Iteração visual 2 — artefato sprite-output-8
- Workflow 49721158704 concluiu com sucesso; QA reportou ok=true, zero erros e 24 avisos. Os avisos remanescentes são margens de 1 px em algumas poses e ocultação esperada do olho/cicatriz/trigo em direções em que o rosto não está voltado para a câmera.
- A inspeção ampliada confirmou melhor leitura do rosto, do olho esquerdo opaco e do chapéu; os cortes de topo desapareceram.
- A inspeção ampliada também revelou que a cicatriz do antebraço e o padrão quadriculado da gola ainda não estavam suficientemente visíveis. Nova iteração reposiciona a cicatriz para o frame do pulso e separa dois tons de quadrícula na gola.


### Iteração visual 3 — artefato sprite-output-9
- Workflow 49721484549 concluiu com sucesso; QA ok=true, zero erros. Os avisos remanescentes são margens de 1 px e oclusão esperada em vistas que não mostram o rosto/antebraço.
- A inspeção ampliada mostrou que o padrão da gola ainda parecia um patch central no peito, não uma gola quadriculada; a cicatriz do antebraço permanecia sutil.
- Quarta iteração: deslocar e reduzir os quadrados da gola para a base do pescoço e reforçar as cicatrizes no antebraço em duas marcas curtas.


### Iteração visual 4 — artefato sprite-output-10
- Workflow 49721755898 concluiu com sucesso; QA ok=true, zero erros.
- A gola quadriculada foi movida e reduzida para a base do pescoço; a inspeção mostra um colarinho discreto, em vez do patch maior no centro do peito.
- As cicatrizes do antebraço aparecem na camada corporal, mas o tom claro escolhido ainda se confundia com reflexos de luz. A cicatriz facial também merece contraste maior.
- Quinta iteração: escurecer a rampa de cicatriz (face e braços) para destacar as marcas sem recorrer a ferida aberta ou gore.


## 16 de dezembro de 2026 — Plano 2.3: geração do protagonista pronta para aprovação visual

- Quinta geração Sprite Studio/SpriteKiln: workflow 49722030520, artefato sprite-output-11.
- QA: ok=true, 0 erros e 29 avisos documentados; avisos remanescentes são margens de 1 px e oclusão/baixa contagem em direções onde detalhes ficam naturalmente escondidos.
- Exportação: atlas PNG 512x1024 RGBA, JSON com 112 frames de 64x64, oito direções, idle (6 quadros/direção), walk (8 quadros/direção), normal map, emissive map, contact sheets e GIFs.
- Inspeção: chapéu ajustado para revelar o rosto; olho esquerdo cego e cicatriz facial legíveis nas vistas frontais; marcas de antebraço mais contrastantes; gola quadriculada simplificada na base do pescoço. Cicatrizes de peito e costas continuam na camada corporal e ficam ocultas pela roupa.
- Build 49722030569 passou TypeScript, testes unitários/persistência, build de produção e browser smoke test.
- Não integrar nem marcar 2.3 como concluída antes da aprovação visual do usuário. Próxima subtarefa após o aceite: 2.4 — controlador e animações do personagem.


## 16 de dezembro de 2026 — Aprovação visual do protagonista e início da 2.4

### Decisão do usuário
- O usuário aprovou a arte final do protagonista (quinta geração Sprite Studio/SpriteKiln, workflow 49722030520, artefato `sprite-output-11`). A aprovação fecha o gate visual da subtarefa 2.3.

### Fechamento da 2.3
- Atlas aprovado: PNG 512x1024 RGBA, JSON com 112 frames de 64x64, oito direções, idle (6 quadros/direção) e walk (8 quadros/direção), mapas auxiliares e previews.
- QA do SpriteKiln: `ok=true`, zero erros e 29 avisos documentados. Build de runtime e browser smoke anterior passaram no workflow 49722030569.
- A arte é aprovada como visual composto; camadas de equipamento ainda não são um sistema de runtime validado.

### Planejamento da 2.4
- Criado `docs/PLANO-2.4-CONTROLADOR.md` com escopo, dependências, riscos, subtarefas, critérios de aceite e testes.
- A 2.4 separa regras puras de movimento, view Phaser, integração do atlas/animações e sincronização segura com o estado de jogo; não antecipa input de jogador, câmera, colisões, mundo ou UI das subtarefas seguintes.
- Branch de trabalho permanece `refatoramento`; `main` preservada.
- Workflows do commit documental anterior concluíram: build 49722396934 (typecheck, testes, build e browser smoke) e deploy 49722396976 (build e deploy Pages) com sucesso.


## 16 de dezembro de 2026 — Validação da 2.4.1 e preparação da integração do atlas

- A aprovação visual do usuário encerrou 2.3; o checklist foi corrigido para remover o status antigo de aprovação pendente.
- Implementadas regras puras de movimento em `src/domain/player/PlayerMotion.ts` e oito grupos de testes em `tests/unit/PlayerMotion.test.ts`.
- CI `49723295385` passou typecheck, testes unitários/persistência, build de produção e browser smoke test.
- O artefato SpriteKiln `sprite-output-11` foi baixado e verificado: atlas, JSON, mapas auxiliares e QA estão presentes; 112 frames de 64x64 confirmados.
- Pipeline Sprite Studio atualizado para publicar assets aprovados no runtime, sem commit manual de binários; workflow `49723983069` está em execução e ainda precisa de confirmação.
- `main` permanece em `f7bf71aceffd8db7bf3eb30a45c60193ba55dfac`; todas as alterações permanecem na branch `refatoramento`.


## 16 de dezembro de 2026 — Plano 2: integração inicial de personagem, mundo e interface

### Implementado na branch `refatoramento`
- Pipeline SpriteKiln publicou os arquivos aprovados do protagonista; workflow [49724214854](https://github.com/FelipeLopes001/Aposentadoria-armada/actions/runs/49724214854) terminou com sucesso.
- Criados PlayerView e PlayerController usando frames reais do atlas, pivô exportado, idle/walk nas oito direções e movimento normalizado.
- BootScene carrega/migra SaveService antes de iniciar WorldScene; FoundationScene permanece disponível em `?scene=foundation`.
- Criado PlayerInputAdapter para teclado, clique/toque, atalhos e rolagem.
- Criadas camadas de câmera responsiva e colisões invisíveis com dimensões/objetos já declarados em FarmMap.
- Criados MainHud, Quickbar com nove posições (sete ferramentas existentes e dois espaços vazios), InventoryPanel com dados reais e InteractionSystem puro.
- Adicionados testes unitários de interação e E2E para cena, movimento, hotbar, inventário, persistência, viewport e portão.

### Validação e estado honesto
- Builds intermediários encontraram erros de tipo/import não utilizado; as correções foram aplicadas e novos workflows estão em andamento.
- Os E2E adicionados ainda não foram confirmados verdes; portanto, 2.4–2.13 continuam [~].
- A cena ainda utiliza geometria temporária para o terreno; o cenário final pixel art precisa de direção, geração SpriteKiln e inspeção visual antes do aceite.
- O GDD não especifica uma ação contextual pertencente ao escopo atual. O sistema de seleção foi criado, mas não simula ações de cabana, veículo, poço, correio ou bancada que pertencem a planos futuros.
- Nenhuma alteração foi feita em GameState, versão do save, dados legados ou branch main.


### Ciclo de verificação concluído — 16/12/2026
- Run [49726917853](https://github.com/FelipeLopes001/Aposentadoria-armada/actions/runs/49726917853): TypeScript, unitários/persistência, build e 10/10 E2E aprovados.
- Os testes cobrem animação walk/idle em cardinal/diagonal, controle de inventário sem roubar atalhos, touch-to-move, retrato/paisagem, colisão no portão/cerca, FoundationScene e SaveService.
- Corrigidos: seleção numérica indevida com UI capturada; teste de facing após keyup sequencial; HUD de canvas testado por atributos do canvas; regressão Foundation roteada explicitamente; dimensões/colisões da fazenda ativadas.
- Nova rodada [49726995951](https://github.com/FelipeLopes001/Aposentadoria-armada/actions/runs/49726995951) valida também posição persistida após reload e URL relativa do atlas; ainda em execução no momento do registro.
- Checklists atualizados: 2.5, 2.7, 2.9, 2.10 e 2.12 concluídas por evidência; 2.4, 2.6, 2.8, 2.11 e 2.13 continuam em validação/pendência.


### Ambiente inicial da fazenda e validação ampliada — 16/12/2026
- Direção do ambiente aprovada pelo usuário; 14 specs SpriteKiln independentes foram criadas e geradas: grama base/variação, terra, cerca, portão, corpo/telhado da cabana, árvore, pinheiro, macieira, poço, caixa de correio, bancada e picape.
- Workflow [49811772746](https://github.com/FelipeLopes001/Aposentadoria-armada/actions/runs/49811772746) gerou e publicou todos os assets. QA 14/14 `ok=true`, zero erros; cinco avisos de margem de 1px documentados.
- Criada `FarmEnvironmentView` para carregar, validar e compor o cenário sobre a grade existente; `WorldScene` deixou de usar os retângulos temporários.
- E2E passou exigindo os 14 atlases, movimento, colisões, câmera nos eixos X/Y, UI em retrato/paisagem, inventário com busca/categorias/favoritos, persistência e regressão da FoundationScene.
- Workflow [49812069955](https://github.com/FelipeLopes001/Aposentadoria-armada/actions/runs/49812069955): TypeScript, unitários/persistência, build e 11/11 E2E aprovados.
- Bloqueios não inventados: ações contextuais específicas e atributos comparáveis dependem de definição no GDD/catálogo; teste em aparelho físico ainda não realizado.
