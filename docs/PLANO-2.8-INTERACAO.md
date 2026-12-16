# Plano 2.8 — Interação contextual

## Princípios
- O sistema registra alvos explícitos com posição, alcance, rótulo e ação.
- Seleção é por menor distância entre os alvos elegíveis; desempate por identificador estável.
- A interface apresenta somente a ação do alvo mais próximo e aceita teclado/toque.
- Não simular entrada na casa, dirigir, usar ferramentas ou acionar estações sem implementar seus sistemas nas etapas corretas.

## Subtarefas
- [ ] 2.8.1 — Definir contrato e registro de alvos.
- [ ] 2.8.2 — Implementar seleção por proximidade e estabilidade.
- [ ] 2.8.3 — Indicador visual acessível e comando de interação.
- [ ] 2.8.4 — Registrar somente alvos do Plano 2 aprovados no GDD.
- [ ] 2.8.5 — Testar ausência de alvo, alcance, desempate e bloqueio de input em UI.

## Bloqueio de conteúdo
O GDD define a cabana, caminhonete, poço, caixa de correio e bancada, mas as ações específicas pertencem a sistemas de casa, veículo, água, correio e fabricação. Até que esses sistemas existam, não devem ser expostos como botões funcionais fictícios. O contrato pode ser integrado sem registrar ações inexistentes.
