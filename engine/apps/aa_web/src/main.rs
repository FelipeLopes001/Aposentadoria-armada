use std::time::Duration;

#[cfg(not(target_arch = "wasm32"))]
use std::time::Instant;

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
    frame_time: FrameTimeTracker,
    #[cfg(not(target_arch = "wasm32"))]
    time_origin: Instant,
}

impl EngineShell {
    fn monotonic_now(&self) -> Duration {
        #[cfg(target_arch = "wasm32")]
        {
            let seconds = miniquad::date::now();
            if seconds.is_finite() && seconds > 0.0 {
                Duration::from_secs_f64(seconds)
            } else {
                Duration::ZERO
            }
        }
        #[cfg(not(target_arch = "wasm32"))]
        {
            self.time_origin.elapsed()
        }
    }
}

impl EventHandler for EngineShell {
    fn update(&mut self) {
        let timing = self.frame_time.sample(self.monotonic_now());
        // Ao voltar de uma aba suspensa, o primeiro delta é descartado.
        let _resumed_after_gap = timing.resumed_after_gap();
        self.runtime
            .run_frame(timing.elapsed())
            .expect("web host must keep the game runtime runnable");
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
            .expect("web renderer must present a valid frame");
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
                .expect("web graphics backend must initialize");
            Box::new(EngineShell {
                renderer,
                runtime: GameRuntime::new().expect("valid default engine configuration"),
                frame_time: FrameTimeTracker::new(SUSPEND_GAP),
                #[cfg(not(target_arch = "wasm32"))]
                time_origin: Instant::now(),
            })
        },
    );
}
