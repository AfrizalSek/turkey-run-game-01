// Headless autopilot check (Node, no browser): plays the real world rules with the same
// autopilot the screenshot scenes use, across several seeds, and reports whether the run
// can be escaped, how many lives are left, and whether the same seed always gives the same
// result. Run: node tools/verify.mjs
import { createRandom } from '../game/src/random.js';
import { createWorld, EVENT_ESCAPED, EVENT_OVER } from '../game/src/world.js';
import { stageShot } from '../game/src/shots.js';

const seeds = [20261128, 1, 7, 42, 12345, 999];
let failures = 0;

for (const seed of seeds) {
  const world = createWorld(createRandom(seed));
  const scene = stageShot('win', world);
  const state = world.state;
  const escaped = scene.screen === 'win';
  console.log(
    `seed ${seed}: screen=${scene.screen} escaped=${escaped} lives=${state.lives} ` +
    `score=${Math.round(state.score)} distance=${Math.floor(state.distance)}m ` +
    `stage=${state.stage} corn=${state.cornGot}/${state.cornSpawned} stars=${state.stars.join('')}`,
  );
  if (!escaped) failures += 1;
}

// The end scene's short-sighted pilot must get caught: it proves the hazards can hurt.
{
  const world = createWorld(createRandom(20261128));
  const scene = stageShot('end', world);
  console.log(`end scene seed 20261128: screen=${scene.screen} lives=${world.state.lives} distance=${Math.floor(world.state.distance)}m`);
  if (scene.screen !== 'over') {
    console.log('NOTE: end pilot survived; the end screenshot would show play, not the caught screen');
    failures += 1;
  }
}

// Determinism: the same seed twice must give the same run.
{
  const first = createWorld(createRandom(20261128));
  stageShot('win', first);
  const second = createWorld(createRandom(20261128));
  stageShot('win', second);
  const same = Math.round(first.state.score) === Math.round(second.state.score)
    && Math.floor(first.state.distance) === Math.floor(second.state.distance)
    && first.state.lives === second.state.lives;
  console.log(`determinism seed 20261128: ${same ? 'identical' : 'DIFFERS'}`);
  if (!same) failures += 1;
}

console.log(failures === 0 ? 'verify: all autopilot runs escaped' : `verify: ${failures} failure(s)`);
process.exit(failures === 0 ? 0 : 1);
