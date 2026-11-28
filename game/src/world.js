// The game's rules and state, with no drawing and no browser in it: Giblet the turkey runs
// right on his own across three stages, the world scrolls past him, and the player jumps,
// slides and hides. Obstacles, corn, haystacks and the farmer all live here; step() advances
// one fixed step and returns what happened as bit flags, so the caller can react without the
// world knowing about screens or sound. Nothing here allocates after createWorld returns.
import { CORN, FARMER, FIELD, LIVES, OBSTACLE, POOL_SIZE, SCORE, STAGES, TURKEY, TURKEY_X } from './config.js';
import { createFarmer } from './farmer.js';

export const KIND_FENCE = 0;
export const KIND_BALE = 1;
export const KIND_OVEN = 2;
export const KIND_CLEAVER = 3;

export const EVENT_HIT = 1;
export const EVENT_CORN = 2;
export const EVENT_OVER = 4;
export const EVENT_STAGE = 8;
export const EVENT_ESCAPED = 16;
export const EVENT_LUNGE_MISS = 32;
export const EVENT_SPOTTED = 64;

/** Pixels of run that make one metre of distance. */
const PX_PER_METRE = 50;
/** Collision forgiveness: the turkey's box shrinks this far on each side. */
const FORGIVE = 6;

function overlaps(a, b) {
  return a.x + FORGIVE < b.x + b.width && a.x + a.width - FORGIVE > b.x
    && a.y < b.y + b.height && a.y + a.height > b.y;
}

