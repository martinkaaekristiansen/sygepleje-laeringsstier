// Explicit URLs let the offline build include the recordings in this room only.
export const broadcasts = [
  {
    title: 'Sådan aflæser du en blodtype',
    load: (signal) => fetch(new URL('./stue13-kanal-1.mp3', import.meta.url), { signal }),
  },
  {
    title: 'Isotonisk, hypotonisk og hypertonisk saltvand',
    load: (signal) => fetch(new URL('./stue13-kanal-2.mp3', import.meta.url), { signal }),
  },
  {
    title: 'Hvorfor falder blodtrykket ved en blødning?',
    load: (signal) => fetch(new URL('./stue13-kanal-3.mp3', import.meta.url), { signal }),
  },
  {
    title: 'Hvem kan donere blod til hvem?',
    load: (signal) => fetch(new URL('./stue13-kanal-4.mp3', import.meta.url), { signal }),
  },
];

const topics = {
  type: 1,
  seal: 1,
  blood: 1,
  legend: 1,
  tube: 1,
  cupboard: 1,
  fluid: 2,
  film: 2,
  osmosis: 2,
  light: 2,
  flow: 3,
  curve: 3,
  bed: 3,
  chart: 3,
  'result-drain': 3,
  reassess: 3,
  bags: 4,
  match: 4,
};

export function radioHint(panel, opts = {}) {
  if (topics[panel]) return topics[panel];
  const topic =
    panel === 'hint' || panel === 'blocked'
      ? opts.topic || opts.task
      : panel === 'clue' || panel === 'tray'
        ? opts.item
        : panel.replace(/^result-/, '');
  return topics[topic] || 0;
}

// Only the selected channel is decoded. A replaced or stopped request may
// still finish decoding, so check its signal before touching the new source.
export function radioPlayer(context, duck) {
  let channel = 0,
    request,
    buffer,
    source,
    started,
    offset = 0,
    suspended = false,
    paused = false,
    failed = false,
    ended = false;

  function position() {
    return source ? Math.min(buffer.duration, context().currentTime - started) : offset;
  }
  function halt() {
    if (!source) return;
    offset = position();
    source.onended = null;
    source.stop();
    source.disconnect();
    source = null;
    duck(false);
  }
  function stop() {
    request?.abort();
    halt();
    buffer = null;
    channel = offset = 0;
    paused = failed = ended = false;
  }
  function sync() {
    if (paused || suspended || ended) return halt();
    if (!buffer || source) return;
    const ctx = context();
    source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(ctx.destination);
    started = ctx.currentTime - offset;
    source.onended = () => {
      source.disconnect();
      source = null;
      offset = buffer.duration;
      ended = true;
      duck(false);
    };
    duck(true);
    source.start(0, offset);
  }
  async function tune(n) {
    if (!broadcasts[n - 1]) return;
    stop();
    channel = n;
    request = new AbortController();
    const { signal } = request;
    try {
      const ctx = context();
      if (!ctx) throw Error('Web Audio');
      if (ctx.state === 'suspended') await ctx.resume();
      const response = await broadcasts[n - 1].load(signal);
      if (!response.ok) throw Error('HTTP ' + response.status);
      const data = await ctx.decodeAudioData(await response.arrayBuffer());
      if (signal.aborted) return;
      buffer = data;
      sync();
    } catch {
      if (!signal.aborted) failed = true;
    }
  }
  return {
    tune,
    stop,
    suspend(value) {
      suspended = value;
      sync();
    },
    toggle() {
      if (!channel) return;
      if (failed) return tune(channel);
      if (ended) {
        ended = false;
        offset = 0;
      } else paused = !paused;
      sync();
    },
    get channel() {
      return channel;
    },
    get progress() {
      return buffer ? position() / buffer.duration : 0;
    },
    get status() {
      if (!channel) return 'idle';
      if (failed) return 'error';
      if (ended) return 'ended';
      if (paused || suspended) return 'paused';
      return source ? 'playing' : 'loading';
    },
  };
}
