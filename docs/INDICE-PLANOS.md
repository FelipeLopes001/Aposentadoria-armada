# Índice e renumeração dos planos

**Decisão:** 16/12/2026 — introduzir uma nova etapa anterior a todas as etapas de produção do jogo.

## Nova ordem

| Nova numeração | Conteúdo | Documento de referência |
|---|---|---|
| **Plano 0** | Construção da engine própria em Rust | [PLANO-0-ENGINE-RUST.md](PLANO-0-ENGINE-RUST.md) |
| **Plano 1** | Fundação técnica existente (antigo Plano 0 / reconstrução) | [PLANO-REINICIO.md](PLANO-REINICIO.md) — histórico, checklist reiniciado |
| **Plano 2** | Núcleo de jogo e salvamento (antigo Plano 1) | [PLANO-1.md](PLANO-1.md) — histórico, checklist reiniciado |
| **Plano 3** | Personagem, mundo e interface (antigo Plano 2) | [PLANO-2.md](PLANO-2.md) — histórico, checklist reiniciado |
| Planos seguintes | Sistemas posteriores do GDD | A replanejar após a engine |

## Política de reinício

- Todos os checklists antigos foram redefinidos para `[ ]` (não iniciado).
- Os registros de commits, testes, decisões e artefatos anteriores permanecem nos documentos como histórico; não são apagados.
- Nenhuma implementação antiga será considerada automaticamente válida para a nova engine.
- GDD, direção de arte, especificações e assets aprovados continuam como fontes de requisitos e conteúdo, sujeitos a verificação de compatibilidade.
- A branch `main` permanece preservada. Todo trabalho novo ocorre em `refatoramento`.
- A engine deve estar aprovada e funcional antes de iniciar a reexecução do Plano 1.

## Estado
Plano 0 ativo. Etapas 0.1, 0.2 e 0.3 concluídas; 0.4.1 (contrato RenderBackend + adaptador Miniquad) concluída e validada no CI #49943048926. Próxima subtarefa: 0.4.2 — desenho de textura/sprite com origem, pivô, escala e flip.
