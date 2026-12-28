import { colourMatrices } from './vision-content.js';
import { vertex, fragment, framing, effectNumber, makeOverlays } from './vision-effects.js';
import { canvasRenderer } from './vision-canvas.js';

export function pose(yaw, pitch) {
  const a = yaw * 0.5,
    b = pitch * 0.5;
  return [
    Math.sin(b) * Math.cos(a),
    Math.sin(a) * Math.cos(b),
    -Math.sin(a) * Math.sin(b),
    Math.cos(a) * Math.cos(b),
  ];
}

export function createRenderer(host, forceSimple = false) {
  const overlays = makeOverlays();
  const canvas = document.createElement('canvas');
  host.replaceChildren(canvas);
  const gl =
    !forceSimple &&
    canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false });
  if (gl) {
    try {
      return webglRenderer(gl, overlays);
    } catch (e) {
      console.warn('Skifter til enkel visning', e);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    }
  }
  const simple = document.createElement('canvas');
  host.replaceChildren(simple);
  return canvasRenderer(simple, overlays);
}

function webglRenderer(gl, overlays) {
  const program = gl.createProgram();
  function compile(type, src) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, src);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  compile(gl.VERTEX_SHADER, vertex);
  compile(gl.FRAGMENT_SHADER, fragment);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw Error(
      gl
        .getAttachedShaders(program)
        .map((s) => gl.getShaderInfoLog(s))
        .join(' ') + gl.getProgramInfoLog(program),
    );
  }
  gl.useProgram(program);
  const loc = {};
  for (let i = 0; i < gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS); i++) {
    const name = gl.getActiveUniform(program, i).name;
    loc[name] = gl.getUniformLocation(program, name);
  }
  const textures = new Map();
  function bind(slot, source, repeat, mips, refresh = false) {
    gl.activeTexture(gl.TEXTURE0 + slot);
    const texture = textures.get(source);
    if (texture) {
      gl.bindTexture(gl.TEXTURE_2D, texture);
      if (!source.videoWidth && !refresh) return;
    } else {
      const next = gl.createTexture();
      textures.set(source, next);
      gl.bindTexture(gl.TEXTURE_2D, next);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    }
    gl.texParameteri(
      gl.TEXTURE_2D,
      gl.TEXTURE_MIN_FILTER,
      mips ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR,
    );
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    if (mips) gl.generateMipmap(gl.TEXTURE_2D);
  }
  gl.uniform1i(loc.scene, 0);
  gl.uniform1i(loc.overlay, 1);
  // Show a short, head-relative label only after an in-session adjustment.
  // Keep the text out of the simulated image and the comparison view.
  let captionUntil = 0;
  const badge = document.createElement('canvas');
  badge.width = 576;
  badge.height = 96;
  gl.uniform1i(loc.label, 2);
  bind(2, badge, false, false);
  function caption(text) {
    const ctx = badge.getContext('2d');
    ctx.fillStyle = '#0b202a';
    ctx.fillRect(0, 0, badge.width, badge.height);
    ctx.fillStyle = '#78efcf';
    ctx.font = '600 35px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(text, 288, 60, 534);
    bind(2, badge, false, false, true);
    captionUntil = performance.now() + 2000;
  }
  function draw(source, state, eye) {
    const { id, variant, strength, split, focus, scene, time, drift, zoom, yaw, pitch } = state;
    const pano = scene === 'pano';
    const { width: w, height: h, x = 0, y = 0 } = eye?.viewport || gl.canvas;
    gl.bindFramebuffer(gl.FRAMEBUFFER, eye?.framebuffer ?? null);
    gl.viewport(x, y, w, h);
    const crop = framing(w, h, source, state);
    const proj = eye?.view.projectionMatrix;
    const q = eye?.view.transform.orientation;
    const focal = zoom * 1.35;
    gl.uniform4fv(
      loc.lens,
      proj
        ? [proj[0], proj[5], proj[8], proj[9]]
        : [focal * Math.min(1, h / w), focal * Math.min(1, w / h), 0, 0],
    );
    gl.uniform4fv(loc.rotation, q ? [q.x, q.y, q.z, q.w] : pose(yaw, pitch));
    gl.uniform4fv(loc.crop, crop);
    gl.uniform1f(
      loc.labelFade,
      eye && !split ? Math.min(1, Math.max(0, (captionUntil - performance.now()) / 350)) : 0,
    );
    gl.uniform1f(
      loc.detail,
      scene === 'room' ? Math.max(0, Math.log2((source.height * crop[3]) / h)) : 0,
    );
    gl.uniform1i(loc.xr, Boolean(eye));
    gl.uniform1i(loc.panorama, pano);
    gl.uniform1i(loc.effect, effectNumber(id));
    gl.uniform1i(loc.variant, variant);
    gl.uniform1f(loc.strength, strength / 100);
    gl.uniform1f(loc.split, split);
    gl.uniform1f(loc.time, time);
    gl.uniform2fv(loc.drift, drift);
    gl.uniform2fv(loc.focus, focus);
    gl.uniform2f(loc.size, w, h);
    gl.uniform1f(
      loc.scale,
      ((source.videoHeight || source.height) * (pano ? 0.66 : crop[3])) / 720,
    );
    gl.uniformMatrix3fv(loc.colour, false, colourMatrices[variant]);
    bind(
      0,
      source,
      pano,
      scene !== 'camera' ||
        ['glaucoma', 'cataract', 'amd', 'retina', 'myopia', 'aura'].includes(id),
    );
    bind(1, overlays[id] || overlays.card, false, true);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function release(source) {
    if (textures.has(source)) {
      gl.deleteTexture(textures.get(source));
      textures.delete(source);
    }
  }
  function dispose() {
    for (const t of textures.values()) gl.deleteTexture(t);
    textures.clear();
    gl.deleteProgram(program);
  }
  return { gl, canvas: gl.canvas, draw, dispose, caption, release };
}
