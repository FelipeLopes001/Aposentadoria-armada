# Aposentadoria Armada

Um RPG de fazenda, exploração, aprendizado e defesa para navegador (PC e mobile), com pixel art HD original e sistemas interligados.

> **Depois de derrotar o Rei Demônio, o maior herói do mundo só quer cuidar da fazenda.**

O protagonista venceu a batalha final contra o Rei Demônio, mas sofreu ferimentos graves que o obrigaram a se aposentar. Ele herda do pai falecido uma velha caminhonete e compra uma propriedade rural. A partir daí, reconstrói sua saúde, sua rotina e seus vínculos, enquanto descobre uma região com florestas, criaturas mutantes, espíritos e ameaças que podem alcançar sua propriedade.

O protagonista conserva experiência e memória de combate, mas começa como aprendiz em agricultura, construção, manejo, culinária, comércio e mecânica. Ele pode aprender praticando, observando profissionais, contratando professores ou delegando serviços.

## Pilares

- **Vida rural:** agricultura sazonal, animais, culinária, construção, decoração e qualidade de vida.
- **Aprendizado:** prática, observação, professores, livros e contratação de especialistas.
- **Economia aberta:** materiais recorrentes, produtos prontos e serviços podem ser comprados; coleta é alternativa, não obrigação.
- **Exploração:** regiões artesanais, coleta, monstros, criaturas domesticáveis e pactos com espíritos.
- **Defesa viva:** cercas, construções, plantas mágicas, animais, monstros aliados e espíritos.
- **Combate:** monstros comuns em tempo real; chefes e criaturas raras em batalhas especiais por turnos.
- **Recuperação:** saúde, condicionamento, mobilidade e energia do protagonista retornam progressivamente.

## Documentação

- [GDD — visão e sistemas completos](docs/GDD-APOSENTADORIA-ARMADA.md)
- [Aprendizado, professores e economia](docs/SISTEMA-DE-APRENDIZADO-E-ECONOMIA.md)
- [Criaturas, espíritos e pactos](docs/SISTEMA-DE-CRIATURAS-E-ESPIRITOS.md)
- [Defesa viva e equipamentos mágicos](docs/DEFESA-VIVA-E-EQUIPAMENTOS.md)
- [Plano de reinício e etapas macro](docs/PLANO-REINICIO.md)
- [Tarefa ativa e subtarefas da etapa atual](docs/TAREFA-ATIVA.md)

## Produção

A reconstrução acontece na branch **`refatoramento`**. A branch `main` foi preservada como referência/backup e não será sobrescrita durante esta reconstrução.

A implementação anterior será auditada. Código, sistemas e assets só serão reaproveitados quando passarem por avaliação técnica e atenderem ao GDD. A reconstrução prioriza mecanismos integrados e testáveis, com identidade visual própria em pixel art HD, inspirada na atmosfera acolhedora de Stardew Valley sem copiar seus assets.

Consulte o [plano de reinício](docs/PLANO-REINICIO.md) para acompanhar as etapas e o [arquivo da tarefa ativa](docs/TAREFA-ATIVA.md) para ver o detalhamento do trabalho em andamento.

## Requisitos e comandos

Requisitos: Node.js 22 ou superior e npm.

```bash
npm install
npm run dev
npm run typecheck
npm run build
npm run preview
```

Os comandos acima descrevem a base de desenvolvimento atual; a Etapa 0 irá auditar e reconstruir o bootstrap antes de validar novamente o fluxo completo.
