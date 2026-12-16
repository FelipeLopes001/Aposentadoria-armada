use std::time::{Duration, Instant};

use aa_engine_platform::FrameTimeTracker;
use aa_game::GameRuntime;
use miniquad::{conf::Conf, EventHandler, GlContext, RenderingBackend};

const SUSPEND_GAP: Duration = Duration::from_secs(1);

struct EngineShell {
    context: GlContext,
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
                time_origin: Instant::now(),
                frame_time: FrameTimeTracker::new(SUSPEND_GAP),
            })
        },
    );
}
