//! Tipos e contratos portáveis. Sem I/O, janela, DOM ou APIs de SO.

pub const ENGINE_NAME: &str = "Aposentadoria Armada Engine";

/// Configuração global da engine.
///
/// A estrutura começa sem opções porque frequência de simulação, limites de
/// catch-up e políticas de tempo são configurados nos contratos específicos.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
#[non_exhaustive]
pub struct EngineConfig {}

/// Estado de alto nível do ciclo de vida da engine.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum EngineState {
    Created,
    Initialized,
    Running,
    Paused,
    Stopping,
    Stopped,
    Failed,
}

/// Erros de contrato da engine, independentes de plataforma.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum EngineError {
    InvalidStateTransition { from: EngineState, to: EngineState },
}

/// Controla transições de estado sem executar I/O ou acessar o runtime gráfico.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct EngineLifecycle {
    state: EngineState,
}

impl Default for EngineLifecycle {
    fn default() -> Self {
        Self::new()
    }
}

impl EngineLifecycle {
    /// Cria um ciclo de vida ainda não inicializado.
    #[must_use]
    pub const fn new() -> Self {
        Self {
            state: EngineState::Created,
        }
    }

    /// Retorna o estado atual.
    #[must_use]
    pub const fn state(&self) -> EngineState {
        self.state
    }

    /// Tenta avançar para um novo estado, validando o contrato de transição.
    pub fn transition(&mut self, next: EngineState) -> Result<(), EngineError> {
        let allowed = matches!(
            (self.state, next),
            (EngineState::Created, EngineState::Initialized)
                | (EngineState::Created, EngineState::Stopping)
                | (EngineState::Created, EngineState::Failed)
                | (EngineState::Initialized, EngineState::Running)
                | (EngineState::Initialized, EngineState::Stopping)
                | (EngineState::Initialized, EngineState::Failed)
                | (EngineState::Running, EngineState::Paused)
                | (EngineState::Running, EngineState::Stopping)
                | (EngineState::Running, EngineState::Failed)
                | (EngineState::Paused, EngineState::Running)
                | (EngineState::Paused, EngineState::Stopping)
                | (EngineState::Paused, EngineState::Failed)
                | (EngineState::Stopping, EngineState::Stopped)
                | (EngineState::Stopping, EngineState::Failed)
                | (EngineState::Failed, EngineState::Stopping)
        );

        if !allowed {
            return Err(EngineError::InvalidStateTransition {
                from: self.state,
                to: next,
            });
        }

        self.state = next;
        Ok(())
    }
}

/// Número lógico de atualizações efetivamente processadas pela simulação.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq, PartialOrd, Ord)]
pub struct Tick(u64);

impl Tick {
    #[must_use]
    pub const fn get(self) -> u64 {
        self.0
    }
}

/// Frequência configurada de atualizações fixas por segundo.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct TickRate(core::num::NonZeroU32);

impl TickRate {
    pub fn new(ticks_per_second: u32) -> Result<Self, ClockError> {
        core::num::NonZeroU32::new(ticks_per_second)
            .map(Self)
            .ok_or(ClockError::ZeroTickRate)
    }

    #[must_use]
    pub const fn ticks_per_second(self) -> u32 {
        self.0.get()
    }
}

/// Limite máximo de ticks que podem ser processados em um frame.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct CatchUpLimit(core::num::NonZeroU32);

impl CatchUpLimit {
    pub fn new(max_ticks_per_frame: u32) -> Result<Self, ClockError> {
        core::num::NonZeroU32::new(max_ticks_per_frame)
            .map(Self)
            .ok_or(ClockError::ZeroCatchUpLimit)
    }

    #[must_use]
    pub const fn max_ticks_per_frame(self) -> u32 {
        self.0.get()
    }
}

/// Orçamento criado uma vez por frame e consumido pelas atualizações daquele frame.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct FrameBudget {
    remaining: u32,
}

impl FrameBudget {
    #[must_use]
    pub const fn new(limit: CatchUpLimit) -> Self {
        Self {
            remaining: limit.max_ticks_per_frame(),
        }
    }

    #[must_use]
    pub const fn remaining(self) -> u32 {
        self.remaining
    }
}

