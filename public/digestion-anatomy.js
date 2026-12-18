import { MUCOSA_REGIONS, mucosaRadius } from './digestion-mucosa.js';
import * as T from './three.module.min.js';
// Mouth, tongue base and larynx share the anatomical midsagittal plane.
export const ORAL_CENTER = Object.freeze([0, 2.1, 0]);
export const ORGAN_LABELS = {
  mouth: ['Tandbuer', 'Hård og blød gane', 'Tunge'],
  pharynx: ['Svælg', 'Larynxindgang', 'Epiglottis'],
  epiglottis: [
    'Strubelåg · observationspunkt',
    'Beskyttet larynxindgang',
    'Oesophagus bag luftvejen',
  ],
  oesophagus: ['Længdefolder', 'Peristaltisk bølge'],
  stomach: [
    'Fundus',
    'Corpus',
    'Antrum pyloricum',
    'Curvatura major',
    'Curvatura minor',
    'Pylorus',
  ],
  duodenum: ['C-formet duodenum', 'Papilla duodeni major', 'Galde + pankreassekret', 'Bikarbonat'],
  jejunum: ['Tætte plicae circulares', 'Lange villi'],
  ileum: ['Lavere folder', 'Færre villi', 'Lymfoidt væv'],
  caecum: ['Caecum', 'Appendix · blind sidegren'],
  ascending: ['Haustra', 'Semilunære folder'],
  transverse: ['Haustra', 'Vandoptagelse'],
  descending: ['Haustra', 'Fastere tarmindhold'],
  sigmoid: ['S-formet forløb'],
  rectum: ['Rectum · reservoir'],
  anal: ['Indre og ydre sfinkter'],
};
export function organCurve(id) {
  const points =
    id === 'ascending'
      ? [
          [0, 0, 3],
          [0, 2, 1],
          [0, 6, 0],
          [0, 11, 0],
        ]
      : id === 'transverse'
        ? [
            [0, 0, 3],
            [3, 0, 1],
            [7, 0, 0],
            [11, 0, 0],
          ]
        : id === 'descending'
          ? [
              [0, 0, 3],
              [0, -3, 1],
              [0, -7, 0],
              [0, -11, 0],
            ]
          : id === 'duodenum'
            ? [
                [0, 0, 3],
                [0, 0, -1],
                [0.6, -1.7, -5],
                [4, -3, -7],
                [7, -1.5, -6],
                [8, 1, -5],
              ]
            : id === 'jejunum'
              ? [
                  [0, 0, 3],
                  [-0.7, 0.2, -2],
                  [-1.4, 1, -7],
                  [1, 0.5, -12],
                  [1.6, -1, -18],
                  [0, 0, -24],
                ]
              : id === 'ileum'
                ? [
                    [0, 0, 3],
                    [0.8, -0.5, -3],
                    [1.5, -1, -9],
                    [-0.5, -0.8, -16],
                    [0, -1, -24],
                  ]
                : id === 'sigmoid'
                  ? [
                      [0, 0, 3],
                      [-1, 0, -3],
                      [1.4, -0.8, -9],
                      [-1.5, -1.6, -15],
                      [0, -2, -23],
                    ]
                  : [
                      [0, 0, 5],
                      [0, 0, -3],
                      [0.25, 0, -12],
                      [0, 0, -24],
                    ];
  return new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p)));
}
export function stomachPoint(u, v) {
  const t = u * Math.PI,
    a = v * Math.PI * 2,
    s = Math.sin(t),
    c = Math.cos(t);
  return new T.Vector3(
    (4.5 + (Math.cos(a) < 0 ? 1 : 0)) * s * Math.cos(a) + (1.9 * (1 - c)) / 2,
    4.6 * c - 1,
    4.1 * s * Math.sin(a) - 6.8,
  );
}
export function lumenRadius(id, u, a = 0) {
  if (id === 'mouth') return 3.5 * (1 + 0.05 * Math.cos(a * 2));
  if (id === 'oesophagus') return 2.35 + 0.12 * Math.cos(a * 10);
  if (id === 'duodenum') return mucosaRadius(id, u, a);
  if (id === 'jejunum') return mucosaRadius(id, u, a);
  if (id === 'ileum') return mucosaRadius(id, u, a);
  if (['caecum', 'ascending', 'transverse', 'descending', 'sigmoid'].includes(id))
    return (
      3.8 +
      0.52 * Math.cos(u * 46 + 0.48 * Math.sin(a * 3 + u * 5)) * (0.68 + 0.32 * Math.cos(a * 3))
    );
  return 2.7 + 0.06 * Math.cos(a * 8);
}
export function peristalsis(u, t) {
  const center = (t * 0.14) % 1;
  const d = Math.min(Math.abs(u - center), 1 - Math.abs(u - center));
  return 1 - 0.38 * Math.exp((-d * d) / 0.002);
}
export function buildOrganSurface(stage, low = false, options = {}) {
  const sack = stage.id === 'stomach',
    along = MUCOSA_REGIONS[stage.id] ? 224 : low ? 64 : 112,
    around = MUCOSA_REGIONS[stage.id] ? 64 : low ? 32 : 56;
  const path = options.path || organCurve(stage.id),
    frames = path.computeFrenetFrames(along, false),
    positions = [],
    uvs = [],
    indices = [];
  for (let j = 0; j <= along; j++)
    for (let i = 0; i <= around; i++) {
      const u = j / along,
        a = (i / around) * Math.PI * 2;
      let p;
      if (sack) p = stomachPoint(u, i / around);
      else {
        const c = path.getPointAt(u),
          r = options.radius ? options.radius(u, a) : lumenRadius(stage.id, u, a);
        p = c
          .clone()
          .addScaledVector(frames.normals[j], Math.cos(a) * r)
          .addScaledVector(frames.binormals[j], Math.sin(a) * r);
        // Vertical is anatomical Y. A straight oral path can have a
        // horizontal binormal, so scaling that vector narrows the cheeks.
        if (options.verticalScale || stage.id === 'mouth')
          p.y = c.y + (p.y - c.y) * (options.verticalScale?.(u) ?? 0.8);
      }
      positions.push(p.x, p.y, p.z);
      uvs.push(i / around, j / along);
      if (j < along && i < around) {
        const k = j * (around + 1) + i;
        // Distinct cardia and pyloric openings, rather than an open tube through the stomach.
        const openings = options.stomachPorts;
        const cardia = sack && !openings && p.distanceTo(new T.Vector3(-1.6, 2.5, -3.8)) < 1;
        const pylorus = sack && !openings && p.distanceTo(new T.Vector3(4.7, -2, -6.8)) < 0.85;
        const opening =
          sack && openings && openings.some((port) => p.distanceTo(port.center) < port.radius);
        if (!cardia && !pylorus && !opening)
          indices.push(k, k + around + 1, k + 1, k + 1, k + around + 1, k + around + 2);
      }
    }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uvs, 2));
  g.setIndex(indices);
  g.computeVertexNormals();
  g.userData = {
    kind: sack
      ? 'asymmetric-sac'
      : stage.id === 'duodenum'
        ? 'c-shaped'
        : ['caecum', 'ascending', 'transverse', 'descending', 'sigmoid', 'rectum'].includes(
              stage.id,
            )
          ? 'haustra'
          : 'folded',
    along,
    around,
  };
  return { geometry: g, path, frames };
}

export function toothPose(i) {
  const j = i % 16,
    a = (j / 15) * Math.PI,
    type = j < 4 || j > 11 ? 'molar' : j === 4 || j === 11 ? 'canine' : 'incisor',
    extent = type === 'molar' ? 0.416 : type === 'canine' ? 0.5 : 0.37;
  return {
    position: [
      Math.cos(a) * 2.35,
      i < 16 ? 0.55 + extent : 0.55 - 1.2 - extent,
      -2.8 + Math.sin(a) * 3.3,
    ],
    rotation: i < 16 ? Math.PI : 0,
    crownDirection: i < 16 ? -1 : 1,
    type,
    crownExtent: extent,
  };
}
