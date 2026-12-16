use macroquad::prelude::*;

const PLAYER_SIZE: f32 = 28.0;
const PLAYER_SPEED: f32 = 220.0;

#[macroquad::main("Aposentadoria Armada — Engine Spike")]
async fn main() {
    let mut player = vec2(160.0, 140.0);

    loop {
        let dt = get_frame_time().min(0.05);
        let mut direction = Vec2::ZERO;

        if is_key_down(KeyCode::A) || is_key_down(KeyCode::Left) {
            direction.x -= 1.0;
        }
        if is_key_down(KeyCode::D) || is_key_down(KeyCode::Right) {
            direction.x += 1.0;
        }
        if is_key_down(KeyCode::W) || is_key_down(KeyCode::Up) {
            direction.y -= 1.0;
        }
        if is_key_down(KeyCode::S) || is_key_down(KeyCode::Down) {
            direction.y += 1.0;
        }

        // Pointer input is included as a basic touch/mouse smoke check.
        if is_mouse_button_down(MouseButton::Left) {
            let pointer = vec2(mouse_position().0, mouse_position().1);
            let delta = pointer - (player + vec2(PLAYER_SIZE / 2.0, PLAYER_SIZE / 2.0));
            if delta.length() > 4.0 {
                direction += delta.normalize();
            }
        }

        if direction.length_squared() > 0.0 {
            player += direction.normalize() * PLAYER_SPEED * dt;
        }

        player.x = player.x.clamp(0.0, (screen_width() - PLAYER_SIZE).max(0.0));
        player.y = player.y.clamp(0.0, (screen_height() - PLAYER_SIZE).max(0.0));

        clear_background(Color::from_rgba(16, 20, 32, 255));

        // Visible grid makes viewport scaling and rendering failures easy to spot.
        let grid = 32.0;
        let mut x = 0.0;
        while x < screen_width() {
            draw_line(x, 0.0, x, screen_height(), 1.0, Color::from_rgba(40, 48, 66, 255));
            x += grid;
        }
        let mut y = 0.0;
        while y < screen_height() {
            draw_line(0.0, y, screen_width(), y, 1.0, Color::from_rgba(40, 48, 66, 255));
            y += grid;
        }

        draw_rectangle(player.x, player.y, PLAYER_SIZE, PLAYER_SIZE, Color::from_rgba(56, 189, 248, 255));
        draw_rectangle_lines(player.x, player.y, PLAYER_SIZE, PLAYER_SIZE, 2.0, WHITE);
        draw_text("APOSENTADORIA ARMADA", 20.0, 34.0, 24.0, WHITE);
        draw_text("ENGINE SPIKE 0.1.3  |  MACROQUAD + RUST", 20.0, 58.0, 16.0, SKYBLUE);
        draw_text("WASD / SETAS para mover  |  Mouse/toque para deslocar", 20.0, 82.0, 16.0, LIGHTGRAY);
        draw_text(
            &format!("Viewport: {:.0} x {:.0}  |  FPS: {}", screen_width(), screen_height(), get_fps()),
            20.0,
            screen_height() - 18.0,
            14.0,
            LIGHTGRAY,
        );

        next_frame().await;
    }
}