/// Erros do relógio lógico e do orçamento de atualização.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum ClockError {
    ZeroTickRate,
    ZeroCatchUpLimit,
    TickCounterOverflow,
    PendingTickOverflow,
}

/// Resultado da injeção de tempo decorrido no relógio.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct TickAdvance {
    pub ticks_due: u64,
    pub pending_ticks: u64,
    pub current_tick: Tick,
}

/// Fração normalizada do próximo tick, usada somente na apresentação.
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct InterpolationAlpha(f64);

impl InterpolationAlpha {
    #[must_use]
    pub const fn get(self) -> f64 {
        self.0
    }
}

/// Resultado do consumo de ticks dentro do orçamento do frame.
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct TickConsumption {
    pub ticks_processed: u32,
    pub pending_ticks: u64,
    pub current_tick: Tick,
    pub interpolation_alpha: InterpolationAlpha,
}

/// Plano imutável das fases de um frame.
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct FramePlan {
    fixed_updates: u32,
    pending_ticks: u64,
    current_tick: Tick,
    interpolation_alpha: InterpolationAlpha,
}

impl FramePlan {
    #[must_use]
    pub const fn from_consumption(consumption: TickConsumption) -> Self {
        Self {
            fixed_updates: consumption.ticks_processed,
            pending_ticks: consumption.pending_ticks,
            current_tick: consumption.current_tick,
            interpolation_alpha: consumption.interpolation_alpha,
        }
    }

    #[must_use]
    pub const fn fixed_updates(self) -> u32 {
        self.fixed_updates
    }

    #[must_use]
    pub const fn pending_ticks(self) -> u64 {
        self.pending_ticks
    }

    #[must_use]
    pub const fn current_tick(self) -> Tick {
        self.current_tick
    }

    #[must_use]
    pub const fn interpolation_alpha(self) -> InterpolationAlpha {
        self.interpolation_alpha
    }

    /// Fases em ordem: cada FixedUpdate devido, um Update e um Render.
    #[must_use]
    pub const fn phases(self) -> FramePhaseIter {
        FramePhaseIter {
            fixed_updates_remaining: self.fixed_updates,
            next_non_fixed_phase: 0,
        }
    }
}

/// Fase de execução de um frame.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum FramePhase {
    FixedUpdate,
    Update,
    Render,
}

/// Iterador da ordem de fases de um frame.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct FramePhaseIter {
    fixed_updates_remaining: u32,
    next_non_fixed_phase: u8,
}

impl Iterator for FramePhaseIter {
    type Item = FramePhase;

    fn next(&mut self) -> Option<Self::Item> {
        if self.fixed_updates_remaining > 0 {
            self.fixed_updates_remaining -= 1;
            return Some(FramePhase::FixedUpdate);
        }

        let phase = match self.next_non_fixed_phase {
            0 => FramePhase::Update,
            1 => FramePhase::Render,
            _ => return None,
        };
        self.next_non_fixed_phase += 1;
        Some(phase)
    }
}

/// Relógio headless que recebe tempo decorrido do chamador.
///
/// O acumulador usa unidades racionais de nanossegundo × frequência, evitando
/// arredondar a duração de cada tick e acumular drift. O relógio não consulta
/// wall clock e mantém ticks pendentes até que o runtime os consuma.
#[derive(Clone, Debug, PartialEq, Eq)]
pub struct SimulationClock {
    rate: TickRate,
    tick: Tick,
    pending_ticks: u64,
    accumulated_units: u128,
}

impl SimulationClock {
    #[must_use]
    pub const fn new(rate: TickRate) -> Self {
        Self {
            rate,
            tick: Tick(0),
            pending_ticks: 0,
            accumulated_units: 0,
        }
    }

    #[must_use]
    pub const fn current_tick(&self) -> Tick {
        self.tick
    }

    #[must_use]
    pub const fn pending_ticks(&self) -> u64 {
        self.pending_ticks
    }

    #[must_use]
    pub const fn rate(&self) -> TickRate {
        self.rate
    }

