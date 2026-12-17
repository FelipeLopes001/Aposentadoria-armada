use std::time::{Duration, Instant};

use aa_engine_platform::FrameTimeTracker;
use aa_engine_render::{
    Color, RenderBackend, RenderFrame, RenderViewport, miniquad_backend::MiniquadRenderBackend,
};
use aa_game::GameRuntime;
use miniquad::{EventHandler, conf::Conf};

const SUSPEND_GAP: Duration = Duration::from_secs(1);

struct EngineShell {
    renderer: MiniquadRenderBackend,
    runtime: GameRuntime,
    time_origin: Instant,
    frame_time: FrameTimeTracker,
}

impl EventHandler for EngineShell {
    fn update(&mut self) {
        let timing = self.frame_time.sample(self.time_origin.elapsed());
        // Um gap >= 1s é tratado como suspensão: o tempo inativo é descartado.
        let _resumed_after_gap = timing.resumed_after_gap();
        self.runtime
            .run_frame(timing.elapsed())
            .expect("desktop host must keep the game runtime runnable");
    }

    fn draw(&mut self) {
        // Draw apenas apresenta; não avança relógio nem simulação.
        let (width, height) = miniquad::window::screen_size();
        let viewport = RenderViewport::new(0, 0, width.max(1.0) as u32, height.max(1.0) as u32);
        self.renderer
            .render_frame(&RenderFrame::new(
                viewport,
                Color::rgba(16, 20, 32, 255),
                &[],
            ))
            .expect("desktop renderer must present a valid frame");
    }

    fn quit_requested_event(&mut self) {
        self.renderer.shutdown();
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
            let renderer = MiniquadRenderBackend::new(miniquad::window::new_rendering_backend())
                .expect("desktop graphics backend must initialize");
            Box::new(EngineShell {
                renderer,
                runtime: GameRuntime::new().expect("valid default engine configuration"),
                time_origin: Instant::now(),
                frame_time: FrameTimeTracker::new(SUSPEND_GAP),
            })
        },
    );
}
