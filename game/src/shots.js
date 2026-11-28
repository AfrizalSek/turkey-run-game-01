// The screenshot scenes behind ?shot=start|play|end|win. Each one plays the real rules
// forward from a fresh world for a fixed number of steps, steered by a simple autopilot
// (jump the fences, bales and ovens in time, slide under the flying cleavers, hide in the
// hay when the farmer closes in), so the frame is what a short game really looks like and
// the same seed always gives the same frame. The win scene's pilot plays the whole run; the
// end scene's pilot looks only a moment ahead, so it is caught out once the kitchen speeds
// up, as a hurried player is.
import { STEP } from './config.js';
import { EVENT_ESCAPED, EVENT_OVER, KIND_CLEAVER, KIND_OVEN } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './render.js';

const START_SECONDS = 5;
const PLAY_SECONDS = 40;
const WIN_LIMIT_SECONDS = 600;
const END_LIMIT_SECONDS = 600;
/** How far ahead, in pixels, the autopilot reacts to each hazard. */
const JUMP_FENCE = 110;
const SLIDE_CLEAVER = 150;
/** The end scene's pilot jumps too early and slides too early, so it is caught out. */
const END_JUMP = 200;
const END_SLIDE = 700;

function nearestHazard(state) {
  const turkey = state.turkey;
  let nearest = null;
  for (let index = 0; index < state.obstacles.length; index += 1) {
    const item = state.obstacles[index];
    if (!item.active) continue;
    if (item.x + item.width < turkey.x) continue;
    if (nearest === null || item.x < nearest.x) nearest = item;
  }
  return nearest;
}

function onHaystack(state) {
  const turkey = state.turkey;
  for (let index = 0; index < state.haystacks.length; index += 1) {
    const hay = state.haystacks[index];
    if (hay.active && turkey.x + turkey.width > hay.x && turkey.x < hay.x + hay.width) return true;
  }
  return false;
}

function autopilot(state, jumpReach, slideReach) {
  const turkey = state.turkey;
  const controls = { jump: false, slide: false, hide: false };
  if (!turkey.grounded || turkey.hidden) return controls;
  if (state.farmer.gap < 120 && onHaystack(state)) {
    controls.hide = true;
    return controls;
  }
  const hazard = nearestHazard(state);
  if (hazard === null) return controls;
  const front = hazard.x - (turkey.x + turkey.width);
  if (hazard.kind === KIND_CLEAVER) {
    // Start the slide once per cleaver: holding it would refresh the slide timer every
    // step and slide the turkey straight into the fence behind the cleaver.
    if (front < slideReach && turkey.slideTimer === 0) controls.slide = true;
    return controls;
  }
  const reach = hazard.kind === KIND_OVEN ? jumpReach + 35 : jumpReach;
  if (front < reach) controls.jump = true;
  return controls;
}

/**
 * Set `world` to the named scene (start, play, end or win; any other name is start) and
 * return the screen to draw over it and the best score to show.
 */
export function stageShot(name, world) {
  world.reset();
  if (name !== 'play' && name !== 'end' && name !== 'win') {
    for (let index = 0; index < START_SECONDS / STEP; index += 1) world.step(STEP, { jump: false, slide: false, hide: false }, true);
    return { screen: SCREEN_TITLE, best: 0 };
  }
  const limit = name === 'play' ? PLAY_SECONDS : name === 'win' ? WIN_LIMIT_SECONDS : END_LIMIT_SECONDS;
  const jumpReach = name === 'end' ? END_JUMP : JUMP_FENCE;
  const slideReach = name === 'end' ? END_SLIDE : SLIDE_CLEAVER;
  let events = 0;
  for (let index = 0; index < limit / STEP; index += 1) {
    events = world.step(STEP, autopilot(world.state, jumpReach, slideReach), false);
    if (events & EVENT_OVER) break;
    if (events & EVENT_ESCAPED) break;
  }
  const over = world.state.lives === 0;
  if (events & EVENT_ESCAPED) return { screen: SCREEN_WIN, best: world.state.score };
  return { screen: over ? SCREEN_OVER : SCREEN_PLAY, best: world.state.score };
}
