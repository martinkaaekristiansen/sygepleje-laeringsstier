import { radioPlayer } from './stue13-radio.js';

// Leave the storm audible under speech. The voice uses the same AudioContext
// but stops at its current position during mute, pause and backgrounding.
export function soundscape() {
  let ctx,
    master,
    thunder,
    strike = -Infinity,
    nextStrike = 0,
    muted = false,
    quiet = false,
    beat = 0,
    speaking = false;
  const radio = radioPlayer(
    () => ctx,
    (active) => {
      speaking = active;
      level();
    },
  );
  const requests = new AbortController(),
    { signal } = requests;
  function level() {
    if (!master) return;
    master.gain.setTargetAtTime(muted || quiet ? 0 : speaking ? 0.13 : 0.34, ctx.currentTime, 0.06);
  }
  async function weather(request, rain) {
    try {
      const response = await request;
      if (!response.ok) return;
      const buffer = await ctx.decodeAudioData(await response.arrayBuffer());
      if (signal.aborted) return;
      if (rain) {
        play(buffer, 0.21, 1, true);
      } else {
        thunder = buffer;
        nextStrike = ctx.currentTime + 1;
      }
    } catch {
      // A missing or unsupported audio file must not disable the other sounds.
    }
  }
  function play(buffer, volume, speed, loop = false) {
    const source = ctx.createBufferSource(),
      gain = ctx.createGain();
    source.buffer = buffer;
    source.loop = loop;
    source.playbackRate.value = speed;
    gain.gain.value = volume;
    source.connect(gain).connect(master);
    source.start();
  }
  function start() {
    if (ctx) {
      ctx.resume().catch(() => {});
      return;
    }
    if (!window.AudioContext) return;
    try {
      ctx = new AudioContext();
      master = ctx.createGain();
      master.gain.value = 0;
      master.connect(ctx.destination);
      level();
      weather(fetch(new URL('./stue13-regn.mp3', import.meta.url), { signal }), true);
      weather(fetch(new URL('./stue13-torden.mp3', import.meta.url), { signal }), false);
    } catch {
      muted = true;
    }
  }
  function tone(hz, duration, gain, end = hz, type = 'sine') {
    if (!master || muted || quiet) return;
    const o = ctx.createOscillator(),
      v = ctx.createGain(),
      t = ctx.currentTime;
    o.type = type;
    o.frequency.value = hz;
    o.frequency.exponentialRampToValueAtTime(end, t + duration);
    v.gain.setValueAtTime(0, t);
    v.gain.linearRampToValueAtTime(gain, t + 0.006);
    v.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    o.connect(v).connect(master);
    o.start();
    o.stop(t + duration + 0.01);
  }
  return {
    start,
    radio,
    get muted() {
      return muted;
    },
    toggle() {
      muted = !muted;
      if (!muted && ctx) start();
      radio.suspend(muted || quiet);
      level();
    },
    quiet(val) {
      quiet = val;
      radio.suspend(muted || quiet);
      level();
    },
    click() {
      tone(480, 0.065, 0.16, 158, 'triangle');
    },
    error() {
      tone(192, 0.26, 0.17, 102, 'triangle');
    },
    slide() {
      tone(128, 0.3, 0.25, 44, 'triangle');
      tone(980, 0.15, 0.05, 172, 'triangle');
    },
    latch() {
      tone(98, 0.44, 0.28, 46, 'triangle');
      tone(720, 0.12, 0.1, 78);
    },
    pulse(hr) {
      if (!ctx || muted || quiet) return;
      if (thunder && ctx.currentTime >= nextStrike) {
        strike = ctx.currentTime;
        nextStrike = strike + 22 + Math.random() * 26;
        play(thunder, 0.52 + Math.random() * 0.32, 0.81 + Math.random() * 0.35);
      }
      if (ctx.currentTime >= beat) {
        beat = ctx.currentTime + 60 / hr;
        tone(885, 0.136, 0.075);
      }
    },
    lightning() {
      if (!ctx || muted || quiet) return 0;
      // The recording has a short lead-in before the low rumble arrives.
      const age = ctx.currentTime - strike;
      return age < 1 ? Math.sin(Math.PI * age) ** 2 : 0;
    },
    close() {
      radio.stop();
      requests.abort();
      ctx?.close().catch(() => {});
    },
  };
}
