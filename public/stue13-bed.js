import * as T from './three.module.min.js';
import { batch, paint } from './stue13-model.js';

export function bedside(k) {
  const {
    root,
    group,
    mesh,
    box,
    ball,
    wire,
    post,
    image,
    label,
    glow,
    wheels,
    steel,
    dark,
    blue,
    ivory,
  } = k;
  const bed = group(root, 0, 0, 0);
  wheels(bed, 0, -0.974, 1.02, 2.1);
  box(bed, steel, 0, 0.209, -0.962, 0.72, 0.125, 1.98, 0.039);
  for (let z of [-1.76, -0.246]) {
    box(bed, ivory, 0, 0.209, z, 0.983, 0.132, 0.231, 0.042);
    box(bed, steel, 0, 0.389, z, 0.48, 0.29, 0.145, 0.028);
  }
  box(bed, dark, 0, 0.54, -0.948, 1.031, 0.126, 2.236, 0.03);
  box(bed, ivory, 0, 0.612, -0.948, 1.043, 0.062, 2.204, 0.022);
  box(bed, '#bacaca', 0, 0.724, -0.948, 0.966, 0.164, 2.18, 0.07);
  box(bed, ivory, 0, 0.844, -2.066, 1.094, 0.559, 0.093, 0.044);
  box(bed, ivory, 0, 0.758, 0.194, 1.086, 0.364, 0.089, 0.04);
  box(bed, blue, 0, 0.775, 0.243, 0.932, 0.239, 0.04, 0.019);
  for (let side of [-1, 1]) {
    const x = side * 0.51;
    wire(
      bed,
      ivory,
      0.027,
      [side * 0.301, 0.89, 0.198],
      [side * 0.326, 1.01, 0.198],
      [x, 1.01, 0.198],
      [x, 0.79, 0.198],
    );
    for (let z of [-1.625, -0.564]) {
      box(bed, ivory, x, 0.79, z, 0.064, 0.233, 0.74, 0.03);
      box(bed, blue, x + side * 0.032, 0.78, z, 0.013, 0.126, 0.583, 0.006);
      wire(
        bed,
        ivory,
        0.027,
        [x, 0.869, z - 0.326],
        [x, 0.986, z - 0.291],
        [x, 1.015, z],
        [x, 0.986, z + 0.291],
        [x, 0.869, z + 0.326],
      );
      for (let a of [-1, 1]) box(bed, steel, x, 0.651, z + 0.225 * a, 0.031, 0.13, 0.06);
    }
  }
  const board = group(bed, -0.036, 0.842, 0.31);
  board.rotation.x = -0.19;
  box(board, '#283441', 0, 0, 0, 0.32, 0.428, 0.02, 0.009);
  const paper = paint(480, 640, (c) => {
    c.fillStyle = '#efe7d1';
    c.fillRect(0, 0, 480, 640);
    c.fillStyle = '#245364';
    c.font = 'bold 34px Arial';
    c.fillText('KIRURGI    /    13', 35, 89);
    c.fillRect(36, 112, 409, 4);
    for (let j = 0; j < 14; j++) {
      c.fillStyle = '#99a6a4';
      c.fillRect(36, 140 + 28 * j, 409, 2);
      c.fillStyle = '#425568';
      c.fillRect(36, 148 + 28 * j, 80 + Math.sin(j) * 34, 5);
    }
    c.lineWidth = 4;
    c.strokeStyle = '#b12826';
    c.beginPath();
    for (let i = 0; i < 17; i++) c.lineTo(160 + i * 16, 362 - i * 10 + Math.sin(i * 3) * 38);
    c.stroke();
    for (let i = 0; i < 40; i++) c.fillRect(40 + i * 5, 555, 1 + (i % 4), 40);
  });
  image(board, paper, 0, 0, 0.012, 0.293, 0.39, true);
  box(board, steel, 0, 0.188, 0.021, 0.15, 0.042, 0.024, 0.01);
  // Pillow and head. Local +Z is anterior, +Y cranial.
  const pillow = box(bed, ivory, 0, 0.922, -1.771, 0.73, 0.243, 0.479, 0.085);
  pillow.rotation.x = 0.106;
  ball(bed, '#c7c7bc', 0, 0.926, -1.699, 0.297, 0.051, 0.23);
  const skin = '#c8947c';
  const head = group(bed, -0.019, 1.11, -1.733);
  head.rotation.order = 'XYZ';
  head.rotation.x = -1.24;
  head.rotation.y = -0.23;
  ball(head, skin, 0, -0.134, -0.029, 0.064, 0.114, 0.066);
  ball(head, skin, 0, 0.011, -0.014, 0.089, 0.115, 0.098);
  ball(head, skin, 0, -0.034, 0.022, 0.079, 0.087, 0.069);
  ball(head, skin, 0, -0.081, 0.031, 0.056, 0.039, 0.048);
  ball(head, '#443933', 0, 0.049, -0.038, 0.094, 0.099, 0.098);
  for (let i = 0; i < 29; i++) {
    const a = (i / 28) * 3.14;
    ball(
      head,
      i % 3 ? '#443933' : '#615048',
      Math.cos(a) * 0.078,
      0.027 + 0.072 * Math.sin(a),
      -0.023 + 0.039 * Math.sin(a),
      0.018,
      0.034,
      0.049,
    );
  }
  for (let s of [-1, 1]) {
    ball(head, skin, s * 0.085, -0.021, -0.021, 0.014, 0.028, 0.019);
    ball(head, '#c38d77', s * 0.034, -0.009, 0.073, 0.023, 0.013, 0.011);
    wire(
      head,
      '#714936',
      0.0037,
      [s * 0.012, 0.008, 0.083],
      [s * 0.036, 0.013, 0.082],
      [s * 0.058, 0.004, 0.064],
    );
    wire(
      head,
      '#513830',
      0.0016,
      [s * 0.016, -0.009, 0.084],
      [s * 0.035, -0.013, 0.085],
      [s * 0.053, -0.01, 0.078],
    );
    wire(
      head,
      '#4ba695',
      0.003,
      [s * 0.041, -0.052, 0.083],
      [s * 0.079, -0.04, 0.034],
      [s * 0.092, -0.008, -0.022],
      [s * 0.081, -0.001, -0.07],
    );
  }
  ball(head, skin, 0, -0.024, 0.084, 0.013, 0.028, 0.019);
  const mask = new T.MeshStandardMaterial({
    color: '#86c8c0',
    transparent: true,
    opacity: 0.78,
    roughness: 0.18,
  });
  ball(head, mask, 0, -0.063, 0.089, 0.052, 0.059, 0.044);
  post(head, '#c0d7dc', 0, -0.064, 0.135, 0.021, 0.022).rotation.x = Math.PI / 2;
  post(head, blue, 0, -0.064, 0.15, 0.012, 0.012).rotation.x = Math.PI / 2;
  wire(
    bed,
    '#6eb6b7',
    0.005,
    [-0.052, 1.227, -1.619],
    [-0.15, 1.116, -1.562],
    [-0.359, 0.977, -1.603],
    [-0.52, 1.06, -1.71],
    [-0.676, 0.77, -2.08],
    [-0.834, 1.56, -2.21],
  );
  // Form folds along the outline of shoulders, knees and feet. Vertex
  // colours darken recessed fabric. Breathing displaces only the thorax.
  const geo = new T.PlaneGeometry(1, 1, 86, 138),
    pos = geo.attributes.position;
  const colors = [],
    rest = [],
    chest = [];
  const bell = (a, b) => Math.exp(-((a / b) ** 2));
  for (let i = 0; i < pos.count; i++) {
    const u = pos.getX(i) * 2,
      z = -0.749 - pos.getY(i) * 1.76,
      x = u * 0.478;
    const width = 0.313 - 0.067 * bell(z + 0.51, 0.48) + 0.09 * bell(z + 1.4, 0.24);
    const body =
      0.208 *
      bell(x, width) *
      (0.76 + 0.57 * bell(z + 1.35, 0.352) - 0.43 * bell(z + 1.632, 0.087));
    const legs = (bell(Math.abs(x) - 0.105, 0.091) * 0.059 + 0.075) * bell(z + 0.428, 0.34);
    const feet = 0.111 * bell(Math.abs(x) - 0.129, 0.087) * bell(z + 0.056, 0.139);
    const crease =
      0.53 * Math.sin(z * 45 + Math.sin(x * 11 + z) * 3) +
      0.29 * Math.sin(x * 36 - z * 17) +
      0.18 * Math.cos(108 * z + 26 * x + Math.sin(x * 25) * 2);
    const fold =
      0.021 * crease + 0.014 * Math.sin(29 * x + 6 * z) + 0.007 * Math.cos(z * 69 - x * 39);
    const y =
      0.854 + body + legs + feet + fold - 0.079 * Math.pow(u, 8) - 0.052 * bell(z - 0.13, 0.035);
    pos.setXYZ(i, x, y, z + 0.016 * Math.sin(u * 6));
    rest.push(y);
    chest.push(0.012 * bell(z + 1.35, 0.198) * bell(x, 0.226));
    const ao = 0.82 + 0.17 * crease - 0.24 * Math.pow(u, 6);
    colors.push(ao * 0.77, ao * 0.911, ao);
  }
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  mesh(
    root,
    geo,
    new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: 1 }),
    0,
    0,
    0,
  );
  for (let s of [-1, 1]) {
    const seam = [];
    for (let i = 0; i <= 30; i++)
      seam.push([
        s * ((i / 30) * 0.461),
        0.841 + 0.202 * bell(i / 30, 0.81) + 0.012 * Math.sin(i),
        -1.6 + i * 0.001,
      ]);
    wire(bed, '#b1ccd1', 0.018, ...seam);
  }
  // Forearm, palm, fingers, identification band.
  const arm = group(bed, -0.37, 0.975, -1.041);
  arm.rotation.y = 0.27;
  arm.rotation.x = -0.043;
  ball(bed, '#839fad', -0.399, 0.984, -1.286, 0.072, 0.076, 0.183).rotation.y = 0.104;
  ball(bed, skin, -0.407, 0.971, -1.161, 0.056, 0.055, 0.083);
  ball(arm, skin, 0, 0, 0, 0.052, 0.049, 0.204);
  ball(arm, skin, 0, -0.009, 0.192, 0.044, 0.026, 0.067);
  for (let j = 0; j < 4; j++)
    ball(arm, skin, -0.032 + 0.02 * j, -0.015, 0.247, 0.0098, 0.011, 0.036 + 0.012 * Math.sin(j));
  ball(arm, skin, 0.044, -0.016, 0.199, 0.014, 0.014, 0.039).rotation.y = 0.38;
  post(arm, ivory, 0, 0, 0.13, 0.045, 0.045).rotation.x = Math.PI / 2;
  box(arm, ivory, 0, 0.04, 0.127, 0.068, 0.011, 0.045, 0.005);
  for (let i = 0; i < 10; i++)
    box(arm, dark, -0.023 + 0.005 * i, 0.046, 0.127, 0.001 + (i % 3) * 0.001, 0.003, 0.022);
  // Drainage reservoir behind loose linen.
  wire(
    bed,
    '#923338',
    0.006,
    [-0.322, 0.949, -1.21],
    [-0.475, 0.883, -1.182],
    [-0.56, 0.95, -1.093],
    [-0.606, 0.767, -1.058],
    [-0.594, 0.662, -0.953],
  );
  box(bed, '#c3d4d7', -0.586, 0.522, -0.963, 0.067, 0.286, 0.217, 0.024);
  box(bed, '#8e1e2d', -0.607, 0.485, -0.963, 0.057, 0.188, 0.194, 0.019);
  for (let i = 0; i < 10; i++)
    box(bed, ivory, -0.637, 0.404 + i * 0.024, -0.9, 0.004, 0.003, i % 2 ? 0.028 : 0.051);
  const flap = group(root, -0.655, 0.903, -0.981);
  const sheet = new T.PlaneGeometry(0.421, 0.566, 25, 9),
    p = sheet.attributes.position;
  for (let i = 0; i < p.count; i++)
    p.setXYZ(i, p.getX(i), p.getY(i) - 0.283, 0.017 * Math.sin(p.getX(i) * 46 + p.getY(i) * 4));
  sheet.computeVertexNormals();
  mesh(
    flap,
    sheet,
    new T.MeshStandardMaterial({ color: ivory, side: T.DoubleSide }),
    0,
    0,
    0,
  ).rotation.y = -Math.PI / 2;
  glow(bed, 0, 0, 0.01, -0.932, 2.63, 3.98, 0.86, true);
  batch(bed);
  return (t, has, rf, reduced) => {
    flap.scale.y += ((has('find') ? 0.097 : 1) - flap.scale.y) * (reduced ? 1 : 0.14);
    if (!reduced) {
      const breath = Math.sin((t * rf * Math.PI) / 30);
      for (let i = 0; i < pos.count; i++) pos.setY(i, rest[i] + breath * chest[i]);
      pos.needsUpdate = true;
    }
  };
}
