// Device sounds only. A band-limited noise loop represents rain and ventilation.
export function soundscape() {
  let ctx,
    master,
    muted = false,
    quiet = false,
    beat = 0;
  function level() {
    if (!master) return;
    master.gain.setTargetAtTime(muted || quiet ? 0 : 0.34, ctx.currentTime, 0.025);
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
      master.connect(ctx.destination);
      level();
      const buffer = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate),
        data = buffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = 0.13 * (Math.random() - 0.5);
      const noise = ctx.createBufferSource(),
        filter = ctx.createBiquadFilter();
      filter.frequency.value = 960;
      noise.buffer = buffer;
      noise.loop = true;
      noise.connect(filter).connect(master);
      noise.start();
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
    get muted() {
      return muted;
    },
    toggle() {
      muted = !muted;
      if (!muted) start();
      level();
    },
    quiet(val) {
      quiet = val;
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
      if (ctx && ctx.currentTime >= beat) {
        beat = ctx.currentTime + 60 / hr;
        tone(885, 0.136, 0.075);
      }
    },
    close() {
      ctx?.close().catch(() => {});
    },
  };
}
