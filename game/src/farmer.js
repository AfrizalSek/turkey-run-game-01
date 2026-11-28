// Farmer Bram's chase AI, with states the player can read at a glance. He starts behind the
// turkey and drifts back while the turkey runs clean. Every stumble closes the gap; close
// enough and he telegraphs a lunge (a red "!" and a wind-up) before he pounces. A lunge at a
// turkey that is mid-jump or hidden in hay misses and leaves him dazed. While the turkey hides,
// he searches the hay instead of chasing.

export const FARMER_SEARCH = 'search';
export const FARMER_CHASE = 'chase';
export const FARMER_LUNGE = 'lunge';
export const FARMER_DAZED = 'dazed';

export function createFarmer() {
  const state = { gap: 0, mode: FARMER_CHASE, timer: 0 };

  function reset(startGap) {
    state.gap = startGap;
    state.mode = FARMER_CHASE;
    state.timer = 0;
  }

  /**
   * One fixed step. `turkey` carries { airborne, hidden, stumbled } for this step; the world
   * applies the returned outcome after the step.
   * Returns: 'none' | 'lunge-caught' | 'lunge-missed'.
   */
  function step(dt, turkey, cfg) {
    if (state.mode === FARMER_DAZED) {
      state.timer -= dt;
      state.gap = Math.min(cfg.maxGap, state.gap + cfg.searchGain * dt);
      if (state.timer <= 0) state.mode = FARMER_CHASE;
      return 'none';
    }
    if (state.mode === FARMER_LUNGE) {
      state.timer -= dt;
      if (state.timer > 0) return 'none';
      state.mode = FARMER_CHASE;
      if (turkey.airborne || turkey.hidden) {
        state.gap = cfg.lungeMissGap;
        state.mode = FARMER_DAZED;
        state.timer = cfg.dazedSeconds;
        return 'lunge-missed';
      }
      return 'lunge-caught';
    }
    if (turkey.hidden) {
      state.mode = FARMER_SEARCH;
      state.gap = Math.min(cfg.maxGap, state.gap + cfg.searchGain * dt);
      return 'none';
    }
    if (state.mode === FARMER_SEARCH) state.mode = FARMER_CHASE;
    if (turkey.stumbled) state.gap = Math.max(0, state.gap - cfg.stumbleLoss);
    else state.gap = Math.min(cfg.maxGap, state.gap + cfg.driftBack * dt);
    if (state.gap <= cfg.catchGap) {
      state.mode = FARMER_LUNGE;
      state.timer = cfg.lungeTelegraph;
    }
    return 'none';
  }

  return { state, reset, step };
}
