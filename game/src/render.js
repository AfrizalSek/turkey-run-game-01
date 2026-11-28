// Drawing only: the world's state and the current screen in, pixels out. The 1280x720
// playfield is scaled to fit the window and centred, the margin filled with the backdrop
// colour. Flat shapes and canvas text: Giblet the turkey, Farmer Bram with his visible mood,
// fences, hay bales, ovens, spinning cleavers, corn and haystacks, plus the HUD, the stage
// banner and the panels. Text that holds a number is rebuilt only when the number changes,
// so a frame allocates nothing.
import { FIELD, FONT, FARMER, LIVES, PALETTE, TURKEY } from './config.js';
import { KIND_BALE, KIND_CLEAVER, KIND_FENCE, KIND_OVEN } from './world.js';
import { FARMER_DAZED, FARMER_LUNGE, FARMER_SEARCH } from './farmer.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';
export const SCREEN_WIN = 'win';

const PANEL = { width: 640, top: 132, line: 34, bottom: 76 };
const HEART_SIZE = 22;
const HEART_GAP = 6;

function cachedLabel(prefix) {
  let value = -1;
  let text = '';
  return function label(next) {
    if (next !== value) {
      value = next;
      text = prefix + next;
    }
    return text;
  };
}

export function createRenderer(canvas) {
  const context = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };
  const scoreLabel = cachedLabel('SCORE ');
  const distLabel = cachedLabel('');
  const cornLabel = cachedLabel('🌽 ');
  const finalLabel = cachedLabel('SCORE ');
  const bestLabel = cachedLabel('BEST ');

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    const width = Math.round(window.innerWidth * ratio);
    const height = Math.round(window.innerHeight * ratio);
    canvas.width = width;
    canvas.height = height;
    view.scale = Math.min(width / FIELD.width, height / FIELD.height);
    view.x = (width - FIELD.width * view.scale) / 2;
    view.y = (height - FIELD.height * view.scale) / 2;
  }

  const fonts = new Map();
  function text(value, x, y, size, color, align) {
    if (!fonts.has(size)) fonts.set(size, `${size}px ${FONT}`);
    context.font = fonts.get(size);
    context.fillStyle = color;
    context.textAlign = align;
    context.fillText(value, x, y);
  }

  function skyGradient(top, bottom) {
    const gradient = context.createLinearGradient(0, 0, 0, FIELD.groundY);
    gradient.addColorStop(0, top);
    gradient.addColorStop(1, bottom);
    return gradient;
  }

  function drawScenery(state) {
    const stage = state.stage;
    const dist = state.distance * 50;
    if (stage === 1) {
      context.fillStyle = skyGradient(PALETTE.farmSkyTop, PALETTE.farmSkyBottom);
      context.fillRect(0, 0, FIELD.width, FIELD.groundY);
      context.fillStyle = '#fff3d6';
      context.beginPath();
      context.arc(1080, 110, 46, 0, Math.PI * 2);
      context.fill();
      context.fillStyle = 'rgba(255, 243, 214, 0.85)';
      for (let index = 0; index < 4; index += 1) {
        const cx = ((index * 340 - dist * 0.2) % 1400 + 1400) % 1400 - 60;
        context.beginPath();
        context.ellipse(cx, 90 + index * 26, 70, 20, 0, 0, Math.PI * 2);
        context.fill();
      }
      context.fillStyle = '#7a3b1e';
      context.fillRect(880 - (dist * 0.4 % 1400), 470, 180, 170);
      context.beginPath();
      context.moveTo(860 - (dist * 0.4 % 1400), 470);
      context.lineTo(970 - (dist * 0.4 % 1400), 410);
      context.lineTo(1080 - (dist * 0.4 % 1400), 470);
      context.closePath();
      context.fill();
    } else if (stage === 2) {
      context.fillStyle = skyGradient(PALETTE.barnSkyTop, PALETTE.barnSkyBottom);
      context.fillRect(0, 0, FIELD.width, FIELD.groundY);
      context.fillStyle = '#2a1408';
      for (let index = 0; index < 6; index += 1) {
        const bx = index * 230 - (dist * 0.3 % 230);
        context.fillRect(bx, 0, 18, FIELD.groundY);
      }
      context.fillStyle = '#1f0e04';
      for (let index = 0; index < 5; index += 1) {
        const px = ((index * 300 - dist * 0.15) % 1500 + 1500) % 1500 - 80;
        context.beginPath();
        context.arc(px, 120, 34, 0, Math.PI * 2);
        context.fill();
        context.fillRect(px - 4, 86, 8, 20);
      }
    } else {
      context.fillStyle = skyGradient(PALETTE.hallSkyTop, PALETTE.hallSkyBottom);
      context.fillRect(0, 0, FIELD.width, FIELD.groundY);
      context.fillStyle = '#f7d774';
      for (let index = 0; index < 3; index += 1) {
        const chx = 320 + index * 320;
        context.beginPath();
        context.arc(chx, 90, 8, 0, Math.PI * 2);
        context.fill();
        context.fillRect(chx - 2, 98, 4, 40);
      }
      context.fillStyle = '#4a2c14';
      context.fillRect(0, 560, FIELD.width, 80);
      context.fillStyle = '#fff3d6';
      for (let index = 0; index < 8; index += 1) {
        context.fillRect(120 + index * 140, 540, 6, 20);
      }
      // The open window: the way out, glowing once the turkey is close.
      if (state.distance > 1850) {
        context.fillStyle = '#ffe9a8';
        context.fillRect(1180, 380, 70, 120);
        context.fillStyle = '#2b1a2e';
        context.fillRect(1212, 380, 6, 120);
        context.fillRect(1180, 436, 70, 6);
      }
    }
    const ground = stage === 1 ? PALETTE.farmGround : stage === 2 ? PALETTE.barnGround : PALETTE.hallGround;
    const grass = stage === 1 ? PALETTE.farmGrass : stage === 2 ? PALETTE.barnGrass : PALETTE.hallGrass;
    context.fillStyle = ground;
    context.fillRect(0, FIELD.groundY, FIELD.width, FIELD.height - FIELD.groundY);
    context.fillStyle = grass;
    context.fillRect(0, FIELD.groundY, FIELD.width, 10);
    if (stage === 1) {
      context.fillStyle = PALETTE.farmGrass;
      for (let index = 0; index < 12; index += 1) {
        const gx = ((index * 130 - dist) % 1400 + 1400) % 1400 - 40;
        context.beginPath();
        context.moveTo(gx, FIELD.groundY);
        context.lineTo(gx + 6, FIELD.groundY - 16);
        context.lineTo(gx + 12, FIELD.groundY);
        context.closePath();
        context.fill();
      }
    }
  }

  /** Giblet: a flat brown body under a fan of three tail colours, head, wattle and beak. */
  function drawTurkey(turkey, runTime, sliding) {
    const cx = turkey.x + turkey.width / 2;
    const base = turkey.y + turkey.height;
    const bob = turkey.grounded ? Math.sin(runTime * 14) * 2 : 0;
    for (let index = 0; index < 3; index += 1) {
      context.fillStyle = PALETTE.turkeyTail[index];
      context.beginPath();
      context.arc(cx - 14, base - 14 + bob, turkey.width * (0.6 - index * 0.11), Math.PI * 0.9, Math.PI * 2.1);
      context.fill();
    }
    context.fillStyle = PALETTE.turkeyBody;
    context.beginPath();
    context.ellipse(cx, base - 16 + bob, turkey.width * 0.34, turkey.height * (sliding ? 0.42 : 0.62), 0, 0, Math.PI * 2);
    context.fill();
    // Wing.
    context.fillStyle = '#6b3d20';
    context.beginPath();
    context.ellipse(cx - 4, base - 16 + bob, 14, 8, -0.4, 0, Math.PI * 2);
    context.fill();
    // Head, beak, wattle.
    context.fillStyle = PALETTE.turkeyHead;
    context.beginPath();
    context.arc(cx + 18, base - 44 + bob, 11, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = PALETTE.turkeyBeak;
    context.beginPath();
    context.moveTo(cx + 28, base - 46 + bob);
    context.lineTo(cx + 40, base - 41 + bob);
    context.lineTo(cx + 28, base - 37 + bob);
    context.closePath();
    context.fill();
    context.fillStyle = PALETTE.turkeyWattle;
    context.fillRect(cx + 22, base - 34 + bob, 6, 10);
    // Legs: two running strides, tucked while airborne.
    context.strokeStyle = '#e8a33c';
    context.lineWidth = 4;
    if (turkey.grounded) {
      const stride = Math.sin(runTime * 14) * 8;
      context.beginPath();
      context.moveTo(cx - 6, base - 4);
      context.lineTo(cx - 6 + stride, base + 8);
      context.moveTo(cx + 6, base - 4);
      context.lineTo(cx + 6 - stride, base + 8);
      context.stroke();
    }
  }

  /** Farmer Bram: overalls, hat, pitchfork, and a mood the player can read. */
  function drawFarmer(state) {
    const farmer = state.farmer;
    const fx = state.turkey.x - farmer.gap - FARMER.width;
    if (fx + FARMER.width < 0) return;
    const base = FIELD.groundY;
    const stride = Math.sin(state.runTime * 12) * 6;
    // Legs.
    context.strokeStyle = PALETTE.farmerOveralls;
    context.lineWidth = 8;
    context.beginPath();
    context.moveTo(fx + 24, base - 40);
    context.lineTo(fx + 24 + stride, base);
    context.moveTo(fx + 40, base - 40);
    context.lineTo(fx + 40 - stride, base);
    context.stroke();
    // Body: overalls over a checked shirt.
    context.fillStyle = PALETTE.farmerShirt;
    context.fillRect(fx + 14, base - 78, 38, 40);
    context.fillStyle = PALETTE.farmerOveralls;
    context.fillRect(fx + 18, base - 78, 30, 46);
    // Head and hat.
    context.fillStyle = PALETTE.farmerSkin;
    context.beginPath();
    context.arc(fx + 33, base - 88, 13, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = PALETTE.farmerHat;
    context.fillRect(fx + 18, base - 104, 30, 8);
    context.fillRect(fx + 22, base - 116, 22, 14);
    // Pitchfork.
    context.strokeStyle = '#8a8f96';
    context.lineWidth = 3;
    context.beginPath();
    context.moveTo(fx + 54, base - 96);
    context.lineTo(fx + 54, base - 8);
    context.moveTo(fx + 48, base - 96);
    context.lineTo(fx + 48, base - 108);
    context.moveTo(fx + 54, base - 96);
    context.lineTo(fx + 54, base - 108);
    context.moveTo(fx + 60, base - 96);
    context.lineTo(fx + 60, base - 108);
    context.stroke();
    // Mood: searching "?", telegraphed lunge "!", dazed stars.
    if (farmer.mode === FARMER_SEARCH) {
      text('?', fx + 33, base - 132, 30, PALETTE.gold, 'center');
    } else if (farmer.mode === FARMER_LUNGE) {
      const flash = Math.floor(state.runTime * 10) % 2 === 0;
      text('!', fx + 33, base - 132, 40, flash ? PALETTE.danger : PALETTE.text, 'center');
    } else if (farmer.mode === FARMER_DAZED) {
      text('✶ ✶', fx + 33, base - 128, 20, PALETTE.gold, 'center');
    }
  }

  function drawObstacles(state) {
    for (let index = 0; index < state.obstacles.length; index += 1) {
      const item = state.obstacles[index];
      if (!item.active) continue;
      if (item.kind === KIND_FENCE) {
        context.fillStyle = PALETTE.fence;
        context.fillRect(item.x, item.y + 8, item.width, 6);
        context.fillRect(item.x, item.y + 34, item.width, 6);
        context.fillRect(item.x + 4, item.y, 8, item.height);
        context.fillRect(item.x + item.width - 12, item.y, 8, item.height);
      } else if (item.kind === KIND_BALE) {
        context.fillStyle = PALETTE.hay;
        context.beginPath();
        context.arc(item.x + item.width / 2, item.y + item.height / 2, item.height / 2, 0, Math.PI * 2);
        context.fill();
        context.strokeStyle = PALETTE.hayDark;
        context.lineWidth = 3;
        context.beginPath();
        context.arc(item.x + item.width / 2, item.y + item.height / 2, item.height / 2 - 8, 0, Math.PI * 2);
        context.stroke();
      } else if (item.kind === KIND_OVEN) {
        context.fillStyle = PALETTE.oven;
        context.fillRect(item.x, item.y, item.width, item.height);
        const flicker = 0.6 + Math.sin(state.runTime * 9 + item.x) * 0.4;
        context.fillStyle = flicker > 0.8 ? PALETTE.ovenHot : PALETTE.ovenGlow;
        context.fillRect(item.x + 12, item.y + 12, item.width - 24, item.height - 24);
        context.fillStyle = PALETTE.oven;
        context.fillRect(item.x + item.width / 2 - 4, item.y - 14, 8, 14);
      } else if (item.kind === KIND_CLEAVER) {
        const spin = state.runTime * 10 + item.x * 0.01;
        context.save();
        context.translate(item.x + item.width / 2, item.y + item.height / 2);
        context.rotate(spin);
        context.fillStyle = PALETTE.cleaver;
        context.fillRect(-item.width / 2, -item.height / 2, item.width * 0.7, item.height);
        context.fillStyle = PALETTE.cleaverHandle;
        context.fillRect(item.width * 0.2, -item.height / 2, item.width * 0.3, item.height);
        context.restore();
      }
    }
    for (let index = 0; index < state.corns.length; index += 1) {
      const corn = state.corns[index];
      if (!corn.active) continue;
      context.fillStyle = PALETTE.corn;
      context.beginPath();
      context.ellipse(corn.x + corn.size / 2, corn.y + corn.size / 2, corn.size / 3, corn.size / 2, 0, 0, Math.PI * 2);
      context.fill();
      context.fillStyle = PALETTE.cornHusk;
      context.beginPath();
      context.moveTo(corn.x + corn.size / 2 - 6, corn.y + corn.size);
      context.lineTo(corn.x + corn.size / 2 + 6, corn.y + corn.size);
      context.lineTo(corn.x + corn.size / 2, corn.y + corn.size + 10);
      context.closePath();
      context.fill();
    }
    for (let index = 0; index < state.haystacks.length; index += 1) {
      const hay = state.haystacks[index];
      if (!hay.active) continue;
      context.fillStyle = PALETTE.hay;
      context.beginPath();
      context.moveTo(hay.x, FIELD.groundY);
      context.quadraticCurveTo(hay.x + hay.width / 2, FIELD.groundY - 96, hay.x + hay.width, FIELD.groundY);
      context.closePath();
      context.fill();
      context.strokeStyle = PALETTE.hayDark;
      context.lineWidth = 2;
      context.beginPath();
      context.moveTo(hay.x + 20, FIELD.groundY - 10);
      context.quadraticCurveTo(hay.x + hay.width / 2, FIELD.groundY - 70, hay.x + hay.width - 20, FIELD.groundY - 10);
      context.stroke();
      // A hidden turkey leaves his tail feathers poking out of the hay.
      const turkey = state.turkey;
      if (turkey.hidden && turkey.x + turkey.width > hay.x && turkey.x < hay.x + hay.width) {
        context.fillStyle = PALETTE.turkeyTail[1];
        context.beginPath();
        context.arc(hay.x + hay.width / 2, FIELD.groundY - 78, 16, Math.PI, 0);
        context.fill();
      }
    }
  }

  function drawHud(state, muted) {
    context.textBaseline = 'top';
    text(scoreLabel(Math.floor(state.score)), 24, 18, 28, PALETTE.text, 'left');
    text(distLabel(`${Math.floor(state.distance)} m`), 24, 52, 22, PALETTE.muted, 'left');
    const stageName = `STAGE ${state.stage} — ${['FARMYARD', 'BARN & KITCHEN', 'DINING HALL'][state.stage - 1]}`;
    text(stageName, FIELD.width / 2, 18, 24, PALETTE.text, 'center');
    // Stage progress bar.
    const ends = [600, 1300, 2000];
    const starts = [0, 600, 1300];
    const progress = Math.min(1, (state.distance - starts[state.stage - 1]) / (ends[state.stage - 1] - starts[state.stage - 1]));
    context.fillStyle = '#00000066';
    context.fillRect(FIELD.width / 2 - 140, 52, 280, 10);
    context.fillStyle = PALETTE.gold;
    context.fillRect(FIELD.width / 2 - 140, 52, 280 * progress, 10);
    text(cornLabel(state.cornGot), FIELD.width - 24, 52, 22, PALETTE.gold, 'right');
    // Lives as hearts.
    const firstHeart = FIELD.width - 24 - LIVES * (HEART_SIZE + HEART_GAP) + HEART_GAP;
    for (let life = 0; life < LIVES; life += 1) {
      const hx = firstHeart + life * (HEART_SIZE + HEART_GAP);
      context.fillStyle = life < state.lives ? PALETTE.heart : PALETTE.heartEmpty;
      context.beginPath();
      context.arc(hx + 6, 26, 6, 0, Math.PI * 2);
      context.arc(hx + 16, 26, 6, 0, Math.PI * 2);
      context.fill();
      context.beginPath();
      context.moveTo(hx, 28);
      context.lineTo(hx + 11, 42);
      context.lineTo(hx + 22, 28);
      context.closePath();
      context.fill();
    }
    // Farmer gap meter: how close Bram is behind Giblet.
    const meterW = 220;
    const meterX = 24;
    const meterY = FIELD.height - 34;
    context.fillStyle = '#00000066';
    context.fillRect(meterX, meterY, meterW, 16);
    const danger = 1 - state.farmer.gap / FARMER.maxGap;
    context.fillStyle = danger > 0.7 ? PALETTE.danger : danger > 0.4 ? PALETTE.gold : PALETTE.safe;
    context.fillRect(meterX, meterY, meterW * danger, 16);
    context.textBaseline = 'alphabetic';
    text('FARMER', meterX + meterW + 10, meterY + 14, 16, PALETTE.text, 'left');
    if (muted) text('MUTED (M)', FIELD.width - 24, FIELD.height - 20, 16, PALETTE.muted, 'right');
  }

  function drawPanel(title, lines, prompt) {
    const height = PANEL.top + lines.length * PANEL.line + PANEL.bottom;
    const x = (FIELD.width - PANEL.width) / 2;
    const y = (FIELD.height - height) / 2;
    context.fillStyle = PALETTE.panel;
    context.fillRect(x, y, PANEL.width, height);
    context.strokeStyle = PALETTE.panelEdge;
    context.lineWidth = 3;
    context.strokeRect(x, y, PANEL.width, height);
    context.textBaseline = 'alphabetic';
    text(title, FIELD.width / 2, y + 78, 46, PALETTE.text, 'center');
    for (let index = 0; index < lines.length; index += 1) {
      text(lines[index], FIELD.width / 2, y + PANEL.top + index * PANEL.line, 22, PALETTE.muted, 'center');
    }
    text(prompt, FIELD.width / 2, y + height - 40, 24, PALETTE.gold, 'center');
  }

  const TITLE_LINES = [
    'Giblet the turkey must outrun Farmer Bram',
    'before he becomes Thanksgiving dinner.',
    'Jump fences and ovens — SPACE or tap.',
    'Slide under flying cleavers — DOWN or swipe.',
    'Hold H near a haystack to hide. 3 lives.',
    '',
  ];
  const PAUSED_LINES = ['The farmer waits for no turkey.'];
  const OVER_LINES = ['', ''];
  const WIN_LINES = ['', '', ''];

  /** Paint one frame: the field, then the HUD or a panel for the screen the game is on. */
  function draw(state, screen, best, muted) {
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.fillStyle = PALETTE.backdrop;
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    drawScenery(state);
    drawObstacles(state);
    if (!state.turkey.hidden) {
      const turkey = state.turkey;
      const visible = turkey.invulnerable === 0 || Math.floor(turkey.invulnerable * 10) % 2 === 1;
      if (visible) drawTurkey(turkey, state.runTime, turkey.slideTimer > 0);
    }
    drawFarmer(state);
    if (screen === SCREEN_TITLE) {
      TITLE_LINES[5] = bestLabel(Math.floor(best));
      drawPanel('THE GREAT TURKEY ESCAPE', TITLE_LINES, 'Press SPACE or click to run');
      return;
    }
    drawHud(state, muted);
    if (state.banner > 0) {
      context.textBaseline = 'alphabetic';
      text(state.bannerText, FIELD.width / 2, 150, 40, PALETTE.gold, 'center');
    }
    if (screen === SCREEN_PAUSED) drawPanel('Paused', PAUSED_LINES, 'Press P to keep running');
    else if (screen === SCREEN_OVER) {
      OVER_LINES[0] = finalLabel(Math.floor(state.score));
      OVER_LINES[1] = bestLabel(Math.floor(best));
      drawPanel('CAUGHT FOR DINNER', OVER_LINES, 'Press SPACE or click to run again');
    } else if (screen === SCREEN_WIN) {
      const stars = state.stars.map((count) => '★'.repeat(count) + '☆'.repeat(3 - count)).join('   ');
      WIN_LINES[0] = `You ran ${Math.floor(state.distance)} m and escaped!`;
      WIN_LINES[1] = stars;
      WIN_LINES[2] = `${finalLabel(Math.floor(state.score))}   ${bestLabel(Math.floor(best))}`;
      drawPanel('ESCAPED! FREE AT LAST', WIN_LINES, 'Press SPACE or click to run again');
    }
  }

  resize();
  window.addEventListener('resize', resize);
  return { draw };
}
