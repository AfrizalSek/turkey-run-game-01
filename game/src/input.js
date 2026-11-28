// Keyboard and pointer input. Jump is a one-shot press (start, restart, jump) queued as a
// flag and taken once by the loop, so a press between two frames is never lost and never
// counted twice. Slide and hide are held keys. Touch: tap jumps, swipe down slides, and a
// long press on a haystack hides; the on-screen buttons on the title and end screens work
// by click as well.

export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;
export const ACTION_MUTE = 4;
export const ACTION_RESTART = 8;

const JUMP = new Set(['Space', 'ArrowUp', 'KeyW']);
const SLIDE = new Set(['ArrowDown', 'KeyS']);
const HIDE = new Set(['KeyH']);
const CONFIRM = new Set(['Enter']);
const PAUSE = new Set(['KeyP', 'Escape']);
const MUTE = new Set(['KeyM']);
const RESTART = new Set(['KeyR']);

export function createInput(target) {
  let jumpQueued = false;
  let slide = false;
  let hide = false;
  let actions = 0;
  let touchStartY = 0;
  let touchStartX = 0;
  let touchStartTime = 0;

  window.addEventListener('keydown', (event) => {
    if (JUMP.has(event.code)) {
      if (!event.repeat) jumpQueued = true;
    } else if (SLIDE.has(event.code)) slide = true;
    else if (HIDE.has(event.code)) hide = true;
    else if (CONFIRM.has(event.code)) {
      if (!event.repeat) actions |= ACTION_CONFIRM;
    } else if (PAUSE.has(event.code)) {
      if (!event.repeat) actions |= ACTION_PAUSE;
    } else if (MUTE.has(event.code)) {
      if (!event.repeat) actions |= ACTION_MUTE;
    } else if (RESTART.has(event.code)) {
      if (!event.repeat) actions |= ACTION_RESTART;
    } else return;
    event.preventDefault();
  });
  window.addEventListener('keyup', (event) => {
    if (SLIDE.has(event.code)) slide = false;
    else if (HIDE.has(event.code)) hide = false;
  });
  // A key released while the tab is hidden never sends keyup: let go of everything on blur.
  window.addEventListener('blur', () => {
    slide = false;
    hide = false;
  });

  // Tap jumps; a quick swipe down slides; holding still on the lower half hides in hay.
  // A click also confirms: it starts the game from the title and end screens.
  target.addEventListener('pointerdown', (event) => {
    actions |= ACTION_CONFIRM;
    touchStartX = event.clientX;
    touchStartY = event.clientY;
    touchStartTime = performance.now();
  });
  target.addEventListener('pointerup', (event) => {
    const dy = event.clientY - touchStartY;
    const dx = Math.abs(event.clientX - touchStartX);
    const held = performance.now() - touchStartTime;
    if (dy > 48 && dx < 60) {
      slide = true;
      window.setTimeout(() => { slide = false; }, 800);
    } else if (held > 500 && dy < 24) {
      hide = true;
      window.setTimeout(() => { hide = false; }, 1200);
    } else {
      jumpQueued = true;
    }
  });

  return {
    /** The held slide/hide state plus any queued jump, for this step. */
    controls() {
      const out = { jump: jumpQueued, slide, hide };
      jumpQueued = false;
      return out;
    },
    /** The one-shot presses since the last call, as ACTION_* flags. */
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
  };
}
