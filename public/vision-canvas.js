import { colourMatrices } from './vision-content.js';
import { clamp, framing } from './vision-effects.js';

// Low-resolution 2D path for devices without WebGL 2. Downsampling also works
// on older mobile Safari versions that do not implement Canvas filters.
export function canvasRenderer(canvas, overlays) {
  const ctx = canvas.getContext('2d', { alpha: false, willReadFrequently: true });
  const base = document.createElement('canvas'),
    tiny = document.createElement('canvas');
  const b = base.getContext('2d'),
    t = tiny.getContext('2d');

  function draw(source, state) {
    const { id, variant, focus, split, scene, zoom, drift, time } = state;
    const w = canvas.width,
      h = canvas.height,
      m = Math.min(w, h);
    const x = focus[0] * w,
      y = focus[1] * h;
    const s = state.strength / 100;
    if (base.width !== w || base.height !== h) {
      base.width = w;
      base.height = h;
    }
    if (scene === 'pano') {
      const span = Math.min(0.86, (w / m) * 0.235) / zoom;
      const wide = Math.max(w / span, 2 * h),
        tall = wide / 2;
      const left = w / 2 - wide * (0.5 - ((state.yaw / (2 * Math.PI)) % 1));
      const top = clamp(h / 2 - tall * (0.5 - state.pitch / Math.PI), h - tall, 0);
      for (let i = -1; i <= 2; i++) b.drawImage(source, left + wide * i, top, wide + 1, tall);
    } else {
      const [a, c, r, u] = framing(w, h, source, state);
      const sw = source.videoWidth || source.width,
        sh = source.videoHeight || source.height;
      b.drawImage(source, a * sw, c * sh, r * sw, u * sh, 0, 0, w, h);
    }
    function blurred(image, amount, dx = 0, dy = 0, width = w, height = h) {
      if (amount < 0.03) {
        ctx.drawImage(image, dx, dy, width, height);
        return;
      }
      tiny.width = Math.max(2, width / (1 + (amount * m) / 37));
      tiny.height = Math.max(2, height / (1 + (amount * m) / 37));
      t.drawImage(image, 0, 0, tiny.width, tiny.height);
      ctx.drawImage(tiny, dx, dy, width, height);
    }
    const card = (amount) =>
      blurred(overlays.card, amount, w / 2 - 0.395 * m, h * 0.43 - 0.395 * m, m * 0.79, m * 0.79);
    function patch(cx, cy, radius, opacity) {
      const shade = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
      shade.addColorStop(0, 'rgba(24,18,16,' + opacity + ')');
      shade.addColorStop(1, 'rgba(24,18,16,0)');
      ctx.fillStyle = shade;
      ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
    }
    ctx.drawImage(base, 0, 0);
    if (id === 'myopia' || id === 'hyperopia') card(0);
    if (id === 'normal' || s === 0 || split === 1) return;
    ctx.save();
    ctx.beginPath();
    ctx.rect(w * split, 0, w * (1 - split), h);
    ctx.clip();
    if (id === 'myopia' || id === 'hyperopia') {
      blurred(base, id === 'myopia' ? s : 0);
      card(id === 'hyperopia' ? s : 0);
    } else if (id === 'colour') {
      const left = Math.round(w * split);
      if (left < w) {
        const pixels = ctx.getImageData(left, 0, w - left, h);
        transformPixels(pixels.data, variant);
        ctx.putImageData(pixels, left, 0);
      }
    } else if (id === 'double') {
      ctx.globalAlpha = 0.48;
      ctx.drawImage(base, variant === 1 ? 0 : m * s * 0.09, variant === 0 ? 0 : m * s * 0.07);
    } else if (id === 'stroke') {
      ctx.fillStyle = '#322e2d';
      ctx.fillRect(variant ? x : 0, 0, variant ? w - x : x, h);
    } else if (id === 'tunnel') {
      const radius = m * (0.89 - 0.8 * s);
      const g = ctx.createRadialGradient(x, y, 0.72 * radius, x, y, radius + m * 0.05);
      g.addColorStop(0, 'transparent');
      g.addColorStop(1, '#080809');
      ctx.globalAlpha = Math.min(1, s * 2.5);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    } else if (id === 'glaucoma') {
      for (let i = 0; i < 11; i++)
        patch(
          x + w * 0.4 * Math.cos(i * 0.32),
          y - h * 0.31 * Math.sin(i * 0.32),
          m * (0.06 + s * 0.2),
          s * 0.65,
        );
      patch(x + 0.37 * w, y + 0.15 * h, m * 0.29, s * 0.95);
    } else if (id === 'cataract') {
      blurred(base, s);
      ctx.fillStyle = 'rgba(255,244,218,' + s * 0.45 + ')';
      ctx.fillRect(0, 0, w, h);
    } else if (id === 'amd') {
      ctx.beginPath();
      ctx.arc(x, y, m * (0.06 + 0.18 * s), 0, Math.PI * 2);
      ctx.clip();
      blurred(base, s);
      patch(x, y, m * (0.065 + 0.18 * s), s);
    } else if (id === 'retina') {
      blurred(base, 0.24 * s);
      for (const [a, d, r] of [
        [-0.26, -0.1, 0.18],
        [-0.06, 0.08, 0.09],
        [0.18, -0.21, 0.13],
        [0.29, 0.1, 0.15],
        [0.16, 0.18, 0.06],
        [-0.55, 0.12, 0.13],
      ])
        patch(x + m * a, y + m * d, r * m, s);
    } else if (id === 'aura') {
      ctx.globalAlpha = s;
      ctx.lineWidth = m * 0.014;
      ctx.lineJoin = 'round';
      for (let i = 0; i < 3; i++) {
        ctx.strokeStyle = ['#a4d5fb', '#ffed95', '#f9b9d1'][i];
        ctx.beginPath();
        for (let j = -17; j <= 17; j++) {
          const rad =
            m * (0.26 + 0.12 * Math.sin(time * 0.23) + Math.abs(j % 2) * 0.04 + i * 0.013);
          ctx.lineTo(x + Math.cos(j * 0.12) * rad, y + Math.sin(j * 0.12) * rad);
        }
        ctx.stroke();
      }
    } else if (overlays[id]) {
      ctx.globalAlpha = Math.min(1, s * 1.37);
      const [a, d] =
        id === 'floaters' ? drift : [0.025 * Math.sin(time * 0.59), 0.038 * Math.cos(time * 0.48)];
      ctx.drawImage(
        overlays[id],
        x + (a - 0.5) * m * 1.53,
        y + (d - 0.5) * m * 1.53,
        m * 1.53,
        m * 1.53,
      );
    }
    ctx.restore();
  }
  return { canvas, draw, dispose() {} };
}

const linear = Array.from({ length: 256 }, (_, i) =>
  i <= 10 ? i / 3294.6 : ((i / 255 + 0.055) / 1.055) ** 2.4,
);
const srgb = Uint8ClampedArray.from(
  { length: 4097 },
  (_, i) => 255 * (i <= 12 ? (12.92 * i) / 4096 : 1.055 * (i / 4096) ** (1 / 2.4) - 0.055),
);

export function transformPixels(pixels, variant) {
  const mat = colourMatrices[variant];
  for (let i = 0; i < pixels.length; i += 4) {
    const red = linear[pixels[i]],
      green = linear[pixels[i + 1]],
      blue = linear[pixels[i + 2]];
    for (let j = 0; j < 3; j++) {
      const v = red * mat[j * 3] + green * mat[j * 3 + 1] + blue * mat[j * 3 + 2];
      pixels[i + j] = srgb[Math.round(clamp(v) * 4096)];
    }
  }
}
