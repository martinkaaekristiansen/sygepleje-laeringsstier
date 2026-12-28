import * as T from './three.module.min.js';

// The room is built in metres. Only rigid, opaque parts sharing a material
// are batched. Moving equipment, screens and pick targets stay independent.
export function kit(root) {
  const materials = new Map(),
    shapes = new Map();
  function material(key) {
    if (typeof key === 'object') return key;
    if (!materials.has(key))
      materials.set(
        key,
        key.startsWith('!')
          ? new T.MeshBasicMaterial({ color: key.slice(1) })
          : new T.MeshStandardMaterial({ color: key, roughness: 0.62 }),
      );
    return materials.get(key);
  }
  function put(parent, obj, x, y, z) {
    obj.position.set(x, y, z);
    parent.add(obj);
    return obj;
  }
  function group(parent, x, y, z) {
    return put(parent, new T.Group(), x, y, z);
  }
  function mesh(p, g, c, x, y, z) {
    return put(p, new T.Mesh(g, material(c)), x, y, z);
  }
  const unit = new T.BoxGeometry(),
    plane = new T.PlaneGeometry(),
    sphere = new T.SphereGeometry(1, 24, 16);
  function box(p, c, x, y, z, w, h, d, r = 0) {
    if (!r) {
      const b = mesh(p, unit, c, x, y, z);
      b.scale.set(w, h, d);
      return b;
    }
    const key = [w, h, d, r].join();
    if (!shapes.has(key)) {
      r = Math.min(w / 2, h / 2, d / 2, r);
      const geo = new T.BoxGeometry(w, h, d, 5, 5, 5),
        pos = geo.attributes.position,
        n = geo.attributes.normal;
      const v = new T.Vector3(),
        a = new T.Vector3(w / 2, h / 2, d / 2),
        b = a.clone().subScalar(r),
        dir = new T.Vector3();
      for (let i = 0; i < pos.count; i++) {
        v.fromBufferAttribute(pos, i).divide(a);
        for (const k of ['x', 'y', 'z'])
          v[k] = Math.sign(v[k]) * (b[k] + (r * (Math.abs(v[k]) - 0.2)) / 0.8);
        dir.copy(v);
        v.clamp(b.clone().negate(), b);
        dir.sub(v).normalize();
        v.addScaledVector(dir, r);
        pos.setXYZ(i, v.x, v.y, v.z);
        n.setXYZ(i, dir.x, dir.y, dir.z);
      }
      shapes.set(key, geo);
    }
    return mesh(p, shapes.get(key), c, x, y, z);
  }
  function ball(p, c, x, y, z, w, h, d) {
    const o = mesh(p, sphere, c, x, y, z);
    o.scale.set(w, h, d);
    return o;
  }
  function post(p, c, x, y, z, r, h, rt = r) {
    const key = 'c' + [r, h, rt].join();
    if (!shapes.has(key)) shapes.set(key, new T.CylinderGeometry(rt, r, h, 20));
    return mesh(p, shapes.get(key), c, x, y, z);
  }
  function wire(p, c, r, ...points) {
    const line = new T.CatmullRomCurve3(points.map((v) => new T.Vector3(...v)));
    return mesh(
      p,
      new T.TubeGeometry(line, Math.max(12, points.length * 5), r, 8, false),
      c,
      0,
      0,
      0,
    );
  }
  function image(p, map, x, y, z, w, h, lit = false) {
    const o = mesh(
      p,
      plane,
      lit ? new T.MeshStandardMaterial({ map }) : new T.MeshBasicMaterial({ map }),
      x,
      y,
      z,
    );
    o.scale.set(w, h, 1);
    return o;
  }
  function label(p, text, x, y, z, w, h, bg = '#113542', color = '#d9fffe', lit = false) {
    const map = paint(512, Math.max(32, Math.round((512 * h) / w)), (c, W, H) => {
      c.fillStyle = bg;
      c.fillRect(0, 0, W, H);
      c.font = 'bold ' + H * 0.67 + 'px Arial';
      c.fillStyle = color;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(text, W / 2, H * 0.54, W * 0.9);
    });
    return image(p, map, x, y, z, w, h, lit);
  }
  const shadeMap = paint(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, '#fff');
    g.addColorStop(0.35, '#ffffff90');
    g.addColorStop(1, '#ffffff00');
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  });
  function glow(p, c, x, y, z, w, h, opacity = 0.55, flat = false) {
    const o = mesh(
      p,
      plane,
      new T.MeshBasicMaterial({
        map: shadeMap,
        color: c,
        depthWrite: false,
        transparent: true,
        opacity,
        blending: c === 0 ? T.NormalBlending : T.AdditiveBlending,
      }),
      x,
      y,
      z,
    );
    if (flat) o.rotation.x = -Math.PI / 2;
    o.scale.set(w, h, 1);
    return o;
  }
  function wheels(p, x, z, w, d) {
    glow(p, 0, x, 0.006, z, w * 1.95, d * 2.15, 0.85, true);
    for (const a of [-1, 1])
      for (const b of [-1, 1]) {
        const g = group(p, x + a * w * 0.43, 0, z + b * d * 0.43);
        post(g, steel, 0, 0.136, 0, 0.024, 0.094);
        post(g, dark, 0, 0.063, 0, 0.062, 0.047).rotation.z = Math.PI / 2;
        post(g, steel, 0, 0.063, 0, 0.034, 0.052).rotation.z = Math.PI / 2;
        glow(g, 0, 0, 0.008, 0, 0.25, 0.25, 0.9, true);
      }
  }
  const steel = new T.MeshStandardMaterial({ color: 0xb1c8cc, roughness: 0.24, metalness: 0.38 });
  const dark = '#142631',
    ivory = '#d5e0dc',
    blue = '#16768b';
  return {
    root,
    put,
    group,
    mesh,
    box,
    ball,
    post,
    wire,
    image,
    label,
    glow,
    wheels,
    steel,
    dark,
    ivory,
    blue,
  };
}

export function paint(w, h, fn) {
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  fn(cv.getContext('2d'), w, h);
  const tex = new T.CanvasTexture(cv);
  tex.colorSpace = T.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function batch(group) {
  group.updateWorldMatrix(true, true);
  const inv = group.matrixWorld.clone().invert(),
    sets = new Map();
  group.traverse((o) => {
    if (!o.isMesh || o.material.transparent || o.material.map) return;
    if (!sets.has(o.material)) sets.set(o.material, []);
    sets.get(o.material).push(o);
  });
  for (const [mat, objects] of sets) {
    if (objects.length < 2) continue;
    const count = objects.reduce((n, o) => n + o.geometry.attributes.position.count, 0);
    const pos = new Float32Array(count * 3),
      norm = new Float32Array(count * 3),
      indices = [];
    let base = 0;
    for (const obj of objects) {
      const geo = obj.geometry
        .clone()
        .applyMatrix4(new T.Matrix4().multiplyMatrices(inv, obj.matrixWorld));
      pos.set(geo.attributes.position.array, base * 3);
      norm.set(geo.attributes.normal.array, base * 3);
      for (const i of geo.index.array) indices.push(i + base);
      base += geo.attributes.position.count;
      obj.removeFromParent();
      geo.dispose();
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.BufferAttribute(pos, 3));
    geo.setAttribute('normal', new T.BufferAttribute(norm, 3));
    geo.setIndex(indices);
    group.add(new T.Mesh(geo, mat));
  }
}
