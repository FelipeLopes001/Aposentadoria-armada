# Engine Rust — Aposentadoria Armada
Workspace dedicado em Rust, isolado do jogo legado da raiz.

## Requisitos
Rust 1.100.1, target wasm32-unknown-unknown e Node.js 24/npm da raiz para smoke Playwright.

## Comandos (a partir da raiz)
```sh
cargo fmt --manifest-path engine/Cargo.toml --all -- --check
cargo clippy --manifest-path engine/Cargo.toml --workspace --all-targets -- -D warnings
cargo test --manifest-path engine/Cargo.toml --workspace
cargo build --manifest-path engine/Cargo.toml --workspace --release
cargo build --manifest-path engine/Cargo.toml -p aa_web --release --target wasm32-unknown-unknown
```

## Limites atuais
Esqueleto de compilação. O loop é temporário e será substituído na etapa 0.3. Ainda não há simulação, renderização do jogo, mapas, assets carregados, input abstrato, colisão, áudio ou persistência. `src/`, `public/`, Android/Capacitor, pipeline de sprites e deploy legado permanecem separados.
