> **REINÍCIO GLOBAL — 16/12/2026:** Este plano foi suspenso pela decisão de criar a engine própria em Rust (novo Plano 0). Todos os checklists deste plano foram reiniciados para **não iniciado**. O conteúdo permanece como histórico/requisito de referência; nenhuma entrega anterior conta como concluída na nova execução. Não executar até ser replanejado sob a nova numeração.

# Fase 1 — Fundação jogável

Branch: production/phase-1-foundation

## Entregue nesta primeira implementação
- Projeto HTML5 com Phaser 4, TypeScript e Vite.
- Cena inicial e mapa de fazenda com cabana, cercado básico, porteira e caminhonete herdada.
- Personagem com movimentação por teclado (WASD/setas).
- Câmera acompanhando o personagem e limites do mapa.
- HUD com dia/horário, estado básico e barra de ferramentas.
- Ferramentas iniciais: mão, enxada, regador, machado, picareta e espada.
- Preparação e rega de canteiros como primeira interação de fazenda.
- Salvamento local versionado via localStorage, autosave e F5.
- Estrutura inicial modular e tipagem dos dados de ferramentas e salvamento.

## Fora do escopo desta fase
Agricultura completa, ciclo de crescimento, loja, combate, crafting, animais, floresta, professores, contratos e defesa são fases posteriores do GDD.

## Critérios de aceite a testar
- npm install
- npm run typecheck
- npm run build
- Abrir em desktop e mobile; mover personagem; trocar ferramenta; preparar e regar solo; recarregar e verificar posição/solo/horário/ferramenta salvos.

## Observação
A arte nesta fundação usa primitivas vetoriais temporárias para validar escala, câmera e interação. A direção final permanece pixel art HD com sprites e animações dedicadas, conforme GDD.
