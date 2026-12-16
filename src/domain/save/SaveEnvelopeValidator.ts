import {
  CURRENT_SAVE_FORMAT_VERSION,
  SAVE_FORMAT,
  type SaveEnvelope
} from './SaveEnvelope';
import type { GameState } from './GameState';

export type SaveValidationResult =
  | { valid: true; value: SaveEnvelope }
  | { valid: false; reason: string };

type UnknownRecord = Record<string, unknown>;

const isRecord = (value: unknown): value is UnknownRecord =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const isFiniteNumber = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value);

const isNonEmptyString = (value: unknown): value is string =>
  typeof value === 'string' && value.trim().length > 0;

const isDateString = (value: unknown): value is string =>
  typeof value === 'string' &&
  value.trim().length > 0 &&
  Number.isFinite(Date.parse(value));

const isStringArray = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every(isNonEmptyString);

const isNumericRecord = (value: unknown): value is Record<string, number> =>
  isRecord(value) && Object.values(value).every(isFiniteNumber);

const isNonNegativeNumericRecord = (value: unknown): value is Record<string, number> =>
  isNumericRecord(value) && Object.values(value).every(number => number >= 0);

const isFacing = (value: unknown): value is GameState['player']['facing'] =>
  value === 'up' || value === 'down' || value === 'left' || value === 'right';

const isSeason = (value: unknown): value is GameState['world']['season'] =>
  value === 'spring' || value === 'summer' || value === 'autumn' || value === 'winter';

const isWeather = (value: unknown): value is GameState['world']['weather'] =>
  value === 'sunny' || value === 'rain' || value === 'wind' || value === 'storm';

const isAssignment = (value: unknown): value is GameState['creatures'][number]['assignment'] =>
  value === 'home' || value === 'farm' || value === 'companion' || value === 'rest';

export function isGameState(value: unknown): value is GameState {
  if (!isRecord(value)) return false;

  const player = value.player;
  const world = value.world;
  const farm = value.farm;
  const vehicle = value.vehicle;
  const house = value.house;

  if (!isRecord(player) ||
      !isFiniteNumber(player.x) ||
      !isFiniteNumber(player.y) ||
      !isFacing(player.facing) ||
      !isFiniteNumber(player.health) ||
      !isFiniteNumber(player.stamina)) return false;

  if (!isRecord(world) ||
      !Number.isInteger(world.day) || !isFiniteNumber(world.day) || world.day < 1 ||
      !isSeason(world.season) ||
      !Number.isInteger(world.hour) || !isFiniteNumber(world.hour) || world.hour < 0 || world.hour > 23 ||
      !Number.isInteger(world.minute) || !isFiniteNumber(world.minute) || world.minute < 0 || world.minute > 59 ||
      !isWeather(world.weather)) return false;

  if (!isRecord(farm) ||
      !isStringArray(farm.tilled) ||
      !isStringArray(farm.watered) ||
      !isRecord(farm.crops)) return false;

  for (const crop of Object.values(farm.crops)) {
    if (!isRecord(crop) ||
        !isNonEmptyString(crop.plantId) ||
        !isFiniteNumber(crop.plantedDay) ||
        !isFiniteNumber(crop.growth)) return false;
  }

  if (!isNonEmptyString(value.selectedTool) ||
      !isNonNegativeNumericRecord(value.inventory) ||
      !isFiniteNumber(value.money) || value.money < 0) return false;

  if (!isRecord(vehicle) ||
      !isFiniteNumber(vehicle.x) ||
      !isFiniteNumber(vehicle.y) ||
      !isFiniteNumber(vehicle.fuel) || vehicle.fuel < 0 ||
      !isStringArray(vehicle.upgrades)) return false;

  if (!isNonNegativeNumericRecord(value.skills)) return false;

  if (!isRecord(house) ||
      !Number.isInteger(house.stage) || !isFiniteNumber(house.stage) || house.stage < 0 ||
      !isStringArray(house.unlockedRooms) ||
      !isNonNegativeNumericRecord(house.storage)) return false;

  if (!Array.isArray(value.animals) || !value.animals.every(animal =>
    isRecord(animal) &&
    isNonEmptyString(animal.id) &&
    isNonEmptyString(animal.speciesId) &&
    typeof animal.name === 'string' &&
    isFiniteNumber(animal.health) &&
    isFiniteNumber(animal.happiness) &&
    typeof animal.fed === 'boolean'
  )) return false;

  if (!Array.isArray(value.creatures) || !value.creatures.every(creature =>
    isRecord(creature) &&
    isNonEmptyString(creature.id) &&
    isNonEmptyString(creature.speciesId) &&
    isFiniteNumber(creature.trust) &&
    isAssignment(creature.assignment)
  )) return false;

  if (!Array.isArray(value.spirits) || !value.spirits.every(spirit =>
    isRecord(spirit) &&
    isNonEmptyString(spirit.spiritId) &&
    isFiniteNumber(spirit.pactLevel) &&
    typeof spirit.active === 'boolean' &&
    isNonEmptyString(spirit.sanctuaryId)
  )) return false;

  return true;
}

export function validateSaveEnvelope(value: unknown): SaveValidationResult {
  if (!isRecord(value)) return { valid: false, reason: 'O envelope do save precisa ser um objeto.' };
  if (value.format !== SAVE_FORMAT) return { valid: false, reason: 'Formato de save desconhecido.' };
  if (!Number.isInteger(value.formatVersion) || !isFiniteNumber(value.formatVersion) || value.formatVersion < 1) {
    return { valid: false, reason: 'Versão do formato inválida.' };
  }
  if (value.formatVersion > CURRENT_SAVE_FORMAT_VERSION) {
    return { valid: false, reason: 'Versão futura do save não é suportada.' };
  }
  if (value.formatVersion !== CURRENT_SAVE_FORMAT_VERSION) {
    return { valid: false, reason: 'Versão do save requer migração.' };
  }
  if (!isNonEmptyString(value.saveId)) return { valid: false, reason: 'Identificador do save inválido.' };
  if (!isDateString(value.createdAt) || !isDateString(value.updatedAt)) {
    return { valid: false, reason: 'Datas do save inválidas.' };
  }
  if (!isNonEmptyString(value.gameVersion)) return { valid: false, reason: 'Versão do jogo inválida.' };
  if (!isGameState(value.state)) return { valid: false, reason: 'Estado do jogo inválido ou incompleto.' };

  return { valid: true, value: value as unknown as SaveEnvelope };
}

export function isSaveEnvelope(value: unknown): value is SaveEnvelope {
  return validateSaveEnvelope(value).valid;
}
