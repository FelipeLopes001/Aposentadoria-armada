use std::time::Instant;
use bevy_ecs::prelude::*;

const ENTITY_COUNT: usize = 20_000;
const TICKS: usize = 120;
const DT: f32 = 1.0 / 60.0;

#[derive(Component, Clone, Copy)]
struct Position { x: f32, y: f32 }

#[derive(Component, Clone, Copy)]
struct Velocity { x: f32, y: f32 }

#[derive(Component, Clone, Copy)]
struct Health(u16);

#[derive(Component, Clone, Copy)]
struct Kind(u8);

fn run_bevy() -> (u128, f64) {
    let mut world = World::new();
    for i in 0..ENTITY_COUNT {
        world.spawn((
            Position { x: i as f32, y: (i % 97) as f32 },
            Velocity { x: 1.25, y: -0.5 },
            Health(100),
            Kind((i % 6) as u8),
        ));
    }

    let started = Instant::now();
    for _ in 0..TICKS {
        let mut query = world.query::<(&mut Position, &Velocity, &Health, &Kind)>();
        for (mut position, velocity, health, kind) in query.iter_mut(&mut world) {
            let modifier = 1.0 + (kind.0 as f32 * 0.001) + (health.0 as f32 * 0.00001);
            position.x += velocity.x * DT * modifier;
            position.y += velocity.y * DT;
        }
    }
    let elapsed = started.elapsed().as_micros();
    let checksum = world.query::<&Position>().iter(&world).map(|p| (p.x + p.y) as f64).sum();
    (elapsed, checksum)
}

// Deliberately small fixed-layout ECS-like baseline: dense arrays and generation
// checked handles. It is a benchmark candidate, not production engine code.
#[derive(Clone, Copy)]
struct Entity { index: usize, generation: u32 }

struct MiniWorld {
    generations: Vec<u32>,
    alive: Vec<bool>,
    positions: Vec<Position>,
    velocities: Vec<Velocity>,
    health: Vec<Health>,
    kinds: Vec<Kind>,
}

impl MiniWorld {
    fn new() -> Self {
        Self {
            generations: vec![1; ENTITY_COUNT],
            alive: vec![true; ENTITY_COUNT],
            positions: (0..ENTITY_COUNT).map(|i| Position { x: i as f32, y: (i % 97) as f32 }).collect(),
            velocities: vec![Velocity { x: 1.25, y: -0.5 }; ENTITY_COUNT],
            health: vec![Health(100); ENTITY_COUNT],
            kinds: (0..ENTITY_COUNT).map(|i| Kind((i % 6) as u8)).collect(),
        }
    }
    fn handle(&self, index: usize) -> Entity { Entity { index, generation: self.generations[index] } }
    fn is_alive(&self, entity: Entity) -> bool {
        self.alive.get(entity.index).copied().unwrap_or(false)
            && self.generations.get(entity.index).copied() == Some(entity.generation)
    }
}

fn run_mini() -> (u128, f64, bool) {
    let mut world = MiniWorld::new();
    let first = world.handle(0);
    let started = Instant::now();
    for _ in 0..TICKS {
        for i in 0..ENTITY_COUNT {
            if !world.alive[i] { continue; }
            let velocity = world.velocities[i];
            let health = world.health[i];
            let kind = world.kinds[i];
            let modifier = 1.0 + (kind.0 as f32 * 0.001) + (health.0 as f32 * 0.00001);
            world.positions[i].x += velocity.x * DT * modifier;
            world.positions[i].y += velocity.y * DT;
        }
    }
    let elapsed = started.elapsed().as_micros();
    let checksum = world.positions.iter().map(|p| (p.x + p.y) as f64).sum();
    (elapsed, checksum, world.is_alive(first))
}

fn main() {
    let (bevy_us, bevy_sum) = run_bevy();
    let (mini_us, mini_sum, handle_valid) = run_mini();
    println!("ECS comparison workload: {ENTITY_COUNT} entities, {TICKS} fixed updates");
    println!("bevy_ecs 0.20.1: {bevy_us} us; checksum={bevy_sum:.4}");
    println!("fixed-layout baseline: {mini_us} us; checksum={mini_sum:.4}; generation_handle_valid={handle_valid}");
    println!("NOTE: this is an exploratory microbenchmark, not a production performance claim.");
    assert!(handle_valid, "generation-checked entity handle unexpectedly invalid");
    assert!((bevy_sum - mini_sum).abs() < 100.0, "simulation checksums diverged");
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn bevy_and_fixed_layout_produce_matching_simulation_checksums() {
        let (_, bevy_sum) = run_bevy();
        let (_, mini_sum, _) = run_mini();
        assert!((bevy_sum - mini_sum).abs() < 100.0);
    }

    #[test]
    fn generation_checked_handle_rejects_recycled_entity() {
        let mut world = MiniWorld::new();
        let old_handle = world.handle(0);
        assert!(world.is_alive(old_handle));

        world.generations[0] = world.generations[0].wrapping_add(1);
        assert!(!world.is_alive(old_handle));
    }

    #[test]
    fn generation_checked_handle_rejects_out_of_bounds_index() {
        let world = MiniWorld::new();
        let invalid = Entity { index: ENTITY_COUNT, generation: 1 };
        assert!(!world.is_alive(invalid));
    }
}
