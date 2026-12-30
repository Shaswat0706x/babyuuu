/**
 * Core gameplay constants, forgiving collision helpers,
 * biome-scoped obstacle spawning, and localStorage persistence.
 */

export const LANE_WIDTH = 2.45;
export const LANES = [-LANE_WIDTH, 0, LANE_WIDTH]; // 0 = left, 1 = centre, 2 = right

export const GAME_CONFIG = {
  baseSpeed: 10.8,
  maxSpeed: 14.8,
  speedRampPerMemory: 0.44,
  jumpVelocity: 11.4,
  gravity: 28.5,
  slideDuration: 0.72,
  laneSwitchSpeed: 13.8,
  memoryIntervalDistance: 62,
  firstMemoryDistance: 34,
  finalDestinationOffset: 62,
  obstacleSpawnMinGap: 27,
  obstacleSpawnMaxGap: 37,
  segmentLength: 26,
  trackVisibleAhead: 136,
  trackDespawnBehind: 22,
  invincibilityAfterHit: 1.85,
  invincibilityAfterMemory: 1.9,
};

const STORAGE_KEY = 'our_little_memory_run_unlocked_v1';
const CHARACTER_STORAGE_KEY = 'our_little_memory_run_character_v1';

export function loadUnlockedMemoryIds() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveUnlockedMemoryIds(ids) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...new Set(ids)]));
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

export function loadSelectedCharacter() {
  try {
    const val = localStorage.getItem(CHARACTER_STORAGE_KEY);
    return val === 'boy' || val === 'girl' ? val : 'girl';
  } catch {
    return 'girl';
  }
}

export function saveSelectedCharacter(charId) {
  try {
    localStorage.setItem(CHARACTER_STORAGE_KEY, charId);
  } catch {
    // Ignore storage errors
  }
}

/**
 * Generates an obstacle wave strictly tagged with the active biomeId.
 * Always leaves at least one completely open lane and keeps waves graceful & fair.
 */
let nextObsId = 1;
export function createObstacleWave(worldZ, difficulty = 0, forbiddenLane = null, biomeId = 'city') {
  const waves = [];
  const laneIndices = [0, 1, 2];

  const wantTwo = difficulty > 0.3 && Math.random() < 0.25 + difficulty * 0.25;
  const count = wantTwo ? 2 : 1;

  const available = [...laneIndices].sort(() => Math.random() - 0.5);
  const chosen = [];
  for (const lane of available) {
    if (chosen.length >= count) break;
    if (forbiddenLane !== null && lane === forbiddenLane) continue;
    chosen.push(lane);
  }

  for (const lane of chosen) {
    const roll = Math.random();
    let type = 'hurdle'; // jump over
    if (roll < 0.38) {
      type = 'hurdle';
    } else if (roll < 0.72) {
      type = 'arch'; // slide under
    } else {
      type = 'monolith'; // tall crystal/ruin/pillar -> change lanes
    }

    waves.push({
      id: nextObsId++,
      type,
      biomeId,
      lane,
      x: LANES[lane],
      z: worldZ,
      hit: false,
    });
  }

  return waves;
}

/**
 * Forgiving collision check between player and a biome-matched fantasy obstacle.
 */
export function checkObstacleCollision({ playerX, playerY, isSliding, obstacle }) {
  if (obstacle.hit) return false;

  const dx = Math.abs(playerX - obstacle.x);
  const dz = Math.abs(obstacle.z);

  const maxDx = obstacle.type === 'monolith' ? 0.9 : 0.84;
  if (dx > maxDx) return false;

  if (obstacle.type === 'hurdle') {
    return dz < 0.52 && playerY < 0.72;
  }

  if (obstacle.type === 'arch') {
    if (isSliding) return false;
    return dz < 0.5 && playerY < 1.92;
  }

  if (obstacle.type === 'monolith' || obstacle.type === 'tram') {
    return dz < 1.65 && playerY < 2.15;
  }

  return false;
}

/**
 * Generous collectible pickup detection so the player feels great grabbing memories.
 */
export function checkCollectibleCollision({ playerX, playerY, collectible }) {
  if (collectible.collected) return false;
  const dx = Math.abs(playerX - collectible.x);
  const dz = Math.abs(collectible.z);
  const dy = Math.abs(playerY + 1.0 - 1.38);
  return dx < 1.35 && dz < 1.45 && dy < 1.75;
}
