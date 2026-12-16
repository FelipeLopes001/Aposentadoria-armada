> **REINÍCIO GLOBAL — 16/12/2026:** Este plano foi suspenso pela decisão de criar a engine própria em Rust (novo Plano 0). Todos os checklists deste plano foram reiniciados para **não iniciado**. O conteúdo permanece como histórico/requisito de referência; nenhuma entrega anterior conta como concluída na nova execução. Não executar até ser replanejado sob a nova numeração.

# Plano 2.13 — Integração e validação final

- [ ] 2.13.1 — Bootstrap da sessão por SaveService e estado padrão quando slot vazio.
- [ ] 2.13.2 — Integrar protagonista, input, câmera, colisões e UI na WorldScene.
- [ ] 2.13.3 — Persistir seleção de ferramenta e autosave de posição sem alterar schema.
- [ ] 2.13.4 — Criar E2E para entrada, movimento, hotbar, inventário, persistência, viewport e portão.
- [ ] 2.13.5 — Typecheck, unitários/persistência, build e 11/11 E2E passaram em [49812069955](https://github.com/FelipeLopes001/Aposentadoria-armada/actions/runs/49812069955).
- [ ] 2.13.6 — Contrato e seleção testados; sem ação funcional do Plano 2 definida no GDD, portanto bloqueado sem inventar mecânica.
- [ ] 2.13.7 — Terreno temporário substituído por 14 atlases SpriteKiln; QA 14/14 ok, zero erros; integrado por FarmEnvironmentView.
- [ ] 2.13.8 — FoundationScene, SaveService, migração e persistência cobertos por E2E/unitários aprovados.
- [ ] 2.13.9 — Aguardar deploy/build da revisão mais recente e fechar os bloqueios de conteúdo restantes.

O Plano 2 só fecha quando todos os gates de código, arte e comportamento estiverem verdes. O estado [ ] acima indica integração implementada, não aceite final.


## Evidências

- SpriteKiln: [49811772746](https://github.com/FelipeLopes001/Aposentadoria-armada/actions/runs/49811772746), geração/publicação concluídas.
- Código: [49812069955](https://github.com/FelipeLopes001/Aposentadoria-armada/actions/runs/49812069955), typecheck, unitários, build e 11/11 E2E aprovados.
- Limites de conteúdo: sem ação contextual definida pelo GDD e sem catálogo de atributos para comparação de inventário. Esses itens não podem ser concluídos com implementação fictícia.
