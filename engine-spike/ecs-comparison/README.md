# ECS comparison spike (0.1.4)

Compara um workload simples com `bevy_ecs` isolado e um baseline de armazenamento denso de layout fixo.

## Execução

```sh
cargo run --release --manifest-path engine-spike/ecs-comparison/Cargo.toml
cargo test --manifest-path engine-spike/ecs-comparison/Cargo.toml
cargo build --release --manifest-path engine-spike/ecs-comparison/Cargo.toml --target wasm32-unknown-unknown
```

## Workload

- 20.000 entidades.
- Componentes Position, Velocity, Health e Kind.
- 120 atualizações determinísticas.
- Soma de verificação para conferir equivalência funcional.
- Handle com geração no baseline para demonstrar rejeição futura de IDs obsoletos.

## Limitações

O baseline é deliberadamente especializado e não representa um ECS genérico completo: não tem registro dinâmico de tipos, remoção/reciclagem de entidades, queries arbitrárias ou comandos diferidos. O tempo medido não é benchmark científico: depende de CPU, compilador, cache, otimização e carga do runner. Usar os resultados para orientar ergonomia/custo, não para declarar vencedor universal.

A comparação de produção também deve avaliar lifecycle, spawn/despawn, queries parciais, eventos/comandos, determinismo, integração de save e tamanho/tempo de build WASM.
