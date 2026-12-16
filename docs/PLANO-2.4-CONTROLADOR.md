> **REINÍCIO GLOBAL — 16/12/2026:** Este plano foi suspenso pela decisão de criar a engine própria em Rust (novo Plano 0). Todos os checklists deste plano foram reiniciados para **não iniciado**. O conteúdo permanece como histórico/requisito de referência; nenhuma entrega anterior conta como concluída na nova execução. Não executar até ser replanejado sob a nova numeração.

# Plano 2.4 — Controlador e animações do protagonista

**Branch:** `refatoramento`  
**Status:** Concluído e validado.  
**Plano pai:** [PLANO-2.md](PLANO-2.md)  
**Arquitetura:** [ARQUITETURA-PLANO-2.md](ARQUITETURA-PLANO-2.md)  
**Arte aprovada:** [DIRETOR-PROTAGONISTA.md](DIRETOR-PROTAGONISTA.md)

## Resultado

O protagonista aprovado foi integrado ao runtime por meio do atlas real SpriteKiln. O controlador recebe intenção vetorial abstrata, resolve oito direções visuais, normaliza diagonais e mantém o contrato de save com quatro direções cardeais. O ciclo de sessão usa GameState e SaveService, sem escrita direta em IndexedDB/localStorage e sem alterar o schema.

## Subtarefas e aceite

- [ ] **2.4.1 — Contrato puro de movimento:** `PlayerMotion.ts` cobre vetores cardeais/diagonais, vetores inválidos, normalização e idle/walk. Testes unitários aprovados.
- [ ] **2.4.2 — PlayerView e atlas:** atlas, JSON, mapas auxiliares e QA publicados em `public/assets/characters/protagonist/`; o Phaser carrega o atlas por URL relativa ao base path do deploy.
- [ ] **2.4.3 — Animações:** 16 animações registradas (idle/walk × 8 direções), extraídas dos nomes reais dos frames do atlas. E2E valida caminhada cardinal/diagonal e retorno a idle.
- [ ] **2.4.4 — PlayerController:** movimento abstrato, normalização diagonal, velocidade de referência centralizada, sem leitura de input no controlador.
- [ ] **2.4.5 — GameState/SaveService:** posição/direção inicializadas a partir do save; autosave de posição e persistência da ferramenta por ação; E2E confirma posição e ferramenta restauradas após reload. Nenhuma migração/schema alterado.

## Arquivos principais

- `src/domain/player/PlayerMotion.ts`
- `src/character/PlayerView.ts`
- `src/character/PlayerController.ts`
- `src/scenes/WorldScene.ts`
- `tests/unit/PlayerMotion.test.ts`
- `tests/e2e/world-scene.spec.ts`
- `public/assets/characters/protagonist/protagonist.png`
- `public/assets/characters/protagonist/protagonist.json`

## Evidência de validação

- Workflow [49726995951](https://github.com/FelipeLopes001/Aposentadoria-armada/actions/runs/49726995951): typecheck, testes unitários/persistência, build e 10/10 E2E aprovados.
- E2E valida inicialização com atlas, movimento, animação walk/idle, seleção de ferramenta, inventário, posição/ferramenta após reload e responsividade.
- Workflow SpriteKiln [49724214854](https://github.com/FelipeLopes001/Aposentadoria-armada/actions/runs/49724214854): geração/publicação dos assets aprovadas com sucesso.
- O GameState e a versão do save permaneceram intactos.

## Limitações preservadas

- O atlas atual é composto; camadas dinâmicas de armadura/equipamento não foram implementadas.
- A velocidade de 142 px/s é uma referência herdada da antiga FarmScene; balanceamento final não foi introduzido.
- Stamina dinâmica, corrida, penalidades de lesão, ataque e demais mecânicas não pertencem à 2.4.
