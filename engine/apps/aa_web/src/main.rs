use macroquad::prelude::next_frame;
#[macroquad::main("Aposentadoria Armada")]
async fn main() {
    aa_game::initialize();
    loop {
        // Loop temporário; será substituído pelo runtime próprio na etapa 0.3.
        next_frame().await;
    }
}
