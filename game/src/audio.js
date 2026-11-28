// A code-synthesized soundtrack and sound effects, Web Audio only, no audio files. The
// score is written for this game: a plucky folk tune whose tempo map follows the stages
// (112, 126, then 140 beats a minute), with one bar per stage phrase so each stage change
// lands on a downbeat, and layers that enter one at a time so no entrance startles. Effects
// are short oscillator and noise bursts: jump, gobble, corn pluck, hit, lunge warning, and
// the caught sting and escape fanfare. The AudioContext is created on the first gesture,
// since browsers block autoplay; M mutes.

const MELODY = [
  0, 2, 4, 7, 9, 7, 4, 2,
  0, 2, 4, 7, 9, 11, 9, 7,
  4, 4, 7, 9, 7, 4, 2, 0,
  2, 2, 4, 5, 4, 2, 0, -1,
];
const ROOTS = [0, 0, -3, -5];
const TEMPO = [112, 126, 140];

function midiToFreq(midi) {
  return 440 * 2 ** ((midi - 69) / 12);
}

export function createAudio() {
  let context = null;
  let master = null;
  let musicGain = null;
  let muted = false;
  let started = false;
  let stage = 1;
  let nextNoteTime = 0;
  let noteIndex = 0;

  function ensure() {
    if (context !== null) {
      if (context.state === 'suspended') context.resume();
      return true;
    }
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      context = new AudioContext();
      master = context.createGain();
      master.gain.value = muted ? 0 : 0.5;
      master.connect(context.destination);
      musicGain = context.createGain();
      musicGain.gain.value = 0.35;
      musicGain.connect(master);
      return true;
    } catch {
      return false;
    }
  }

  function pluck(freq, time, duration, type, gainValue) {
    const osc = context.createOscillator();
    const gain = context.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0, time);
    gain.gain.linearRampToValueAtTime(gainValue, time + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.001, time + duration);
    osc.connect(gain);
    gain.connect(musicGain);
    osc.start(time);
    osc.stop(time + duration + 0.05);
  }

  function noiseBurst(time, duration, filterFreq, gainValue) {
    const length = Math.max(1, Math.floor(context.sampleRate * duration));
    const buffer = context.createBuffer(1, length, context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let index = 0; index < length; index += 1) data[index] = (Math.random() * 2 - 1) * (1 - index / length);
    const source = context.createBufferSource();
    source.buffer = buffer;
    const filter = context.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = filterFreq;
    const gain = context.createGain();
    gain.gain.value = gainValue;
    source.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    source.start(time);
  }

  function tone(freq, time, duration, type, gainValue, slideTo) {
    const osc = context.createOscillator();
    const gain = context.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, time);
    if (slideTo !== undefined) osc.frequency.exponentialRampToValueAtTime(slideTo, time + duration);
    gain.gain.setValueAtTime(0, time);
    gain.gain.linearRampToValueAtTime(gainValue, time + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, time + duration);
    osc.connect(gain);
    gain.connect(master);
    osc.start(time);
    osc.stop(time + duration + 0.05);
  }

  /** Schedule the next bar of the tune: melody on top, root bass under it, one layer at a time. */
  function scheduleBar() {
    const now = context.currentTime;
    if (nextNoteTime < now) nextNoteTime = now + 0.05;
    const beat = 60 / TEMPO[stage - 1];
    const barStart = nextNoteTime;
    const root = 57 + ROOTS[Math.floor(noteIndex / 8) % 4];
    for (let index = 0; index < 8; index += 1) {
      const midi = 69 + MELODY[(noteIndex + index) % MELODY.length];
      pluck(midiToFreq(midi), barStart + index * beat * 0.5, beat * 0.45, 'triangle', 0.5);
    }
    pluck(midiToFreq(root), barStart, beat * 2, 'sine', 0.4);
    pluck(midiToFreq(root + 7), barStart + beat * 2, beat * 2, 'sine', 0.3);
    nextNoteTime = barStart + beat * 4;
    noteIndex += 8;
  }

  function tick() {
    if (!started || context === null || muted) return;
    while (nextNoteTime < context.currentTime + 0.4) scheduleBar();
  }

  return {
    /** Call on the first user gesture; starts the music loop. */
    unlock() {
      if (!ensure()) return;
      if (!started) {
        started = true;
        nextNoteTime = context.currentTime + 0.1;
        window.setInterval(tick, 120);
      }
    },
    setStage(next) {
      stage = next;
    },
    toggleMute() {
      muted = !muted;
      if (master !== null) master.gain.value = muted ? 0 : 0.5;
      return muted;
    },
    isMuted() {
      return muted;
    },
    jump() {
      if (context === null || muted) return;
      tone(280, context.currentTime, 0.18, 'sine', 0.25, 620);
    },
    gobble() {
      if (context === null || muted) return;
      const now = context.currentTime;
      tone(300, now, 0.09, 'square', 0.12, 180);
      tone(340, now + 0.09, 0.09, 'square', 0.12, 200);
      tone(260, now + 0.18, 0.14, 'square', 0.12, 150);
    },
    corn() {
      if (context === null || muted) return;
      tone(880, context.currentTime, 0.12, 'triangle', 0.3, 1320);
    },
    hit() {
      if (context === null || muted) return;
      const now = context.currentTime;
      tone(140, now, 0.25, 'sine', 0.5, 60);
      noiseBurst(now, 0.15, 900, 0.4);
    },
    spotted() {
      if (context === null || muted) return;
      const now = context.currentTime;
      tone(660, now, 0.1, 'square', 0.18);
      tone(660, now + 0.14, 0.1, 'square', 0.18);
    },
    caught() {
      if (context === null || muted) return;
      const now = context.currentTime;
      const notes = [57, 53, 50, 45];
      for (let index = 0; index < notes.length; index += 1) {
        tone(midiToFreq(notes[index]), now + index * 0.22, 0.3, 'sawtooth', 0.2);
      }
    },
    escaped() {
      if (context === null || muted) return;
      const now = context.currentTime;
      const notes = [60, 64, 67, 72, 76];
      for (let index = 0; index < notes.length; index += 1) {
        tone(midiToFreq(notes[index]), now + index * 0.13, 0.35, 'triangle', 0.3);
      }
    },
  };
}
