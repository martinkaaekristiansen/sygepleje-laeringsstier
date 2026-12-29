import * as T from './three.module.min.js';
import { paint, batch } from './stue13-model.js';
import { artwork } from './stue13-clues.js';

// Separate from the shell so the clues are also present in the AR miniature.
export function workbench(k, solid, shell) {
  const { root, group, put, mesh, box, ball, post, image, label, steel, blue, ivory, dark, glow } =
    k;
  const rear = group(root, 0, 0, 0);
  const gold = '#eca950';
  const picture = (id) =>
    paint(720, 640, (c) => {
      c.scale(2, 2);
      artwork(c, id);
    });
  function frame(p, id, w, h) {
    box(p, dark, 0, 0, 0, w + 0.09, h + 0.09, 0.046, 0.016);
    box(p, steel, 0, 0, 0.026, w + 0.055, h + 0.055, 0.014);
    image(p, picture(id), 0, 0, 0.035, w, h);
    for (const x of [-1, 1])
      for (const y of [-1, 1])
        post(p, steel, x * (w / 2 + 0.011), y * (h / 2 + 0.011), 0.037, 0.007, 0.008).rotation.x =
          Math.PI / 2;
  }
  const poster = group(rear, -1.96, 1.56, 2.81);
  poster.rotation.y = Math.PI;
  frame(poster, 'curve', 0.92, 0.82);
  const ab = group(solid, 3.2, 1.62, 1.31);
  ab.rotation.y = -Math.PI / 2;
  frame(ab, 'legend', 0.97, 0.86);

  // The clock is stopped at the instant of the initial observations.
  const clock = group(rear, -1.96, 2.35, 2.8);
  clock.rotation.y = Math.PI;
  post(clock, dark, 0, 0, 0, 0.217, 0.078).rotation.x = Math.PI / 2;
  post(clock, ivory, 0, 0, 0.04, 0.196, 0.012).rotation.x = Math.PI / 2;
  for (let i = 0; i < 60; i++) {
    const a = (2 * Math.PI * i) / 60;
    box(
      clock,
      dark,
      0.172 * Math.sin(a),
      0.172 * Math.cos(a),
      0.047,
      i % 5 ? 0.002 : 0.011,
      i % 5 ? 0.01 : 0.031,
      0.004,
    ).rotation.z = -a;
  }
  for (const [a, r] of [
    [2.216 / 12, 0.106],
    [13 / 60, 0.156],
  ]) {
    const hand = group(clock, 0, 0, 0.054);
    hand.rotation.z = -Math.PI * 2 * a;
    box(hand, dark, 0, r * 0.47, 0, 0.012, r, 0.005);
  }
  post(clock, '#cd5145', 0, 0, 0.061, 0.019, 0.009).rotation.x = Math.PI / 2;
  const counter = group(rear, 0.07, 0, 2.55);
  counter.rotation.y = Math.PI;
  box(counter, ivory, 0, 0.902, 0, 2.77, 0.078, 0.602, 0.025);
  box(counter, steel, 0, 0.847, 0, 2.7, 0.044, 0.531);
  for (const x of [-1.22, 1.22]) {
    box(counter, '#437683', x, 0.43, 0, 0.085, 0.84, 0.522, 0.012);
    box(counter, dark, x, 0.039, 0, 0.136, 0.07, 0.55);
  }
  box(counter, steel, 0, 0.263, -0.196, 2.46, 0.062, 0.054);
  glow(counter, 0, 0, 0.008, 0, 3.86, 1.3, 0.94, true);
  box(counter, dark, 0, 2.194, -0.161, 2.66, 0.116, 0.265, 0.022);
  box(counter, '!#fff6db', 0, 2.128, -0.133, 2.47, 0.025, 0.17);
  glow(counter, 0xffcb96, 0, 2.101, 0.007, 3.14, 0.36, 0.33);
  glow(counter, 0xffe6b5, 0, 0.946, 0.01, 2.41, 0.655, 0.55, true);
  put(rear, new T.PointLight(0xffdfb8, 1.45, 3.4), -0.49, 2.036, 2.026);
  const safe = group(counter, 0.625, 1.56, -0.114);
  box(safe, dark, 0, 0, 0, 0.845, 0.881, 0.389, 0.036);
  box(safe, '#274253', 0, 0, 0.19, 0.782, 0.82, 0.055, 0.009);
  for (const y of [-0.21, 0.17]) {
    box(safe, ivory, 0, y, 0.251, 0.717, 0.032, 0.077);
    for (let i = 0; i < 7; i++) {
      if (i === 3 && y < 0) continue;
      post(safe, '#aecee1', -0.28 + i * 0.091, y + 0.105, 0.243, 0.027, 0.175);
      post(safe, blue, -0.28 + i * 0.091, y + 0.192, 0.243, 0.032, 0.042);
    }
  }
  // Pivot around the left hinge of the cabinet.
  const hatch = new T.Group();
  hatch.position.set(-0.402, 0, 0.288);
  box(hatch, ivory, 0.401, 0, 0, 0.8, 0.849, 0.049, 0.021);
  box(hatch, '#1c4351', 0.401, 0.062, 0.026, 0.713, 0.626, 0.013, 0.012);
  label(hatch, 'K7', 0.38, 0.13, 0.035, 0.376, 0.247, '#163744', '#ffce8b');
  label(hatch, 'ØVEPRØVER', 0.39, -0.068, 0.035, 0.492, 0.088, '#163744', '#e9f9ff');
  box(hatch, steel, 0.693, -0.294, 0.037, 0.063, 0.149, 0.055, 0.018);
  post(hatch, gold, 0.693, -0.285, 0.072, 0.036, 0.023).rotation.x = Math.PI / 2;
  box(hatch, dark, 0.693, -0.285, 0.086, 0.009, 0.038, 0.003);
  for (let j = 0; j < 7; j++)
    box(hatch, dark, 0.115 + j * 0.057, -0.325, 0.026, 0.035, 0.049, 0.006);
  const lamp = group(counter, -0.527, 1.435, -0.07);
  lamp.rotation.x = -0.14;
  box(lamp, dark, 0, 0, 0, 1.032, 0.941, 0.095, 0.03);
  box(lamp, steel, 0, 0, 0.045, 1.001, 0.907, 0.034);
  box(lamp, '!#c5f6ea', 0, 0, 0.063, 0.943, 0.833, 0.009);
  for (const x of [-0.328, 0.328])
    post(lamp, steel, x, 0.366, 0.083, 0.026, 0.043).rotation.x = Math.PI / 2;
  label(lamp, 'NaCl', 0, 0, 0.069, 0.321, 0.115, '#c5f6ea', '#77b6ae');
  glow(lamp, 0x84fef2, 0, 0, 0.055, 2.5, 2.23, 0.25);
  const slide = image(lamp, picture('osmosis'), 0, 0, 0.071, 0.92, 0.818);
  for (let j = 0; j < 3; j++) {
    const x = -1.24 + j * 0.066;
    box(
      counter,
      ['#27768c', '#cec8a4', '#417f77'][j],
      x,
      1.113,
      -0.038,
      0.064,
      0.338,
      0.266,
      0.009,
    );
    box(counter, ivory, x, 1.149, 0.096, 0.044, 0.156, 0.008);
    post(counter, dark, x, 1.013, 0.096, 0.015, 0.013).rotation.x = Math.PI / 2;
  }
  // Slim wastebasket at the end of the bench and a faceted paper ball.
  const bin = group(solid, 2.21, 0, 1.94);
  post(bin, '#64879a', 0, 0.268, 0, 0.167, 0.525, 0.203);
  post(bin, steel, 0, 0.54, 0, 0.213, 0.041);
  post(bin, dark, 0, 0.562, 0, 0.195, 0.008);
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2;
    const g = group(bin, 0, 0.268, 0);
    g.rotation.y = a;
    box(g, '#1d3345', 0, 0.02, 0.186, 0.018, 0.349, 0.006, 0.003).rotation.x = 0.071;
  }
  glow(bin, 0, 0, 0.008, 0, 1.12, 0.95, 0.93, true);
  const paper = group(root, 1.64, 0.005, 1.54);
  const geo = new T.IcosahedronGeometry(0.098, 2),
    v = geo.attributes.position;
  for (let i = 0; i < v.count; i++) {
    const x = v.getX(i),
      y = v.getY(i),
      z = v.getZ(i);
    const f = 0.95 + 0.26 * Math.cos(x * 157 + y * 100 + z * 119);
    v.setXYZ(i, 1.22 * x * f, 0.78 * y * f, z * f);
  }
  geo.computeVertexNormals();
  mesh(
    paper,
    geo,
    new T.MeshStandardMaterial({ color: '#fff0c4', emissive: '#5c5343', flatShading: true }),
    0,
    0.081,
    0,
  );
  box(paper, '#fff1c8', 0.059, 0.103, 0, 0.136, 0.006, 0.093).rotation.z = 0.76;
  glow(paper, 0, 0, 0.005, 0, 0.5, 0.317, 0.89, true);
  // Back wall trim and a shallow dispenser beyond the worktop.
  box(shell, dark, 0, 0.073, 2.86, 6.6, 0.146, 0.067);
  box(shell, steel, 0, 0.86, 2.863, 6.6, 0.087, 0.07);
  const pump = group(shell, 2.23, 1.4, 2.8);
  pump.rotation.y = Math.PI;
  box(pump, ivory, 0, 0, 0, 0.278, 0.462, 0.171, 0.037);
  box(pump, blue, 0, -0.061, 0.088, 0.106, 0.166, 0.024, 0.021);
  box(pump, steel, 0, -0.262, 0.113, 0.156, 0.033, 0.127);
  label(pump, 'SPRIT', 0, 0.11, 0.088, 0.192, 0.063);
  // Keep the moving door out of the rigid furniture batch.
  batch(rear);
  const tube = group(safe, -0.007, -0.105, 0.243);
  post(tube, '#892737', 0, 0, 0, 0.027, 0.175);
  post(tube, '#ac59a8', 0, 0.087, 0, 0.032, 0.042);
  label(tube, '713', 0, 0.011, 0.029, 0.052, 0.041, '#efefe8', '#14415a');
  safe.add(hatch);
  batch(hatch);
  return {
    rear,
    update(s, slot, r) {
      hatch.rotation.y += ((slot === 'cupboard' ? -1.42 : 0) - hatch.rotation.y) * r;
      tube.visible = !s.items.includes('tube');
      slide.visible = s.items.includes('osmosis');
      paper.visible = !s.items.includes('paper');
    },
  };
}