    /// Fração de tick acumulada, sempre no intervalo [0, 1).
    #[must_use]
    pub fn interpolation_alpha(&self) -> InterpolationAlpha {
        InterpolationAlpha(self.accumulated_units as f64 / 1_000_000_000.0)
    }

    /// Cria um frame sem FixedUpdate, preservando ticks pendentes.
    #[must_use]
    pub fn idle_frame_plan(&self) -> FramePlan {
        FramePlan {
            fixed_updates: 0,
            pending_ticks: self.pending_ticks,
            current_tick: self.tick,
            interpolation_alpha: self.interpolation_alpha(),
        }
    }

    /// Injeta duração e acumula os ticks que ficaram devidos.
    ///
    /// Nenhum tick é considerado processado até passar por [Self::consume].
    /// O excedente não é descartado; permanece pendente para frames seguintes.
    pub fn advance(&mut self, elapsed: core::time::Duration) -> Result<TickAdvance, ClockError> {
        const NANOS_PER_SECOND: u128 = 1_000_000_000;

        let added_units = elapsed.as_nanos() * u128::from(self.rate.ticks_per_second());
        let total_units = self.accumulated_units + added_units;
        let due = total_units / NANOS_PER_SECOND;
        let due = u64::try_from(due).map_err(|_| ClockError::PendingTickOverflow)?;
        let pending_ticks = self
            .pending_ticks
            .checked_add(due)
            .ok_or(ClockError::PendingTickOverflow)?;

        self.accumulated_units = total_units % NANOS_PER_SECOND;
        self.pending_ticks = pending_ticks;

        Ok(TickAdvance {
            ticks_due: due,
            pending_ticks: self.pending_ticks,
            current_tick: self.tick,
        })
    }

    /// Processa somente os ticks cobertos pelo orçamento restante deste frame.
    ///
    /// O chamador deve criar um único [FrameBudget] por frame e compartilhá-lo
    /// entre todas as chamadas de consumo daquele frame.
    pub fn consume(&mut self, budget: &mut FrameBudget) -> Result<TickConsumption, ClockError> {
        let available = self.pending_ticks.min(u64::from(budget.remaining));
        let processed = u32::try_from(available).map_err(|_| ClockError::TickCounterOverflow)?;
        let next_tick = self
            .tick
            .0
            .checked_add(u64::from(processed))
            .ok_or(ClockError::TickCounterOverflow)?;

        self.pending_ticks -= u64::from(processed);
        self.tick = Tick(next_tick);
        budget.remaining -= processed;

        Ok(TickConsumption {
            ticks_processed: processed,
            pending_ticks: self.pending_ticks,
            current_tick: self.tick,
            interpolation_alpha: self.interpolation_alpha(),
        })
    }
}

#[cfg(test)]
mod tests {
    use super::{
        CatchUpLimit, ClockError, EngineConfig, EngineError, EngineLifecycle, EngineState,
        FrameBudget, FramePhase, FramePlan, SimulationClock, Tick, TickRate,
    };
    use core::time::Duration;

    #[test]
    fn lifecycle_starts_created_and_config_is_defaultable() {
        let lifecycle = EngineLifecycle::new();
        assert_eq!(lifecycle.state(), EngineState::Created);
        assert_eq!(EngineConfig::default(), EngineConfig {});
    }

    #[test]
    fn lifecycle_accepts_normal_start_pause_resume_and_shutdown() {
        let mut lifecycle = EngineLifecycle::new();

        for state in [
            EngineState::Initialized,
            EngineState::Running,
            EngineState::Paused,
            EngineState::Running,
            EngineState::Stopping,
            EngineState::Stopped,
        ] {
            assert_eq!(lifecycle.transition(state), Ok(()));
            assert_eq!(lifecycle.state(), state);
        }
    }

    #[test]
    fn lifecycle_rejects_skipping_initialization() {
        let mut lifecycle = EngineLifecycle::new();

        assert_eq!(
            lifecycle.transition(EngineState::Running),
            Err(EngineError::InvalidStateTransition {
                from: EngineState::Created,
                to: EngineState::Running,
            })
        );
        assert_eq!(lifecycle.state(), EngineState::Created);
    }

