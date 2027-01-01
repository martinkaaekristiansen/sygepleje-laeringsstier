import * as T from './three.module.min.js';
import { kit, batch, paint } from './stue13-model.js';
import { workbench } from './stue13-store.js';
import { drawers, storage, units, vitals } from './stue13-engine.js';
import { bedside } from './stue13-bed.js';
import { receiver } from './stue13-receiver.js';

export function buildRoom(root) {
  const k = kit(root),
    {
      group,
      put,
      mesh,
      box,
      ball,
      post,
      wire,
      glow,
      image,
      label,
      wheels,
      steel,
      dark,
      blue,
      ivory,
    } = k;
  const solid = group(root, 0, 0, 0),
    shell = group(root, 0, 0, 0);
  const point = (c, x, y, z, i, r) => put(root, new T.PointLight(c, i, r), x, y, z);
  root.add(new T.HemisphereLight(0xc8eaff, 0x628ca0, 0.41));
  point(0xb7f6ff, 0, 1.88, -1.85, 1.52, 4);
  const windowLight = point(0x49cfff, -2.36, 2.25, 0.25, 4, 5.6);
  point(0xffcdac, 1.46, 2.3, 0.28, 2.7, 4.2);
  const alarm = point(0xff2a16, 2.41, 2.2, -2.06, 1.65, 2.2);
  const rain = new T.TextureLoader().load(new URL('./stue13-regn.webp', import.meta.url).href);
  rain.colorSpace = T.SRGBColorSpace;
  const noise = paint(512, 512, (c) => {
    for (let i = 0; i < 512; i++)
      for (let j = 0; j < 512; j++) {
        const n = Math.floor(202 + Math.random() * 53);
        c.fillStyle = 'rgb(' + n + ',' + n + ',' + n + ')';
        c.fillRect(i, j, 1, 1);
      }
  });
  noise.wrapS = noise.wrapT = T.RepeatWrapping;
  noise.repeat.set(5, 3);
  const wall = new T.MeshStandardMaterial({ map: noise, color: '#477180' });
  const floor = new T.MeshStandardMaterial({ color: '#3e6069', map: noise, roughness: 0.34 });
  box(solid, floor, 0, -0.055, 0, 6.6, 0.11, 5.8);
  box(solid, wall, -0.812, 1.5, -2.65, 4.976, 3, 0.2);
  box(solid, wall, 3.148, 1.5, -2.65, 0.304, 3, 0.2);
  box(solid, wall, 2.34, 2.58, -2.65, 1.34, 0.84, 0.2);
  for (const side of [-1, 1]) {
    box(shell, wall, side * 3.35, 1.5, 0, 0.1, 3, 5.8);
    box(shell, dark, side * 3.27, 0.082, 0, 0.055, 0.164, 5.8);
    box(shell, steel, side * 3.26, 0.86, 0, 0.075, 0.09, 5.8);
  }
  box(shell, wall, 0, 1.5, 2.94, 6.6, 3, 0.1);
  box(shell, wall, 0, 3.015, 0, 6.6, 0.06, 5.8);
  for (let i = -5; i <= 5; i++) {
    box(shell, dark, i * 0.6, 2.978, 0, 0.012, 0.014, 5.8);
    box(shell, dark, 0, 2.977, i * 0.6, 6.6, 0.014, 0.012);
  }
  for (const x of [-1.5, 1.5]) {
    box(shell, steel, x, 2.95, 0.3, 0.58, 0.055, 1.14);
    box(shell, '!#ccf6ff', x, 2.92, 0.3, 0.51, 0.02, 1.08);
  }
  const bench = workbench(k, solid, shell);
  box(solid, dark, -0.82, 0.075, -2.53, 4.96, 0.15, 0.06);
  box(solid, steel, -0.82, 0.86, -2.516, 4.96, 0.11, 0.08);
  function windowFrame(g, w) {
    box(g, dark, 0, 0, 0, w + 0.12, 1.98, 0.09);
    image(g, rain, 0, 0, 0.05, w, 1.85);
    for (const x of [-w / 2, 0, w / 2]) box(g, '#283a44', x, 0, 0.08, 0.046, 1.94, 0.09);
    box(g, steel, 0, -0.955, 0.105, w + 0.1, 0.036, 0.25);
    for (let i = 0; i < 14; i++)
      box(g, '#315260', 0, 0.92 - i * 0.04, 0.17, w + 0.04, 0.012, 0.064).rotation.x = 0.38;
    for (let i of [-1, 1]) box(g, steel, i * w * 0.42, 0.63, 0.184, 0.004, 0.62, 0.004);
  }
  windowFrame(group(solid, -2.207, 1.776, -2.49), 1.98);
  const left = group(shell, -3.22, 1.776, 0);
  left.rotation.y = Math.PI / 2;
  windowFrame(left, 4.76);
  const tune = receiver(k, solid);
  for (let i = 0; i < 26; i++)
    box(solid, ivory, -3.09 + i * 0.067, 0.473, -2.43, 0.054, 0.59, 0.11, 0.013);
  for (const z of [-1.48, -0.9, -0.45, 0.1, 0.76, 1.25, 1.97])
    glow(solid, 0x5ad9ff, -2.54, 0.003, z, 1.34, 0.45, 0.26, true);
  for (let i = 0; i < 14; i++)
    glow(
      solid,
      0xabebff,
      -1.47 + 0.06 * i,
      0.004,
      -0.55 + i * 0.19,
      0.07 + Math.random() * 0.05,
      1.72,
      0.07,
      true,
    );
  // Curtain folds and rail along the outer wall.
  const drape = new T.PlaneGeometry(1.37, 2.7, 104, 23),
    v = drape.attributes.position;
  for (let i = 0; i < v.count; i++) {
    const x = v.getX(i),
      y = v.getY(i);
    v.setZ(
      i,
      0.065 * Math.sin(x * 45 + y * 0.6) + 0.02 * Math.sin(x * 18 + y * 1.6) + 0.066 * y * y,
    );
  }
  drape.computeVertexNormals();
  mesh(
    shell,
    drape,
    new T.MeshStandardMaterial({ color: '#31657a', side: T.DoubleSide, map: noise }),
    3.04,
    1.52,
    -0.65,
  ).rotation.y = -Math.PI / 2;
  box(shell, steel, 2.96, 2.91, 0, 0.04, 0.05, 4.76);

  // Sliding theatre door with glazed slot, intercom and room number.
  const portal = group(solid, 2.34, 0, -2.43);
  box(portal, dark, 0, 2.214, 0, 1.48, 0.13, 0.13);
  for (const side of [-1, 1]) box(portal, dark, side * 0.685, 1.08, 0, 0.095, 2.16, 0.13);
  // The door stays shut until the bedside check and the emergency call.
  const hall = group(root, 2.34, 0, -2.42);
  box(hall, '!#c7dee0', 0, 1.22, -3.63, 2.55, 2.44, 0.05);
  for (const side of [-1, 1]) {
    box(hall, '!#90afb9', side * 1.25, 1.21, -1.96, 0.07, 2.42, 3.4);
    box(hall, '!#467d85', side * 1.2, 0.89, -1.96, 0.083, 0.086, 3.41);
    box(hall, '!#35757e', side * 0.398, 1.01, -3.55, 0.783, 2.02, 0.054);
    box(hall, '!#b3eced', side * 0.264, 1.453, -3.51, 0.318, 0.655, 0.053);
    box(hall, '!#d0e7dc', side * 0.398, 0.944, -3.507, 0.76, 0.092, 0.032);
  }
  box(hall, '!#81aab5', 0, -0.045, -1.83, 2.54, 0.088, 3.66);
  box(hall, '!#64858b', 0, 2.436, -1.83, 2.54, 0.054, 3.66);
  for (let i = 0; i < 4; i++) {
    box(hall, '!#fffdeb', 0, 2.383, -0.63 - 0.77 * i, 1.65, 0.06, 0.265);
    glow(hall, 0xc0fbff, 0, 0.01, -0.63 - 0.77 * i, 1.75, 0.65, 0.42, true);
  }
  label(hall, 'OPERATION', 0, 2.204, -3.55, 1.235, 0.231, '#0e454f', '#fff');
  glow(hall, 0x78fff3, 0, 1.35, 0.124, 1.4, 2.46, 0.32);
  glow(hall, 0x89eaea, 0, 0.017, 0.577, 1.7, 2.83, 0.38, true);
  batch(hall);
  hall.visible = false;
  const door = group(root, 2.34, 0, -2.321);
  box(door, '#354658', 0, 1.09, 0, 1.3, 2.17, 0.06);
  box(door, steel, -0.34, 1.58, 0.04, 0.36, 0.83, 0.03);
  box(door, '!#0f2637', -0.34, 1.58, 0.06, 0.312, 0.79, 0.02);
  for (let i = 0; i < 16; i++)
    box(door, '#334d58', -0.34, 1.23 + i * 0.047, 0.074, 0.31, 0.022, 0.008);
  box(door, steel, 0, 0.18, 0.04, 1.28, 0.33, 0.024);
  post(door, steel, 0.49, 0.995, 0.116, 0.024, 0.48);
  for (let y of [0.8, 1.19]) box(door, steel, 0.49, y, 0.068, 0.04, 0.043, 0.09);
  box(door, dark, 0.24, 1.67, 0.04, 0.44, 0.44, 0.07, 0.03);
  label(door, '13', 0.24, 1.67, 0.077, 0.41, 0.38, '#240f1a', '#ff564a');
  box(door, dark, 0.225, 1.12, 0.06, 0.235, 0.32, 0.08, 0.02);
  label(door, 'ID', 0.225, 1.19, 0.102, 0.18, 0.09, '#08323d', '#7afceb');
  for (let i = 0; i < 4; i++) box(door, steel, 0.225, 1.08 - 0.018 * i, 0.104, 0.167, 0.006, 0.003);
  box(portal, '!#ff6855', 0, 2.32, 0.08, 0.53, 0.06, 0.064);
  glow(solid, 0xff412a, 2.34, 2.32, -2.22, 1.43, 0.69, 0.65);
  glow(solid, 0xff5237, 2.33, 0.012, -1.55, 1.26, 3.35, 0.27, true);
  // Headwall services.
  box(solid, dark, 0.1, 1.56, -2.446, 2.51, 0.3, 0.18);
  box(solid, ivory, 0.1, 1.56, -2.344, 2.49, 0.242, 0.043);
  for (const y of [1.435, 1.685]) box(solid, steel, 0.1, y, -2.31, 2.51, 0.032, 0.056);
  for (let i = 0; i < 6; i++) {
    const x = i < 3 ? -0.976 + i * 0.136 : 0.637 + (i - 3) * 0.125;
    box(solid, '#607784', x, 1.56, -2.31, 0.11, 0.139, 0.035, 0.01);
    post(solid, [blue, ivory, '#ffb229'][i % 3], x, 1.56, -2.265, 0.042, 0.07).rotation.x =
      Math.PI / 2;
    post(solid, dark, x, 1.56, -2.227, 0.019, 0.01).rotation.x = Math.PI / 2;
  }
  box(solid, steel, 0, 1.69, -2.273, 1.04, 0.128, 0.26, 0.02);
  box(solid, '!#dcffff', 0, 1.65, -2.13, 0.97, 0.061, 0.041);
  glow(solid, 0x79efff, 0, 1.64, -2.097, 2.25, 0.64, 0.65);
  glow(solid, 0x71edff, 0, 1.19, -2.48, 2.8, 1.2, 0.42);
  box(solid, ivory, 0.55, 1.247, -2.41, 0.2, 0.26, 0.12, 0.027);
  const call = post(root, '!#ff392c', 0.55, 1.26, -2.33, 0.074, 0.06);
  call.rotation.x = Math.PI / 2;
  const halo = glow(root, 0xff3020, 0.55, 1.26, -2.27, 0.62, 0.62);
  label(solid, 'AKUT', 0.55, 1.151, -2.346, 0.134, 0.039, '#791710');
  wire(
    solid,
    ivory,
    0.011,
    [0.55, 1.16, -2.4],
    [0.59, 0.84, -2.3],
    [0.64, 0.77, -2.18],
    [0.48, 1, -1.57],
  );

  const bed = bedside(k);
  const monitor = group(solid, -1.045, 1.49, -1.775);
  monitor.rotation.y = 0.14;
  post(monitor, steel, 0, -0.684, 0, 0.03, 1.37);
  wheels(group(monitor, 0, -1.49, 0), 0, 0, 0.52, 0.52);
  box(monitor, steel, 0, -1.34, 0, 0.51, 0.032, 0.48);
  box(monitor, ivory, 0, 0, 0, 0.61, 0.45, 0.12, 0.037);
  box(monitor, dark, 0, 0.02, 0.055, 0.57, 0.36, 0.049, 0.02);
  const screen = paint(600, 360, () => {});
  image(monitor, screen, 0, 0.02, 0.081, 0.54, 0.326);
  for (let i = 0; i < 6; i++)
    box(
      monitor,
      i === 0 ? '!#74ffbf' : dark,
      -0.233 + 0.049 * i,
      -0.184,
      0.062,
      0.032,
      0.018,
      0.009,
      0.004,
    );
  post(monitor, blue, 0.228, -0.18, 0.076, 0.026, 0.043).rotation.x = Math.PI / 2;
  box(monitor, steel, 0, -0.54, 0.034, 0.453, 0.024, 0.31, 0.01);
  for (const y of [-0.35, -0.462]) {
    box(monitor, ivory, 0, y, 0.054, 0.36, 0.102, 0.234, 0.012);
    label(monitor, 'P   1     |    — —', -0.063, y, 0.173, 0.166, 0.064, '#00242c', '#46eadb');
    for (let i = 0; i < 3; i++)
      box(monitor, blue, 0.068 + i * 0.034, y, 0.173, 0.024, 0.018, 0.013);
  }
  for (let i = 0; i < 3; i++)
    wire(
      monitor,
      i === 0 ? ivory : dark,
      0.007,
      [0.24, -0.17 + i * -0.12, 0],
      [0.26, -0.59, 0.28 + i * 0.08],
      [0.34, -0.81, 0.59 + i * 0.104],
      [0.63, -0.44, 0.55 + i * 0.06],
      [0.96, -0.41, 0.44],
    );
  const iv = group(solid, 0.953, 0, -1.287);
  wheels(iv, 0, 0, 0.44, 0.44);
  post(iv, steel, 0, 1.165, 0, 0.015, 2.05);
  post(iv, dark, 0, 0.618, 0, 0.022, 0.81);
  for (let a = 0; a < 4; a++)
    box(iv, steel, 0, 0.16, 0, 0.54, 0.034, 0.037).rotation.y = Math.PI / 4 + (a * Math.PI) / 2;
  for (const i of [-1, 1]) {
    wire(
      iv,
      steel,
      0.008,
      [0, 2.14, 0],
      [i * 0.168, 2.14, 0],
      [i * 0.193, 2.076, 0],
      [i * 0.148, 2.06, 0],
      [i * 0.142, 2.083, 0],
    );
    const bag = group(iv, i * 0.164, 1.904, 0);
    box(bag, '#a8cdde', 0, 0, 0, 0.157, 0.285, 0.059, 0.028);
    box(bag, '#88bdcf', 0, -0.038, 0.017, 0.155, 0.191, 0.044, 0.02);
    label(bag, i === 1 ? 'NaCl' : 'IV', 0, 0.004, 0.043, 0.113, 0.083, '#e1eff0', '#286381', true);
    post(bag, steel, 0, -0.154, 0, 0.014, 0.048);
    post(bag, ivory, 0, -0.213, 0, 0.012, 0.064);
    wire(
      iv,
      '#8bd7df',
      0.005,
      [i * 0.164, 1.664, 0],
      [i * 0.196, 1.266, 0.019],
      [i * 0.122, 0.875, 0.08],
      [0.01, 1.035, 0.13],
    );
  }
  box(iv, ivory, 0, 1.18, 0.064, 0.187, 0.245, 0.097, 0.022);
  label(iv, 'IV', 0, 1.2, 0.114, 0.133, 0.084);
  for (let j = 0; j < 4; j++) box(iv, blue, -0.053 + j * 0.036, 1.116, 0.115, 0.023, 0.02, 0.011);
  // Independent trays are kept outside the rigid room batch.
  const cart = group(root, 1.82, 0, -0.394);
  cart.rotation.y = -0.44;
  wheels(cart, 0, 0, 0.83, 0.52);
  box(cart, '#482535', 0, 0.596, 0, 0.864, 0.84, 0.564, 0.033);
  for (const x of [-0.445, 0.445]) box(cart, ivory, x, 0.596, 0, 0.062, 0.855, 0.61, 0.026);
  const pickups = {};
  const trays = drawers.map((id, j) => {
    const p = group(cart, 0, 0.904 - j * 0.155, 0),
      y = 0;
    box(p, '#bd293a', 0, y, 0.287, 0.808, 0.144, 0.048, 0.012);
    box(p, '#798f9c', 0, -0.058, 0.01, 0.802, 0.023, 0.541);
    for (const x of [-0.39, 0.39]) box(p, steel, x, 0, 0.01, 0.023, 0.12, 0.537);
    const item = storage[id][1];
    const contents = new T.Group();
    if (id === 'three') box(contents, blue, 0, -0.04, 0.094, 0.291, 0.007, 0.23);
    else if (id === 'five') {
      post(contents, '#efa84d', -0.096, -0.034, 0.112, 0.058, 0.021);
      post(contents, dark, -0.096, -0.022, 0.112, 0.029, 0.006);
      box(contents, '#efa84d', 0.045, -0.034, 0.112, 0.197, 0.021, 0.028);
      for (let i = 0; i < 3; i++)
        box(contents, '#efa84d', 0.064 + i * 0.034, -0.034, 0.087, 0.018, 0.021, 0.06);
    } else if (id === 'four') {
      // The physical tray and the inspection panel show the same eight units.
      for (const [index, type] of units.entries()) {
        const x = ((index % 4) - 1.5) * 0.181,
          z = Math.floor(index / 4) * 0.205 - 0.053;
        box(contents, '#d7e4dc', x, -0.022, z, 0.147, 0.044, 0.175, 0.017);
        box(contents, '#97192e', x, -0.005, z, 0.137, 0.037, 0.164, 0.015);
        label(contents, type, x, 0.015, z, 0.099, 0.071, '#fff6e6', '#171e28', true).rotation.x =
          -Math.PI / 2;
        for (const offset of [-0.03, 0.03])
          post(contents, ivory, x + offset, -0.009, z - 0.093, 0.012, 0.028).rotation.x =
            Math.PI / 2;
      }
      box(p, dark, 0.314, 0.005, 0.313, 0.112, 0.088, 0.014, 0.006);
      label(p, 'AB0', 0.314, 0.005, 0.322, 0.103, 0.069, '#0e242d', '#ffae96');
    } else if (id === 'sim') {
      post(contents, ivory, 0, -0.01, 0.094, 0.031, 0.236).rotation.z = Math.PI / 2;
      post(contents, '#f08c32', 0.108, -0.01, 0.094, 0.032, 0.025).rotation.z = Math.PI / 2;
    } else
      for (let i = 0; i < 5; i++)
        box(contents, ivory, -0.27 + i * 0.14, -0.024, 0.084, 0.126, 0.041, 0.217, 0.012);
    box(p, steel, 0, y + 0.016, 0.334, 0.488, 0.024, 0.053, 0.009);
    const tag = storage[id][0];
    if (id === 'sim') label(p, tag, 0, -0.034, 0.312, 0.62, 0.052, '#fff3da', '#762d35', true);
    else label(p, tag, -0.318, y, 0.312, 0.112, 0.053, '#fae8d4', '#762d35', true);
    batch(p);
    batch(contents);
    p.add(contents);
    if (item && id !== 'four') pickups[item] = contents;
    return p;
  });
  box(cart, ivory, 0, 1.021, 0, 0.991, 0.062, 0.68, 0.019);
  wire(
    cart,
    steel,
    0.017,
    [-0.464, 1, -0.21],
    [-0.565, 1.036, -0.23],
    [-0.585, 1.03, 0.22],
    [-0.46, 1, 0.22],
  );
  const pad = group(cart, 0, 1.181, 0.119);
  pad.rotation.x = -0.26;
  box(pad, dark, 0, 0, 0, 0.407, 0.286, 0.041, 0.016);
  label(pad, 'RX   •   ØVELSE', 0, 0.025, 0.023, 0.361, 0.129, '#16263a', '#ff947d');
  for (let j = 0; j < 3; j++)
    box(pad, '!#ff9b72', -0.085 + j * 0.085, -0.073, 0.022, 0.051, 0.009, 0.006);
  for (let i = 0; i < 4; i++) {
    post(cart, ivory, 0.322, 1.114, -0.212 + i * 0.091, 0.033, 0.125);
    post(cart, i % 2 ? blue : '#ee8836', 0.322, 1.18, -0.212 + i * 0.091, 0.03, 0.021);
  }
  // A simulated blood bank terminal with a pair of hinged doors.
  const lab = group(solid, -2.27, 0, -0.705);
  lab.rotation.y = 0.666;
  box(lab, '#315767', 0, 0.447, 0, 1.24, 0.878, 0.458, 0.024);
  glow(lab, 0, 0, 0.012, 0, 2.23, 1.58, 0.95, true);
  const doors = ['left', 'right'].map((id, i) => {
    const side = i ? 1 : -1;
    const g = group(root, -2.27, 0, -0.705);
    g.rotation.y = lab.rotation.y;
    const leaf = group(g, side * 0.602, 0.462, 0.331);
    box(leaf, blue, -side * 0.3, 0, 0, 0.592, 0.761, 0.041, 0.009);
    box(leaf, steel, -side * 0.492, 0.088, 0.059, 0.028, 0.272, 0.05, 0.01);
    if (!i) {
      const card = group(leaf, 0.33, 0.041, -0.027);
      card.rotation.y = Math.PI;
      pickups.match = card;
      label(card, 'AB0  /  RhD', 0, 0, 0, 0.31, 0.217, '#fdf1df', '#b83346');
    }
    const x = side * 0.302;
    box(lab, dark, x, 0.462, 0.232, 0.56, 0.736, 0.012);
    box(lab, ivory, x, 0.478, 0.251, 0.56, 0.024, 0.021);
    for (let n = 0; n < 3; n++)
      box(
        lab,
        i ? ivory : '#962c41',
        x - 0.15 + 0.15 * n,
        0.578,
        0.256,
        0.116,
        0.173,
        0.027,
        0.009,
      );
    return leaf;
  });
  box(lab, ivory, 0, 0.917, 0, 1.33, 0.074, 0.755, 0.021);
  const labScreen = group(lab, -0.163, 1.187, -0.104);
  labScreen.rotation.x = -0.143;
  box(labScreen, dark, 0, 0, 0, 0.613, 0.41, 0.045, 0.02);
  label(labScreen, 'BLODBANK', 0, 0.04, 0.023, 0.547, 0.138, '#091c29', '#ff7374');
  label(labScreen, 'A    B    0    /    RhD', 0, -0.074, 0.023, 0.514, 0.089, '#091c29', '#adddeb');
  box(lab, dark, -0.163, 0.976, 0.093, 0.613, 0.044, 0.4, 0.016);
  for (let i = 0; i < 6; i++) box(lab, steel, -0.163, 1, 0.004 + 0.028 * i, 0.554, 0.006, 0.014);
  box(lab, ivory, 0.388, 1.013, 0.16, 0.297, 0.107, 0.136, 0.013);
  for (let i = 0; i < 5; i++) {
    post(lab, '#7f1425', 0.28 + i * 0.053, 1.095, 0.15, 0.016, 0.096);
    post(lab, i < 3 ? '#ae55ac' : '#f39159', 0.28 + i * 0.053, 1.155, 0.15, 0.021, 0.03);
  }
  batch(solid);
  batch(shell);
  batch(door);
  let last = -1;
  return {
    shell,
    rear: bench.rear,
    rain,
    update(t, s, reduced, slot, lightning = 0, radio) {
      tune(radio);
      const has = (key) => s.done.includes(key),
        [hr, bp, sat, rf] = vitals(s);
      if (t - last > 0.075) {
        drawMonitor(screen.image.getContext('2d'), hr, bp, sat, rf, reduced ? 0 : t);
        screen.needsUpdate = true;
        last = t;
      }
      const wave = reduced ? 0 : Math.sin(t * 4);
      windowLight.intensity = (4 + 8 * lightning) * root.scale.x ** 2;
      halo.visible = !has('call');
      halo.material.opacity = 0.59 + 0.29 * wave;
      call.material.color.set(has('call') ? 0x42ebbf : 0xff362c);
      alarm.intensity = (has('win') ? 0.3 : 1.75 + 0.26 * wave) * root.scale.x ** 2;
      const speed = reduced ? 1 : 0.18;
      bench.update(s, slot, speed);
      for (const id in pickups) pickups[id].visible = !s.items.includes(id);
      trays.forEach(
        (g, i) =>
          (g.position.z +=
            ((drawers[i] === slot ? (slot === 'four' ? 0.47 : 0.33) : 0) - g.position.z) * speed),
      );
      doors.forEach(
        (g, i) =>
          (g.rotation.y +=
            ((['left', 'right'][i] === slot ? (i ? 1.57 : -1.57) : 0) - g.rotation.y) * speed),
      );
      hall.visible = has('win');
      door.position.x += ((has('win') ? 1.014 : 2.34) - door.position.x) * (reduced ? 1 : 0.067);
      bed(t, has, rf, reduced);
    },
  };
}
function drawMonitor(c, hr, bp, sat, rf, t) {
  c.fillStyle = '#020c16';
  c.fillRect(0, 0, 600, 360);
  c.font = 'bold 20px Arial';
  c.fillStyle = '#91b6be';
  c.fillText('13     /     OVERVÅGNING', 14, 26);
  const low = parseInt(bp, 10) < 100;
  c.fillStyle = low ? '#ff6366' : '#74f0de';
  c.fillText(low ? 'BT   LAVT' : 'BT   STIGER', 458, 26);
  for (let j = 0; j < 3; j++) {
    c.strokeStyle = c.fillStyle = ['#52ff99', '#62e1ff', '#ffcb59'][j];
    c.lineWidth = 3;
    c.beginPath();
    for (let i = 0; i < 435; i++) {
      const x = ((i / 433) * (j === 2 ? 1.55 : 4) + 1 - (((t * (j === 2 ? rf : hr)) / 60) % 1)) % 1;
      const peak = (p, w) => Math.exp(-(((x - p) / w) ** 2));
      const y =
        j === 0
          ? peak(0.2, 0.042) * 0.16 -
            peak(0.37, 0.017) * 0.22 +
            peak(0.41, 0.016) -
            peak(0.46, 0.018) * 0.35 +
            peak(0.69, 0.069) * 0.21
          : j === 1
            ? peak(0.29, 0.108) * 0.91 + peak(0.52, 0.177) * 0.43
            : Math.sin(x * 6.28) * 0.39;
      c.lineTo(i + 10, 99 + j * 87 - y * 51);
    }
    c.stroke();
    c.font = 'bold 61px Arial';
    c.fillText([hr, sat, rf][j], 477, 103 + j * 87);
    c.font = 'bold 18px Arial';
    c.fillText(['EKG', 'SpO₂', 'RF'][j], 13, 54 + j * 87);
  }
  c.fillStyle = '#ff7870';
  c.font = 'bold 36px Arial';
  c.fillText('NIBP   ' + bp + '  mmHg', 14, 341);
}
