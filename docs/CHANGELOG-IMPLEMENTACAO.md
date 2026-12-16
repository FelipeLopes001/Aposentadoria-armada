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
- GitHub Pages run `49702943721`: build, testes e upload do artefato aprovados; job separado de deploy falhou antes de executar etapas. Workflow foi atualizado com `configure-pages@v5` e `upload-pages-artifact@v4`; novo resultado ainda pendente.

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