export function createWorld(random) {
  const turkey = {
    x: TURKEY_X, y: FIELD.groundY - TURKEY.standHeight,
    width: TURKEY.width, height: TURKEY.standHeight,
    vy: 0, grounded: true, slideTimer: 0, hidden: false, hideTimer: 0, invulnerable: 0,
  };
  const obstacles = [];
  const corns = [];
  const haystacks = [];
  for (let index = 0; index < POOL_SIZE; index += 1) {
    obstacles.push({ active: false, kind: KIND_FENCE, x: 0, y: 0, width: 0, height: 0, speed: 0 });
    corns.push({ active: false, x: 0, y: 0, size: CORN.size });
    haystacks.push({ active: false, x: 0, width: 110 });
  }
  const farmer = createFarmer();
  const state = {
    turkey, obstacles, corns, haystacks, farmer: farmer.state,
    score: 0, lives: LIVES, stage: 1, distance: 0, speed: STAGES[0].speed,
    cornGot: 0, cornSpawned: 0, stageCornGot: 0, stageCornSpawned: 0,
    stageHits: 0, stars: [0, 0, 0], banner: 0, bannerText: '', runTime: 0,
  };
  let spawnTimer = 1.2;
  let hayTimer = 9;

  function reset() {
    turkey.y = FIELD.groundY - TURKEY.standHeight;
    turkey.height = TURKEY.standHeight;
    turkey.vy = 0;
    turkey.grounded = true;
    turkey.slideTimer = 0;
    turkey.hidden = false;
    turkey.hideTimer = 0;
    turkey.invulnerable = 0;
    for (const item of obstacles) item.active = false;
    for (const item of corns) item.active = false;
    for (const item of haystacks) item.active = false;
    farmer.reset(FARMER.startGap);
    state.score = 0;
    state.lives = LIVES;
    state.stage = 1;
    state.distance = 0;
    state.speed = STAGES[0].speed;
    state.cornGot = 0;
    state.cornSpawned = 0;
    state.stageCornGot = 0;
    state.stageCornSpawned = 0;
    state.stageHits = 0;
    state.stars = [0, 0, 0];
    state.banner = 0;
    state.bannerText = '';
    state.runTime = 0;
    spawnTimer = 1.2;
    hayTimer = 9;
  }

  function freeObstacle() {
    for (let index = 0; index < obstacles.length; index += 1) {
      if (!obstacles[index].active) return obstacles[index];
    }
    return null;
  }

  function freeCorn() {
    for (let index = 0; index < corns.length; index += 1) {
      if (!corns[index].active) return corns[index];
    }
    return null;
  }

  function freeHay() {
    for (let index = 0; index < haystacks.length; index += 1) {
      if (!haystacks[index].active) return haystacks[index];
    }
    return null;
  }

  function spawnCornLine(x, y) {
    for (let index = 0; index < 3; index += 1) {
      const corn = freeCorn();
      if (corn === null) return;
      corn.active = true;
      corn.x = x + index * 44;
      corn.y = y;
      state.cornSpawned += 1;
      state.stageCornSpawned += 1;
    }
  }

  function spawnObstacle() {
    const stage = state.stage;
    const roll = random();
    const item = freeObstacle();
    if (item === null) return;
    const x = FIELD.width + 40;
    if (stage === 1) {
      if (roll < 0.42) {
        item.kind = KIND_FENCE;
        item.width = OBSTACLE.fenceWidth;
        item.height = OBSTACLE.fenceHeight;
      } else if (roll < 0.78) {
        item.kind = KIND_BALE;
        item.width = OBSTACLE.baleWidth;
        item.height = OBSTACLE.baleHeight;
      } else {
        spawnCornLine(x, FIELD.groundY - 40);
        return;
      }
    } else if (stage === 2) {
      if (roll < 0.25) {
        item.kind = KIND_FENCE;
        item.width = OBSTACLE.fenceWidth;
        item.height = OBSTACLE.fenceHeight;
      } else if (roll < 0.45) {
        item.kind = KIND_BALE;
        item.width = OBSTACLE.baleWidth;
        item.height = OBSTACLE.baleHeight;
      } else if (roll < 0.75) {
        item.kind = KIND_OVEN;
        item.width = OBSTACLE.ovenWidth;
        item.height = OBSTACLE.ovenHeight;
      } else {
        item.kind = KIND_CLEAVER;
        item.width = OBSTACLE.cleaverWidth;
        item.height = OBSTACLE.cleaverHeight;
      }
    } else if (roll < 0.2) {
      item.kind = KIND_FENCE;
      item.width = OBSTACLE.fenceWidth;
      item.height = OBSTACLE.fenceHeight;
    } else if (roll < 0.35) {
      item.kind = KIND_BALE;
      item.width = OBSTACLE.baleWidth;
      item.height = OBSTACLE.baleHeight;
    } else if (roll < 0.65) {
      item.kind = KIND_OVEN;
      item.width = OBSTACLE.ovenWidth;
      item.height = OBSTACLE.ovenHeight;
    } else {
      item.kind = KIND_CLEAVER;
      item.width = OBSTACLE.cleaverWidth;
      item.height = OBSTACLE.cleaverHeight;
    }
    item.active = true;
    item.x = x;
    if (item.kind === KIND_CLEAVER) item.y = FIELD.groundY - 64;
    else item.y = FIELD.groundY - item.height;
    // Half the fences and bales carry a corn arc over them: jump to collect.
    if ((item.kind === KIND_FENCE || item.kind === KIND_BALE) && random() < 0.5) {
      spawnCornLine(x - 30, FIELD.groundY - 190);
    }
  }

  function spawnHaystack() {
    const hay = freeHay();
    if (hay === null) return;
    hay.active = true;
    hay.x = FIELD.width + 40;
  }

  function rightmostObstacle() {
    let rightmost = null;
    for (let index = 0; index < obstacles.length; index += 1) {
      const item = obstacles[index];
      if (!item.active) continue;
      if (rightmost === null || item.x > rightmost.x) rightmost = item;
    }
    return rightmost;
  }

  function finishStage() {
    const pct = state.stageCornSpawned === 0 ? 1 : state.stageCornGot / state.stageCornSpawned;
    const stars = state.stageHits === 0 && pct >= 0.6 ? 3 : state.stageHits <= 1 && pct >= 0.35 ? 2 : 1;
    state.stars[state.stage - 1] = stars;
    state.score += SCORE.stageBonus;
    state.stageCornGot = 0;
    state.stageCornSpawned = 0;
    state.stageHits = 0;
  }

  /**
   * One fixed step. `controls` is { jump, slide, hide } for this step: jump is an edge (true
   * only on the press), slide and hide are held. With `harmless` set (the title screen's
   * backdrop) the world scrolls but nothing scores and nothing hurts the turkey.
   */
  function step(dt, controls, harmless) {
    let events = 0;
    state.runTime += dt;
    const cfg = STAGES[state.stage - 1];
    state.speed = cfg.speed;
    state.distance += (state.speed * dt) / PX_PER_METRE;
    if (!harmless) state.score += (state.speed * dt) / PX_PER_METRE * SCORE.perMetre;
    if (state.banner > 0) state.banner -= dt;

    // The turkey: jump, slide, hide, gravity. A jump cancels a slide, so a slide never
    // swallows the jump the fence behind a cleaver needs.
    if (controls.slide && turkey.grounded && !turkey.hidden) turkey.slideTimer = TURKEY.slideSeconds;
    if (turkey.slideTimer > 0) turkey.slideTimer = Math.max(0, turkey.slideTimer - dt);
    if (controls.jump && turkey.grounded && !turkey.hidden) {
      turkey.slideTimer = 0;
      turkey.vy = -TURKEY.jumpVelocity;
      turkey.grounded = false;
      turkey.y = FIELD.groundY - TURKEY.standHeight;
    }
    turkey.height = turkey.slideTimer > 0 ? TURKEY.slideHeight : TURKEY.standHeight;
    // Snap to the ground when grounded: a slide changes the turkey's height, and without
    // the snap he would fall the difference and clip a fence or a cleaver on the way down.
    if (turkey.grounded) turkey.y = FIELD.groundY - turkey.height;
    turkey.vy += TURKEY.gravity * dt;
    turkey.y += turkey.vy * dt;
    if (turkey.y >= FIELD.groundY - turkey.height) {
      turkey.y = FIELD.groundY - turkey.height;
      turkey.vy = 0;
      turkey.grounded = true;
    } else {
      turkey.grounded = false;
    }
    if (turkey.invulnerable > 0) turkey.invulnerable = Math.max(0, turkey.invulnerable - dt);

    // Hiding: hold hide while overlapping a haystack, on the ground.
    let onHay = false;
    for (let index = 0; index < haystacks.length; index += 1) {
      const hay = haystacks[index];
      if (hay.active && turkey.x + turkey.width > hay.x && turkey.x < hay.x + hay.width) onHay = true;
    }
    if (controls.hide && onHay && turkey.grounded && !harmless) {
      if (!turkey.hidden) {
        turkey.hidden = true;
        turkey.hideTimer = TURKEY.hideSeconds;
      }
    }
    if (turkey.hidden) {
      turkey.hideTimer -= dt;
      if (turkey.hideTimer <= 0 || !onHay || !controls.hide) turkey.hidden = false;
    }

    // Spawning.
    spawnTimer -= dt;
    if (spawnTimer <= 0) {
      const rightmost = rightmostObstacle();
      if (rightmost === null || rightmost.x < FIELD.width - cfg.minGap) {
        spawnObstacle();
        spawnTimer = cfg.spawn * (0.85 + random() * 0.3);
      } else {
        spawnTimer = 0.15;
      }
    }
    if (state.stage < 3) {
      hayTimer -= dt;
      if (hayTimer <= 0) {
        spawnHaystack();
        hayTimer = 16 + random() * 10;
      }
    }

    // Scroll everything left. Cleavers fly at the scroll speed, not faster: a faster
    // cleaver would overtake the fence ahead of it and break the spacing between hazards.
    for (let index = 0; index < obstacles.length; index += 1) {
      const item = obstacles[index];
      if (!item.active) continue;
      item.x -= state.speed * dt;
      if (item.x + item.width < 0) item.active = false;
    }
    for (let index = 0; index < corns.length; index += 1) {
      const corn = corns[index];
      if (!corn.active) continue;
      corn.x -= state.speed * dt;
      if (corn.x + corn.size < 0) corn.active = false;
    }
    for (let index = 0; index < haystacks.length; index += 1) {
      const hay = haystacks[index];
      if (!hay.active) continue;
      hay.x -= state.speed * dt;
      if (hay.x + hay.width < 0) hay.active = false;
    }

    if (harmless) return events;

    // Collisions with obstacles.
    let stumbled = false;
    if (!turkey.hidden && turkey.invulnerable === 0) {
      for (let index = 0; index < obstacles.length; index += 1) {
        const item = obstacles[index];
        if (!item.active) continue;
        if (!overlaps(turkey, item)) continue;
        item.active = false;
        state.lives -= 1;
        state.stageHits += 1;
        turkey.invulnerable = TURKEY.invulnerable;
        stumbled = true;
        events |= EVENT_HIT;
        if (state.lives === 0) {
          events |= EVENT_OVER;
          return events;
        }
        break;
      }
    }

    // Corn.
    if (!turkey.hidden) {
      for (let index = 0; index < corns.length; index += 1) {
        const corn = corns[index];
        if (!corn.active) continue;
        if (overlaps(turkey, { x: corn.x, y: corn.y, width: corn.size, height: corn.size })) {
          corn.active = false;
          state.score += SCORE.cornPoints;
          state.cornGot += 1;
          state.stageCornGot += 1;
          events |= EVENT_CORN;
        }
      }
    }

    // The farmer.
    const before = farmer.state.mode;
    const outcome = farmer.step(dt, {
      airborne: !turkey.grounded,
      hidden: turkey.hidden,
      stumbled,
    }, FARMER);
    if (before !== 'lunge' && farmer.state.mode === 'lunge') events |= EVENT_SPOTTED;
    if (outcome === 'lunge-missed') events |= EVENT_LUNGE_MISS;
    if (outcome === 'lunge-caught' && turkey.invulnerable === 0) {
      state.lives -= 1;
      state.stageHits += 1;
      turkey.invulnerable = TURKEY.invulnerable;
      events |= EVENT_HIT;
      if (state.lives === 0) {
        events |= EVENT_OVER;
        return events;
      }
    }

    // Stage ends and the escape.
    if (state.distance >= STAGES[2].end) {
      finishStage();
      events |= EVENT_ESCAPED;
      return events;
    }
    if (state.stage < 3 && state.distance >= STAGES[state.stage - 1].end) {
      finishStage();
      state.stage += 1;
      state.banner = 2.2;
      state.bannerText = `STAGE ${state.stage} — ${STAGES[state.stage - 1].name}`;
      events |= EVENT_STAGE;
    }
    return events;
  }

  reset();
  return { state, reset, step };
}
