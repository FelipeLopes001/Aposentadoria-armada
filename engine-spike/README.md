# Engine Spike 0.1.3 — Macroquad

Protótipo isolado para validar a hipótese de backend gráfico Macroquad em Rust. Não faz parte ainda da engine definitiva e não substitui o jogo legado.

## O que demonstra

- Aplicação Rust com Macroquad 0.4.16.
- Renderização 2D, grade, texto e sprite geométrico temporário.
- Movimento por teclado/setas e ponteiro (mouse/toque).
- Redimensionamento do viewport.
- Mesmo código-fonte para build nativo e WebAssembly.

## Build nativo

Na raiz do repositório:

```sh
cargo build --manifest-path engine-spike/Cargo.toml
cargo run --manifest-path engine-spike/Cargo.toml
```

Em Linux, pode ser necessário instalar as bibliotecas de desenvolvimento de janela/áudio exigidas pelo backend gráfico.

## Build WebAssembly

```sh
rustup target add wasm32-unknown-unknown
cargo build --manifest-path engine-spike/Cargo.toml --release --target wasm32-unknown-unknown
cp target/wasm32-unknown-unknown/release/aa_engine_spike.wasm engine-spike/web/
```

A página usa o loader JavaScript oficial do ecossistema Miniquad. O workflow baixa o bundle no momento do teste e não o inclui como código-fonte versionado.

Sirva `engine-spike/web` por HTTP (não abra o HTML via `file://`) e acesse a página localmente. A execução browser automatizada é feita por `smoke.mjs` com Playwright.

## Limites desta prova

- Não é ainda uma arquitetura de crates da engine.
- Não valida ECS, colisões, áudio, persistência ou desempenho em celular físico.
- O quadrado azul é um marcador temporário de teste, não o sprite final do personagem.
- O teste automatizado confirma carregamento do WASM, canvas, ausência de erros JS e resize; movimento por teclado é exercitado, mas sua posição visual não é ainda medida por reconhecimento de pixels.
- A compatibilidade em aparelhos móveis reais ainda exige teste manual.

## Reprodutibilidade

A dependência Macroquad está fixada em 0.4.16. O workflow gera e preserva Cargo.lock, artefato WASM, HTML de teste, screenshot e logs.
