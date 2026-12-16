//! Adaptadores portáveis para tempo e serviços de plataforma.

use core::time::Duration;

pub const CRATE_NAME: &str = "aa_engine_platform";

/// Amostra temporal normalizada entregue pelo host.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct FrameTiming {
    elapsed: Duration,
    resumed_after_gap: bool,
}

impl FrameTiming {
    #[must_use]
    pub const fn elapsed(self) -> Duration {
        self.elapsed
    }

    /// Indica que o host observou um intervalo grande demais para ser tempo ativo.
    #[must_use]
    pub const fn resumed_after_gap(self) -> bool {
        self.resumed_after_gap
    }
}

/// Converte timestamps monotônicos fornecidos pelo host em deltas seguros.
/// Não consulta relógio algum. Intervalos iguais ou maiores que o limite são
/// tratados como suspensão: o baseline avança, mas o tempo inativo é descartado.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct FrameTimeTracker {
    previous: Option<Duration>,
    suspend_gap: Duration,
}

impl FrameTimeTracker {
    #[must_use]
    pub const fn new(suspend_gap: Duration) -> Self {
        Self {
            previous: None,
            suspend_gap,
        }
    }

    /// Recebe o timestamp monotônico atual do host. A primeira amostra é delta zero.
    pub fn sample(&mut self, now: Duration) -> FrameTiming {
        let Some(previous) = self.previous.replace(now) else {
            return FrameTiming {
                elapsed: Duration::ZERO,
                resumed_after_gap: false,
            };
        };
        let elapsed = now.saturating_sub(previous);
        if elapsed >= self.suspend_gap {
            FrameTiming {
                elapsed: Duration::ZERO,
                resumed_after_gap: true,
            }
        } else {
            FrameTiming {
                elapsed,
                resumed_after_gap: false,
            }
        }
    }

    /// Descarta o baseline; a próxima amostra não injeta tempo.
    pub fn reset(&mut self) {
        self.previous = None;
    }
}

#[cfg(test)]
mod tests {
    use super::FrameTimeTracker;
    use core::time::Duration;

    #[test]
    fn first_sample_establishes_baseline_without_advancing_time() {
        let mut tracker = FrameTimeTracker::new(Duration::from_secs(1));
        let timing = tracker.sample(Duration::from_secs(10));
        assert_eq!(timing.elapsed(), Duration::ZERO);
        assert!(!timing.resumed_after_gap());
    }

    #[test]
    fn normal_monotonic_samples_produce_elapsed_delta() {
        let mut tracker = FrameTimeTracker::new(Duration::from_secs(1));
        tracker.sample(Duration::from_secs(10));
        let timing = tracker.sample(Duration::from_millis(10_016));
        assert_eq!(timing.elapsed(), Duration::from_millis(16));
        assert!(!timing.resumed_after_gap());
    }

    #[test]
    fn long_gap_is_discarded_and_new_baseline_is_kept() {
        let mut tracker = FrameTimeTracker::new(Duration::from_secs(1));
        tracker.sample(Duration::from_secs(10));
        let resumed = tracker.sample(Duration::from_secs(70));
        assert_eq!(resumed.elapsed(), Duration::ZERO);
        assert!(resumed.resumed_after_gap());
        let next = tracker.sample(Duration::from_millis(70_016));
        assert_eq!(next.elapsed(), Duration::from_millis(16));
        assert!(!next.resumed_after_gap());
    }

    #[test]
    fn backwards_timestamp_never_injects_negative_time() {
        let mut tracker = FrameTimeTracker::new(Duration::from_secs(1));
        tracker.sample(Duration::from_secs(10));
        let timing = tracker.sample(Duration::from_secs(9));
        assert_eq!(timing.elapsed(), Duration::ZERO);
        assert!(!timing.resumed_after_gap());
    }

    #[test]
    fn reset_makes_the_next_sample_a_new_baseline() {
        let mut tracker = FrameTimeTracker::new(Duration::from_secs(1));
        tracker.sample(Duration::from_secs(10));
        tracker.reset();
        let timing = tracker.sample(Duration::from_secs(80));
        assert_eq!(timing.elapsed(), Duration::ZERO);
        assert!(!timing.resumed_after_gap());
    }
}