    #[test]
    fn failed_lifecycle_can_enter_cleanup_but_cannot_restart() {
        let mut lifecycle = EngineLifecycle::new();
        lifecycle.transition(EngineState::Failed).unwrap();

        assert_eq!(lifecycle.transition(EngineState::Stopping), Ok(()));
        assert_eq!(lifecycle.transition(EngineState::Stopped), Ok(()));
        assert!(lifecycle.transition(EngineState::Running).is_err());
    }

    #[test]
    fn stopped_lifecycle_is_terminal() {
        let mut lifecycle = EngineLifecycle::new();
        lifecycle.transition(EngineState::Stopping).unwrap();
        lifecycle.transition(EngineState::Stopped).unwrap();

        assert!(lifecycle.transition(EngineState::Running).is_err());
        assert_eq!(lifecycle.state(), EngineState::Stopped);
    }

    #[test]
    fn tick_rate_and_catch_up_limit_reject_zero() {
        assert_eq!(TickRate::new(0), Err(ClockError::ZeroTickRate));
        assert_eq!(CatchUpLimit::new(0), Err(ClockError::ZeroCatchUpLimit));
        assert_eq!(TickRate::new(60).unwrap().ticks_per_second(), 60);
        assert_eq!(CatchUpLimit::new(4).unwrap().max_ticks_per_frame(), 4);
    }

    #[test]
    fn simulation_clock_waits_for_a_complete_fixed_step_before_queuing() {
        let mut clock = SimulationClock::new(TickRate::new(10).unwrap());

        let first = clock.advance(Duration::from_millis(99)).unwrap();
        assert_eq!(first.ticks_due, 0);
        assert_eq!(first.pending_ticks, 0);
        assert_eq!(first.current_tick, Tick(0));

        let second = clock.advance(Duration::from_millis(1)).unwrap();
        assert_eq!(second.ticks_due, 1);
        assert_eq!(second.pending_ticks, 1);
        assert_eq!(second.current_tick, Tick(0));

        let mut budget = FrameBudget::new(CatchUpLimit::new(1).unwrap());
        let consumed = clock.consume(&mut budget).unwrap();
        assert_eq!(consumed.ticks_processed, 1);
        assert_eq!(consumed.current_tick, Tick(1));
    }

    #[test]
    fn catch_up_budget_caps_work_and_preserves_pending_ticks() {
        let mut clock = SimulationClock::new(TickRate::new(20).unwrap());
        clock.advance(Duration::from_millis(500)).unwrap();

        let mut first_frame = FrameBudget::new(CatchUpLimit::new(3).unwrap());
        assert_eq!(clock.consume(&mut first_frame).unwrap().ticks_processed, 3);
        assert_eq!(clock.consume(&mut first_frame).unwrap().ticks_processed, 0);
        assert_eq!(clock.pending_ticks(), 7);

        let mut next_frame = FrameBudget::new(CatchUpLimit::new(3).unwrap());
        assert_eq!(clock.consume(&mut next_frame).unwrap().ticks_processed, 3);
        assert_eq!(clock.pending_ticks(), 4);
        assert_eq!(clock.current_tick(), Tick(6));
    }

    #[test]
    fn fractional_tick_durations_do_not_accumulate_rounding_drift() {
        let mut clock = SimulationClock::new(TickRate::new(60).unwrap());

        for index in 0..60 {
            let nanos = if index < 40 { 16_666_667 } else { 16_666_666 };
            clock.advance(Duration::from_nanos(nanos)).unwrap();
            let mut budget = FrameBudget::new(CatchUpLimit::new(1).unwrap());
            clock.consume(&mut budget).unwrap();
        }

        assert_eq!(clock.current_tick(), Tick(60));
        assert_eq!(clock.pending_ticks(), 0);
    }

    #[test]
    fn equivalent_elapsed_sequences_produce_the_same_tick_state() {
        let rate = TickRate::new(60).unwrap();
        let mut one_delta = SimulationClock::new(rate);
        let mut split_deltas = SimulationClock::new(rate);

        one_delta.advance(Duration::from_secs(1)).unwrap();
        split_deltas
            .advance(Duration::from_nanos(16_666_666 * 60))
            .unwrap();
        split_deltas.advance(Duration::from_nanos(40)).unwrap();

        let mut one_budget = FrameBudget::new(CatchUpLimit::new(60).unwrap());
        let mut split_budget = FrameBudget::new(CatchUpLimit::new(60).unwrap());
        one_delta.consume(&mut one_budget).unwrap();
        split_deltas.consume(&mut split_budget).unwrap();

        assert_eq!(one_delta, split_deltas);
    }

