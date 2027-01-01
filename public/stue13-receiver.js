import { batch, paint } from './stue13-model.js';

// Keep the ledge with the receiver when the walls are hidden in the AR model.
export function receiver(k, solid) {
  const { root, group, box, post, steel, ball, image, glow, wire, dark } = k;
  const sill = group(solid, -3.057, 0.839, 0.53);
  sill.rotation.y = Math.PI / 2;
  box(sill, steel, 0, -0.02, 0.044, 0.81, 0.046, 0.247, 0.008);
  const unit = group(root, -3.027, 0.844, 0.53);
  unit.rotation.y = Math.PI / 2 - 0.089;
  const cream = '#eee1bc',
    wood = '#74371e',
    gold = '#d89d53',
    black = '#131a20';
  glow(unit, 0, 0, 0.001, 0, 0.78, 0.27, 0.9, true);
  for (const s of [-1, 1]) {
    box(unit, black, 0.194 * s, 0.012, 0, 0.062, 0.023, 0.117, 0.006);
    box(unit, wood, 0.248 * s, 0.142, 0, 0.032, 0.25, 0.163, 0.012);
    box(unit, steel, 0.154 * s, 0.278, -0.009, 0.026, 0.026, 0.032, 0.004);
  }
  box(unit, wood, 0, 0.142, 0, 0.499, 0.254, 0.157, 0.02);
  box(unit, gold, 0, 0.142, 0.071, 0.466, 0.226, 0.022, 0.01);
  box(unit, cream, 0, 0.142, 0.078, 0.455, 0.217, 0.015, 0.007);
  wire(
    unit,
    dark,
    0.011,
    [-0.154, 0.279, -0.009],
    [-0.148, 0.322, -0.009],
    [-0.119, 0.333, -0.009],
    [0.119, 0.333, -0.009],
    [0.148, 0.322, -0.009],
    [0.154, 0.279, -0.009],
  );
  box(unit, black, 0, 0.333, -0.009, 0.23, 0.028, 0.033, 0.01);
  // Two telescopic sections and a chrome ball at the aerial tip.
  const rod = group(unit, 0.209, 0.27, -0.041);
  rod.rotation.z = -0.45;
  ball(rod, steel, 0, 0, 0, 0.016, 0.016, 0.016);
  post(rod, steel, 0, 0.111, 0, 0.0047, 0.222);
  post(rod, steel, 0, 0.312, 0, 0.0026, 0.188);
  ball(rod, cream, 0, 0.406, 0, 0.006, 0.007, 0.006);

  const grille = paint(650, 460, (c, w, h) => {
    const g = c.createRadialGradient(320, 227, 71, 320, 227, 340);
    g.addColorStop(0, '#1c1716');
    g.addColorStop(0.54, '#292622');
    g.addColorStop(1, '#61513e');
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 60; i++) {
      c.fillStyle = i % 2 ? '#e1c19266' : '#e5bc7b88';
      c.fillRect(0, i * 8, w, 2);
      for (let j = 0; j < 68; j++) {
        c.fillStyle = (j + i) % 2 ? '#d7c09b99' : '#080a0dcc';
        c.fillRect(j * 10, i * 8, 3, 7);
      }
    }
    c.fillStyle = '#212625';
    c.fillRect(190, 336, 270, 72);
    c.strokeStyle = c.fillStyle = '#ffe2a3';
    c.lineWidth = 3;
    c.strokeRect(190, 336, 270, 72);
    c.font = 'italic bold 46px Georgia, serif';
    c.textAlign = 'center';
    c.fillText('Natvagt', 325, 389);
  });
  box(unit, black, -0.083, 0.141, 0.085, 0.266, 0.192, 0.007, 0.004);
  image(unit, grille, -0.083, 0.141, 0.089, 0.259, 0.184);
  for (const x of [0.098, 0.176]) {
    for (const [material, radius, z, depth] of [
      [black, 0.036, 0.09, 0.008],
      [steel, 0.033, 0.102, 0.023],
      [cream, 0.027, 0.114, 0.005],
    ]) {
      post(unit, material, x, 0.131, z, radius, depth).rotation.x = Math.PI / 2;
    }
    box(unit, wood, x, 0.149, 0.117, 0.003, 0.014, 0.001);
  }
  const dial = paint(520, 151, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#5e3118');
    g.addColorStop(1, '#c5722f');
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#ffdf98';
    for (let i = 0; i <= 48; i++) c.fillRect(20 + i * 10, 13, 3, i % 3 === 0 ? 37 : 16);
    c.font = 'bold 62px monospace';
    c.textAlign = 'center';
    for (let i = 0; i < 4; i++) c.fillText(String(i + 1), 80 + i * 120, 124);
  });
  box(unit, black, 0.137, 0.206, 0.086, 0.154, 0.057, 0.008, 0.004);
  image(unit, dial, 0.137, 0.206, 0.091, 0.146, 0.044);
  for (let i = 0; i < 4; i++)
    box(unit, i ? black : '#ab3620', 0.083 + i * 0.036, 0.067, 0.093, 0.029, 0.025, 0.018, 0.004);
  glow(unit, 0xff983a, 0.137, 0.206, 0.094, 0.27, 0.145, 0.37);
  batch(unit);
  const needle = box(unit, '!#ffdec6', 0.073, 0.207, 0.093, 0.003, 0.044, 0.001);
  const led = ball(unit, '!#76ffdb', 0.042, 0.225, 0.093, 0.005, 0.005, 0.002);
  const halo = glow(unit, 0x4fffd3, 0.042, 0.225, 0.097, 0.069, 0.069);
  return (radio) => {
    needle.position.x = radio?.channel ? 0.0865 + 0.0337 * (radio.channel - 1) : 0.073;
    halo.visible = led.visible = radio?.status === 'playing';
  };
}
