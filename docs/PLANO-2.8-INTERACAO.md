# Plano 2.8 — Interação contextual

## Princípios
- O sistema registra alvos explícitos com posição, alcance, rótulo e ação.
- Seleção é por menor distância entre os alvos elegíveis; desempate por identificador estável.
- A interface apresenta somente a ação do alvo mais próximo e aceita teclado/toque.
- Não simular entrada na casa, dirigir, usar ferramentas ou acionar estações sem implementar seus sistemas nas etapas corretas.

## Subtarefas
- [x] 2.8.1 — Definir contrato e registro de alvos (`InteractionSystem`).
- [x] 2.8.2 — Implementar seleção por proximidade, alcance individual e desempate estável.
- [x] 2.8.3 — Prompt visual e comando E integrados; evento emite o ID do alvo.
- [ ] 2.8.4 — Registrar somente alvos do Plano 2 aprovados no GDD.
- [~] 2.8.5 — Testes unitários cobrem ausência de alvo, alcance, desempate, remoção e alvos inválidos; falta E2E com alvo ativo.

## Bloqueio de conteúdo
O GDD define a cabana, caminhonete, poço, caixa de correio e bancada, mas as ações específicas pertencem a sistemas de casa, veículo, água, correio e fabricação. Até que esses sistemas existam, não devem ser expostos como botões funcionais fictícios. O contrato pode ser integrado sem registrar ações inexistentes.
\n## Estado real\n\nO contrato, a busca e o prompt estão integrados à `WorldScene`. Nenhum alvo ativo foi registrado porque o GDD não define uma ação de interação jogável do escopo do Plano 2. A etapa permanece parcialmente bloqueada até a definição de um alvo/ação válida; não será usado um botão falso para cabana, poço, bancada ou veículo.\n