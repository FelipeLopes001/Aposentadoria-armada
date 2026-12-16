use miniquad::{EventHandler, GlContext, RenderingBackend, conf::Conf};

struct EngineShell {
    context: GlContext,
}

impl EventHandler for EngineShell {
    fn update(&mut self) {}

    fn draw(&mut self) {
        self.context
            .clear(Some((0.063, 0.078, 0.125, 1.0)), None, None);
    }
}

fn main() {
    miniquad::start(
        Conf {
            window_title: "Aposentadoria Armada".to_owned(),
            window_width: 960,
            window_height: 540,
            ..Conf::default()
        },
        || {
            aa_game::initialize();
            Box::new(EngineShell {
                context: GlContext::new(),
            })
        },
    );
}
