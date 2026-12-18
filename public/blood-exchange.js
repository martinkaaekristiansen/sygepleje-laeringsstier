import * as T from './three.module.min.js';
import { respiratoryCycle } from './journey-physiology.js';
import { gasRadius } from './journey-3d-anatomy.js';

// A repeating capillary mesh on the alveolar surface, or the narrow
// transverse striations of skeletal muscle outside a systemic capillary.
function tissueMap(pulmonary) {
  const tile = document.createElement('canvas');
  tile.width = 512;
  tile.height = 256;
  const g = tile.getContext('2d');
  g.fillStyle = '#ffefec';
  g.fillRect(0, 0, 512, 256);
  if (pulmonary) {
    g.beginPath();
    for (let i = -1; i < 13; i++) {
      if (i % 3 === 0) continue;
      for (let j = 0; j <= 512; j += 4) {
        const x = i * 48 + 9 * Math.sin((j * Math.PI) / 64 + i) + 3 * Math.sin((j * Math.PI) / 16);
        g[j ? 'lineTo' : 'moveTo'](x, j);
      }
    }
    for (let i = -1; i <= 6; i++) {
      for (let j = 0; j <= 512; j += 4) {
        const y = i * 48 + 9 * Math.sin((j * Math.PI) / 64 + i) + 3 * Math.sin((j * Math.PI) / 16);
        g[j ? 'lineTo' : 'moveTo'](j, y);
      }
    }
    for (const [color, width] of [
      ['#8a29343a', 13],
      ['#a5425bae', 6],
      ['#cf5c69', 3],
    ]) {
      g.strokeStyle = color;
      g.lineWidth = width;
      g.stroke();
    }
  } else {
    for (let i = 0; i < 256; i += 8) {
      g.fillStyle = '#9c44584f';
      g.fillRect(0, i, 512, 2);
    }
    for (let i = 0; i < 512; i += 12) {
      g.fillStyle = '#9c445858';
      g.fillRect(i, 0, 3, 256);
    }
  }
  const texture = new T.CanvasTexture(tile);
  texture.wrapT = texture.wrapS = T.RepeatWrapping;
  texture.repeat.y = pulmonary ? 1 : 3;
  texture.colorSpace = T.SRGBColorSpace;
  return texture;
}

// Surround the transparent capillary with muscle fibres or air spaces.
// Each gas dot follows a different crossing in the local cross-section.
export function exchangeBed(core, pulmonary) {
  const { path, radius } = core.part;
  const wall = core.wall.material;
  wall.opacity = 0.33;
  const stage = { radius, oxygen: pulmonary ? 'exchange-in' : 'exchange-out' };
  const frames = path.computeFrenetFrames(60, false);
  const object = new T.Object3D();
  const gas = new T.InstancedMesh(new T.SphereGeometry(1, 8, 6), new T.MeshBasicMaterial(), 40);
  gas.frustumCulled = false;
  const gasPaths = Array.from({ length: gas.count }, (_, i) => {
    const u = 0.15 + 0.74 * ((i * 0.61803) % 1),
      j = Math.round(u * 60),
      angle = i * 2.3999;
    gas.setColorAt(i, new T.Color(i % 2 ? 0x8be4ff : 0xffdc77));
    return {
      start: path.getPointAt(u),
      axis: frames.normals[j]
        .clone()
        .multiplyScalar(Math.cos(angle))
        .addScaledVector(frames.binormals[j], Math.sin(angle)),
    };
  });
  const units = new T.InstancedMesh(
    pulmonary ? new T.SphereGeometry(1, 16, 10) : new T.CylinderGeometry(1, 1, 1, 10, 64, true),
    new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.66, side: T.DoubleSide }),
    pulmonary ? 36 : 20,
  );
  units.material.map = tissueMap(pulmonary);
  units.material.userData.ownedTextures = [units.material.map];
  const p = units.geometry.attributes.position,
    colors = [];
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i);
    const shade = pulmonary
      ? 0.61 + 0.26 * y + 0.07 * Math.sin(p.getX(i) * 12 + y * 9)
      : 0.52 + 0.22 * Math.cos(y * 100);
    colors.push(shade, shade * (pulmonary ? 0.48 : 0.23), shade * (pulmonary ? 0.42 : 0.29));
  }
  units.geometry.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  const axis = new T.Vector3(0, 1, 0);
  function shape(scale) {
    for (let i = 0; i < units.count; i++) {
      const u = pulmonary ? 0.06 + (0.89 * (i % 6)) / 5 : 0.5,
        j = Math.round(u * 60);
      const angle = pulmonary
        ? (i % 6) * 0.31 + (Math.floor(i / 6) * Math.PI) / 3
        : (i * Math.PI) / 10;
      object.position
        .copy(path.getPointAt(u))
        .addScaledVector(frames.normals[j], Math.cos(angle) * 1.25)
        .addScaledVector(frames.binormals[j], Math.sin(angle) * 1.25);
      object.quaternion.setFromUnitVectors(axis, path.getTangentAt(u));
      object.rotateY(i * 2.39);
      if (pulmonary) object.scale.set(0.62 * scale, 0.55 * scale, 0.62 * scale);
      else {
        object.position.addScaledVector(path.getTangentAt(u), 0.09 * Math.sin(i * 53));
        object.scale.set(0.225, path.getLength() * 1.13, 0.225);
      }
      object.updateMatrix();
      units.setMatrixAt(i, object.matrix);
    }
    units.instanceMatrix.needsUpdate = true;
  }
  shape(1);
  core.group.add(gas, units);
  return (time) => {
    if (pulmonary) shape(1 + 0.058 * respiratoryCycle(time).volume);
    gasPaths.forEach(({ start, axis }, i) => {
      const progress = (time * 0.25 + i * 0.38196) % 1;
      object.position.copy(start).addScaledVector(axis, gasRadius(stage, i % 2 === 0, progress));
      object.scale.setScalar(0.03 * Math.sin(Math.PI * progress));
      object.updateMatrix();
      gas.setMatrixAt(i, object.matrix);
    });
    gas.instanceMatrix.needsUpdate = true;
  };
}
