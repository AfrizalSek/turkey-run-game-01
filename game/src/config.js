// Every tuning number and colour in one place. The playfield is a fixed 1280x720 logical
// area; the renderer scales it to the window, so no rule below depends on the screen size.
// Giblet the turkey runs right on his own; the player jumps, slides, and hides.

export const FIELD = { width: 1280, height: 720, groundY: 640 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** The turkey's fixed screen position; the world scrolls past him. */
export const TURKEY_X = 280;

export const TURKEY = {
  width: 64,
  height: 56,
  standHeight: 56,
  slideHeight: 30,
  jumpVelocity: 1100,
  gravity: 2500,
  slideSeconds: 0.8,
  hideSeconds: 2.5,
  invulnerable: 1.6,
};

export const LIVES = 3;

/** Stage ends, in metres run. Stage 3 ends the game: the open window, 2000 m. */
export const STAGES = [
  { name: 'FARMYARD', end: 600, speed: 340, spawn: 1.05, minGap: 340 },
  { name: 'BARN & KITCHEN', end: 1300, speed: 400, spawn: 0.92, minGap: 360 },
  { name: 'DINING HALL', end: 2000, speed: 460, spawn: 0.8, minGap: 380 },
];

export const FARMER = {
  width: 66,
  height: 92,
  startGap: 260,
  maxGap: 340,
  catchGap: 64,
  driftBack: 8,
  stumbleLoss: 95,
  lungeTelegraph: 0.55,
  lungeMissGap: 300,
  dazedSeconds: 1.3,
  searchGain: 42,
};

export const OBSTACLE = {
  fenceWidth: 46,
  fenceHeight: 74,
  baleWidth: 78,
  baleHeight: 62,
  ovenWidth: 90,
  ovenHeight: 66,
  cleaverWidth: 56,
  cleaverHeight: 16,
};

export const CORN = { size: 26, points: 10 };

export const SCORE = { perMetre: 1, stageBonus: 500, cornPoints: 10 };

/** How many obstacles, corn cobs and haystacks can exist at once; pools are allocated once. */
export const POOL_SIZE = 48;

export const PALETTE = {
  backdrop: '#1a120c',
  text: '#fff3d6',
  muted: '#d8c49a',
  panel: '#241708',
  panelEdge: '#6b4a1f',
  gold: '#f2c94c',
  // Stage 1: golden dusk farmyard.
  farmSkyTop: '#f7b733',
  farmSkyBottom: '#e2703a',
  farmGround: '#8a5a2b',
  farmGrass: '#c98f2e',
  // Stage 2: warm barn and kitchen.
  barnSkyTop: '#7a3b1e',
  barnSkyBottom: '#3d1f12',
  barnGround: '#4a2c14',
  barnGrass: '#6b4423',
  // Stage 3: candlelit dining hall.
  hallSkyTop: '#2b1a2e',
  hallSkyBottom: '#120a18',
  hallGround: '#3a2418',
  hallGrass: '#5a3a22',
  turkeyBody: '#8a5230',
  turkeyTail: ['#a0522d', '#d2691e', '#e8a33c'],
  turkeyHead: '#e8e0d0',
  turkeyWattle: '#e5534b',
  turkeyBeak: '#f2a93b',
  farmerShirt: '#3e6fb0',
  farmerOveralls: '#2f4d6d',
  farmerHat: '#c9a227',
  farmerSkin: '#e8b98a',
  fence: '#6b4423',
  hay: '#e8c25a',
  hayDark: '#c9a227',
  oven: '#3a3a40',
  ovenGlow: '#ff5a1f',
  ovenHot: '#ffb347',
  cleaver: '#c9ced6',
  cleaverHandle: '#7a4a26',
  corn: '#f2c94c',
  cornHusk: '#7fae4c',
  heart: '#e5534b',
  heartEmpty: '#5a3a22',
  danger: '#ff4d2e',
  safe: '#7fae4c',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'great-turkey-escape.best';

/** The three live make.fun badges and the bounty link, for the README. */
export const BOUNTY_SLUG = 'turkey-run-game-01';
export const REPO_NAME = 'turkey-run-game-01';