    #[test]
    fn frame_plan_orders_fixed_updates_before_update_and_render() {
        let mut clock = SimulationClock::new(TickRate::new(10).unwrap());
        clock.advance(Duration::from_millis(250)).unwrap();
        let mut budget = FrameBudget::new(CatchUpLimit::new(2).unwrap());
        let consumption = clock.consume(&mut budget).unwrap();
        let plan = FramePlan::from_consumption(consumption);

        assert_eq!(
            plan.phases().collect::<Vec<_>>(),
            vec![
                FramePhase::FixedUpdate,
                FramePhase::FixedUpdate,
                FramePhase::Update,
                FramePhase::Render,
            ]
        );
        assert_eq!(plan.fixed_updates(), 2);
        assert_eq!(plan.pending_ticks(), 0);
        assert_eq!(plan.current_tick(), Tick(2));
    }

    #[test]
    fn frame_plan_keeps_update_and_render_when_no_fixed_tick_is_due() {
        let mut clock = SimulationClock::new(TickRate::new(60).unwrap());
        clock.advance(Duration::from_millis(5)).unwrap();
        let mut budget = FrameBudget::new(CatchUpLimit::new(4).unwrap());
        let plan = FramePlan::from_consumption(clock.consume(&mut budget).unwrap());

        assert_eq!(
            plan.phases().collect::<Vec<_>>(),
            vec![FramePhase::Update, FramePhase::Render]
        );
        assert_eq!(plan.interpolation_alpha().get(), 0.3);
        assert_eq!(plan.current_tick(), Tick(0));
    }

    #[test]
    fn interpolation_alpha_stays_below_one_and_does_not_change_tick() {
        let mut clock = SimulationClock::new(TickRate::new(10).unwrap());
        clock.advance(Duration::from_millis(150)).unwrap();
        let mut budget = FrameBudget::new(CatchUpLimit::new(1).unwrap());
        let plan = FramePlan::from_consumption(clock.consume(&mut budget).unwrap());

        assert_eq!(plan.current_tick(), Tick(1));
        assert_eq!(plan.pending_ticks(), 0);
        assert_eq!(plan.interpolation_alpha().get(), 0.5);
    }

    #[test]
    fn frame_plan_preserves_backlog_without_changing_authoritative_tick() {
        let mut clock = SimulationClock::new(TickRate::new(10).unwrap());
        clock.advance(Duration::from_secs(1)).unwrap();
        let mut budget = FrameBudget::new(CatchUpLimit::new(2).unwrap());
        let plan = FramePlan::from_consumption(clock.consume(&mut budget).unwrap());

        assert_eq!(plan.fixed_updates(), 2);
        assert_eq!(plan.pending_ticks(), 8);
        assert_eq!(plan.current_tick(), Tick(2));
        assert_eq!(clock.current_tick(), Tick(2));
    }

    #[test]
    fn pending_tick_overflow_does_not_mutate_clock_state() {
        let mut clock = SimulationClock::new(TickRate::new(1).unwrap());
        clock.advance(Duration::MAX).unwrap();
        let before = clock.clone();

        assert_eq!(
            clock.advance(Duration::from_secs(1)),
            Err(ClockError::PendingTickOverflow)
        );
        assert_eq!(clock, before);
    }

    #[test]
    fn tick_counter_overflow_does_not_consume_budget_or_pending_ticks() {
        let mut clock = SimulationClock::new(TickRate::new(1).unwrap());
        clock.tick = Tick(u64::MAX);
        clock.pending_ticks = 1;
        let before = clock.clone();
        let mut budget = FrameBudget::new(CatchUpLimit::new(1).unwrap());

        assert_eq!(
            clock.consume(&mut budget),
            Err(ClockError::TickCounterOverflow)
        );
        assert_eq!(clock, before);
        assert_eq!(budget.remaining(), 1);
    }
}
