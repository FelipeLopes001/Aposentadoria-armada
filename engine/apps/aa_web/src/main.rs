use std::time::Duration;

#[cfg(not(target_arch = "wasm32"))]
use std::time::Instant;

use aa_engine_platform::FrameTimeTracker;
use aa_game::GameRuntime;
use miniquad::{EventHandler, GlContext, RenderingBackend, conf::Conf};

const SUSPEND_GAP: Duration = Duration::from_secs(1);

struct EngineShell {
    context: GlContext,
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
            Box::new(EngineShell {
                context: GlContext::new(),
                runtime: GameRuntime::new().expect("valid default engine configuration"),
                frame_time: FrameTimeTracker::new(SUSPEND_GAP),
                #[cfg(not(target_arch = "wasm32"))]
                time_origin: Instant::now(),
            })
        },
    );
}
