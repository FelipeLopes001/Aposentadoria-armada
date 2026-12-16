//! Simulação headless; não conhece renderer nem serviços concretos.

use core::time::Duration;

use aa_engine_core::{
    CatchUpLimit, ClockError, EngineLifecycle, EngineState, FrameBudget, FramePlan,
    SimulationClock, Tick, TickRate,
};

pub const CRATE_NAME: &str = "aa_engine_sim";
pub use aa_engine_core::ENGINE_NAME;

/// Erros do driver de frames headless.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum FrameRunnerError {
    Clock(ClockError),
    LifecycleNotRunnable(EngineState),
}

impl From<ClockError> for FrameRunnerError {
    fn from(error: ClockError) -> Self {
        Self::Clock(error)
    }
}

/// Driver headless que converte tempo injetado em um plano limitado de frame.
///
/// Não consulta wall clock, não executa callbacks de gameplay e não conhece
/// renderer. O chamador executa as fases descritas pelo FramePlan.
#[derive(Clone, Debug, PartialEq, Eq)]
pub struct FrameRunner {
    clock: SimulationClock,
    catch_up_limit: CatchUpLimit,
}

impl FrameRunner {
    #[must_use]
    pub const fn new(rate: TickRate, catch_up_limit: CatchUpLimit) -> Self {
        Self {
            clock: SimulationClock::new(rate),
            catch_up_limit,
        }
    }

    /// Planeja um frame quando a engine está Running ou Paused.
    ///
    /// Durante Paused, não injeta duração nem consome backlog; Update/Render
    /// continuam presentes no plano para permitir apresentação de UI.
    pub fn run_frame(
        &mut self,
        lifecycle: &EngineLifecycle,
        elapsed: Duration,
    ) -> Result<FramePlan, FrameRunnerError> {
        match lifecycle.state() {
            EngineState::Running => {
                self.clock.advance(elapsed)?;
                let mut budget = FrameBudget::new(self.catch_up_limit);
                let consumption = self.clock.consume(&mut budget)?;
                Ok(FramePlan::from_consumption(consumption))
            }
            EngineState::Paused => Ok(self.clock.idle_frame_plan()),
            state => Err(FrameRunnerError::LifecycleNotRunnable(state)),
        }
    }

    #[must_use]
    pub const fn current_tick(&self) -> Tick {
        self.clock.current_tick()
    }

    #[must_use]
    pub const fn pending_ticks(&self) -> u64 {
        self.clock.pending_ticks()
    }
}

#[cfg(test)]
mod tests {
    use super::{FrameRunner, FrameRunnerError};
    use aa_engine_core::{
        CatchUpLimit, EngineLifecycle, EngineState, FramePhase, Tick, TickRate,
    };
    use core::time::Duration;

    fn running_lifecycle() -> EngineLifecycle {
        let mut lifecycle = EngineLifecycle::new();
        lifecycle.transition(EngineState::Initialized).unwrap();
        lifecycle.transition(EngineState::Running).unwrap();
        lifecycle
    }

    #[test]
    fn headless_runner_processes_only_the_configured_frame_budget() {
        let lifecycle = running_lifecycle();
        let mut runner = FrameRunner::new(
            TickRate::new(10).unwrap(),
            CatchUpLimit::new(2).unwrap(),
        );

        let plan = runner
            .run_frame(&lifecycle, Duration::from_millis(350))
            .unwrap();

        assert_eq!(plan.fixed_updates(), 2);
        assert_eq!(plan.pending_ticks(), 1);
        assert_eq!(runner.current_tick(), Tick(2));
        assert_eq!(runner.pending_ticks(), 1);
    }

    #[test]
    fn paused_runner_does_not_accumulate_or_consume_time() {
        let mut lifecycle = running_lifecycle();
        let mut runner = FrameRunner::new(
            TickRate::new(10).unwrap(),
            CatchUpLimit::new(2).unwrap(),
        );
        runner
            .run_frame(&lifecycle, Duration::from_millis(100))
            .unwrap();
        lifecycle.transition(EngineState::Paused).unwrap();

        let paused_plan = runner
            .run_frame(&lifecycle, Duration::from_secs(30))
            .unwrap();
        assert_eq!(paused_plan.fixed_updates(), 0);
        assert_eq!(paused_plan.current_tick(), Tick(1));
        assert_eq!(runner.pending_ticks(), 0);

        lifecycle.transition(EngineState::Running).unwrap();
        let resumed_plan = runner
            .run_frame(&lifecycle, Duration::from_millis(100))
            .unwrap();
        assert_eq!(resumed_plan.fixed_updates(), 1);
        assert_eq!(resumed_plan.current_tick(), Tick(2));
    }

    #[test]
    fn backlog_is_preserved_and_drained_across_bounded_frames() {
        let lifecycle = running_lifecycle();
        let mut runner = FrameRunner::new(
            TickRate::new(10).unwrap(),
            CatchUpLimit::new(2).unwrap(),
        );

        let first = runner
            .run_frame(&lifecycle, Duration::from_secs(1))
            .unwrap();
        assert_eq!(first.fixed_updates(), 2);
        assert_eq!(first.pending_ticks(), 8);

        let second = runner
            .run_frame(&lifecycle, Duration::ZERO)
            .unwrap();
        assert_eq!(second.fixed_updates(), 2);
        assert_eq!(second.pending_ticks(), 6);
        assert_eq!(second.current_tick(), Tick(4));
    }

    #[test]
    fn paused_frame_still_has_update_and_render_phases() {
        let mut lifecycle = running_lifecycle();
        lifecycle.transition(EngineState::Paused).unwrap();
        let mut runner = FrameRunner::new(
            TickRate::new(60).unwrap(),
            CatchUpLimit::new(4).unwrap(),
        );

        let plan = runner.run_frame(&lifecycle, Duration::from_secs(1)).unwrap();
        assert_eq!(
            plan.phases().collect::<Vec<_>>(),
            vec![FramePhase::Update, FramePhase::Render]
        );
    }

    #[test]
    fn runner_rejects_frames_before_start_or_after_stop() {
        let mut lifecycle = EngineLifecycle::new();
        let mut runner = FrameRunner::new(
            TickRate::new(60).unwrap(),
            CatchUpLimit::new(4).unwrap(),
        );

        assert_eq!(
            runner.run_frame(&lifecycle, Duration::from_secs(1)),
            Err(FrameRunnerError::LifecycleNotRunnable(EngineState::Created))
        );

        lifecycle.transition(EngineState::Stopping).unwrap();
        lifecycle.transition(EngineState::Stopped).unwrap();
        assert_eq!(
            runner.run_frame(&lifecycle, Duration::from_secs(1)),
            Err(FrameRunnerError::LifecycleNotRunnable(EngineState::Stopped))
        );
    }
}
