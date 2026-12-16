# Tarefa ativa — Plano 2: personagem, mundo e interface

**Status:** implementação integrada em validação final; arte do ambiente gerada, publicada e integrada à WorldScene.  
**Branch de trabalho:** `refatoramento`  
**Branch preservada:** `main`  
**Plano detalhado:** [PLANO-2.md](PLANO-2.md)  
**Direção da fazenda:** [DIRETOR-FAZENDA-INICIAL.md](DIRETOR-FAZENDA-INICIAL.md)  
**Arquitetura:** [ARQUITETURA-PLANO-2.md](ARQUITETURA-PLANO-2.md)

## Checklist

- [x] 2.1 — Auditoria de cenas, dados, controles, colisões, persistência e testes.
- [x] 2.2 — Arquitetura modular da cena jogável aprovada.
- [x] 2.3 — Protagonista aprovado e ambiente inicial gerado/integrado; 14/14 specs SpriteKiln com QA sem erros.
- [x] 2.4 — Controlador, 16 animações e persistência após reload validados.
- [x] 2.5 — Controles desktop e touch validados por E2E.
- [x] 2.6 — Follow, zoom e bounds X/Y validados; HUD/barra sem sobreposição em retrato/paisagem.
- [x] 2.7 — Colisões independentes; passagem pelo portão e bloqueio da cerca validados.
- [~] 2.8 — Contrato de interação implementado; falta alvo/ação jogável definida no GDD para registrar sem inventar mecânica.
- [x] 2.9 — HUD principal validado por E2E.
- [x] 2.10 — Barra rápida de nove posições e persistência validadas.
- [~] 2.11 — Busca, categorias e favoritos temporários validados; comparação de atributos bloqueada pela ausência de catálogo real.
- [~] 2.12 — Retrato/paisagem e toque emulado validados; aparelho físico ainda não testado.
- [~] 2.13 — Integração, regressão e publicação final em execução; não fechar até todos os gates verdes.

## Nova tarefa de correções da fazenda — 2.C

Plano detalhado: [PLANO-2-CORRECOES-FAZENDA.md](PLANO-2-CORRECOES-FAZENDA.md).

- [~] 2.C1 — Corrigir composição e pivôs do telhado/corpo da cabana. Implementação inicial no commit `726482e`; aguardando E2E e inspeção visual do artefato.
- [ ] 2.C2 — Auditar bloqueadores invisíveis e criar depuração visual de colisões.
- [ ] 2.C3 — Capim animado e atravessável.
- [ ] 2.C4 — Reduzir repetição do chão e enriquecer distribuição natural.
- [ ] 2.C5 — Ampliar vegetação arbórea com colisões alinhadas.
- [ ] 2.C6 — Validação integrada e QA visual desktop/mobile.

## Evidências recentes

- [49811772746](https://github.com/FelipeLopes001/Aposentadoria-armada/actions/runs/49811772746): geração e publicação SpriteKiln do ambiente concluídas com sucesso.
- Lote ambiental: 14/14 QA `ok=true`, zero erros; cinco avisos de margem de 1px documentados.
- `src/world/FarmEnvironmentView.ts` substitui os retângulos temporários; valida o carregamento dos atlases antes de criar a cena.
- [49811513058](https://github.com/FelipeLopes001/Aposentadoria-armada/actions/runs/49811513058): TypeScript, unitários/persistência, build e E2E concluídos com sucesso; inclui inventário, filtros e favoritos.
- [49812069955](https://github.com/FelipeLopes001/Aposentadoria-armada/actions/runs/49812069955): TypeScript, unitários/persistência, build e 11/11 E2E aprovados, incluindo câmera X/Y e separação HUD/barra em retrato/paisagem.
- [49726995951](https://github.com/FelipeLopes001/Aposentadoria-armada/actions/runs/49726995951): persistência de posição e ferramenta após reload, atlas por URL relativa e E2E aprovados.
- [49727406800](https://github.com/FelipeLopes001/Aposentadoria-armada/actions/runs/49727406800): câmera validada nos limites do mundo.

## Arquitetura e preservação

- `WorldScene` é a experiência padrão; `FoundationScene` permanece acessível por `?scene=foundation` para regressão.
- `FarmScene` permanece como referência legada, não ativada nem removida.
- GameState, SaveService, codec e schema do Plano 1 permanecem intactos.
- A arte do ambiente é separada por atlas e não adiciona ações funcionais para cabana, veículo, poço, correio ou bancada.
- Não foram adicionados relógio avançando, agricultura, crafting, cozinha, economia, NPCs, animais, criaturas, combate ou outros sistemas de etapas futuras.

## Bloqueios reais restantes

1. **2.8:** o GDD não define uma ação contextual de gameplay que pertença ao Plano 2. O contrato está pronto, mas não haverá ação fictícia.
2. **2.11.6:** comparação de atributos depende de catálogo real com atributos definidos. A interface não inventará valores.
3. **2.12:** falta validação em aparelho físico; CI cobre emulação mobile.
4. **2.13:** fechar após workflows verdes, regressão FoundationScene, preservação de saves e deploy final.
5. **2.C:** correções visuais e ambientais são subtarefa de melhoria, sem alterar escopo de mecânicas do Plano 2.
