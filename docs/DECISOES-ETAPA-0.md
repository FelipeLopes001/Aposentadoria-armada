# Decisões técnicas aprovadas — Etapa 0

**Aprovadas pelo usuário:** 16/12/2026  
**Branch:** `refatoramento`

O usuário aprovou o pacote técnico recomendado na conversa. As decisões passam a ser:

1. Manter Phaser 4, TypeScript e Vite nas versões atualmente declaradas; sem atualização arbitrária.
2. Adotar arquitetura modular em um único projeto, seguindo os limites de `docs/ARQUITETURA-TECNICA.md`.
3. Usar Vitest para testes unitários/integração e Playwright para smoke funcional no navegador.
4. Planejar IndexedDB como persistência-alvo, preservando a leitura/importação dos saves legados de localStorage.
5. Na Etapa 0, implementar somente o contrato mínimo de persistência necessário à fundação e aos testes de salvar/carregar. Recursos completos (slots, backups gerenciáveis, importação/exportação e UX de salvamento) ficam para a etapa de núcleo/saves definida no plano.
6. Manter Capacitor como wrapper opcional; aceite da fundação ocorre no navegador.

Limites:
- Não implementar gameplay de agricultura, crafting, cozinha, inventário, economia, combate ou progressão nesta etapa.
- Não remover o legado; manter cenas antigas preservadas e fora do bootstrap inicial até migração posterior aprovada.
- Não modificar a branch `main`.
- O aceite depende de typecheck, build, testes automatizados e execução funcional real no navegador; build isolado não basta.

Aprovado o pacote não significa que testes ou execução já passaram. Resultados serão registrados separadamente em `docs/CHANGELOG-IMPLEMENTACAO.md` e `docs/TAREFA-ATIVA.md`.


## Estado após implementação

- Bootstrap, cena de validação, adaptador de input e persistência mínima IndexedDB implementados.
- O sistema antigo de save em localStorage foi mantido sem alteração; migração completa não faz parte do snapshot mínimo.
- Vitest, Playwright, typecheck e build passaram no run `49702943716` (commit `862deb0f4d9841ced9f2b367666caf922456fad3`).
- Playwright validou desktop e viewport/touch mobile emulado, inclusive redimensionamento/orientação.
- O job de publicação GitHub Pages permanece falhando antes de iniciar etapas; não foi possível confirmar o deploy.
- A validação em aparelho físico permanece pendente. Esses dois pontos estão descritos em `docs/TAREFA-ATIVA.md`.
