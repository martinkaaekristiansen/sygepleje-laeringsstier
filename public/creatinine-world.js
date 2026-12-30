import * as T from './three.module.min.js';
import {
  creatinineMolecule,
  renalLumen,
  renalPath,
  routePoint,
  toilet,
} from './creatinine-anatomy.js';
const V = (...xyz) => new T.Vector3(...xyz);
function glow() {
  const tile = document.createElement('canvas');
  tile.width = tile.height = 128;
  const g = tile.getContext('2d'),
    gradient = g.createRadialGradient(64, 64, 1, 64, 64, 64);
  for (const [u, color] of [
    [0, '#ffec7fff'],
    [0.27, '#ffd85de5'],
    [0.43, '#ffcc5380'],
    [0.64, '#ffcb4329'],
    [1, '#ffae2900'],
  ])
    gradient.addColorStop(u, color);
  g.fillStyle = gradient;
  g.fillRect(0, 0, 128, 128);
  return new T.Sprite(
    new T.SpriteMaterial({ map: new T.CanvasTexture(tile), depthWrite: false, transparent: true }),
  );
}
function lights(scene) {
  scene.add(new T.HemisphereLight(0xfff2ec, 0x6790a7, 1.45));
  for (const [x, y, z, c, strength] of [
    [-5, 6, 6, 0xffe6cc, 2.2],
    [3, 3, -4, 0xa7fbff, 3.5],
    [1, -3, 3, 0xffc7ba, 0.44],
  ]) {
    const light = new T.DirectionalLight(c, strength);
    light.position.set(x, y, z);
    scene.add(light);
  }
}

export function shotSequence(from, to) {
  const ids = Object.keys(renalPath),
    first = ids.indexOf(from),
    last = ids.indexOf(to);
  const parts = [];
  let duration = 0;
  for (let i = Math.max(first, 0); i <= last; i++) {
    const id = ids[i],
      s = renalPath[id],
      start = i === first ? s.stop : 0,
      end = i === last ? s.stop : 1;
    if (end <= start) continue;
    const length = s.seconds * (end - start);
    parts.push({ id, start, end, at: duration, length });
    duration += length;
  }
  return { parts, duration };
}

// Blood and renal anatomy share one WebGL context, XR session and observer.
// The molecule is a world-space object ahead of the eye, never a screen overlay.
export function createCreatinineWorld(canvas, blood, { motion, onLocation, onProgress }) {
  const { display } = blood,
    scene = new T.Scene(),
    camera = new T.PerspectiveCamera(76, 1, 0.012, 110);
  const lumen = renalLumen(),
    bathroom = toilet(),
    actor = creatinineMolecule(),
    halo = glow(),
    guide = new T.Group();
  scene.add(lumen.root, bathroom.root);
  guide.add(actor, halo);
  const key = new T.PointLight(0xffe6d3, 1.93, 19, 0),
    fill = new T.PointLight(0xfde5c8, 1.2, 12, 0);
  const nextLight = new T.PointLight(0xffac79, 1.84, 16, 0);
  scene.add(new T.HemisphereLight(0xffefd6, 0x732f50, 0.86), key, fill, nextLight);
  const outside = new T.Group();
  lights(outside);
  scene.add(outside);
  scene.background = new T.Color(0x401525);
  scene.fog = new T.FogExp2(0x592333, 0.108);
  const savedFog = scene.fog;
  let active,
    flight,
    last = null,
    paused = true,
    raf = 0,
    disposed = false,
    age = 0,
    impact = 0;
  const observer = new ResizeObserver(wake);
  observer.observe(canvas);
  function molecule(parent, point, time, scale) {
    if (guide.parent !== parent) parent.add(guide);
    guide.position.copy(point);
    actor.rotation.set(
      0.16 * Math.sin(0.85 * time),
      Math.sin(0.76 * time) * 0.68,
      0.22 * Math.sin(time * 0.61) - 0.48,
    );
    actor.scale.setScalar(scale);
    halo.position
      .copy(point)
      .sub(parent === scene ? camera.position : eye)
      .normalize()
      .multiplyScalar(scale * 2.7);
    halo.scale.setScalar(scale * (8 + 0.45 * Math.sin(time * 3)));
    halo.material.opacity = 0.72;
  }
  const eye = V();
  function inBlood(parent, cam, heading, time) {
    if (active !== 'plasma' || disposed) return false;
    eye.copy(cam.position);
    const reach = cam.userData.valveView ? 0.67 : 0.58;
    const at = V(0, 0, -reach).applyQuaternion(heading).add(eye);
    const size = Math.tan(T.MathUtils.degToRad(cam.fov * 0.5)) * Math.min(1, cam.aspect);
    molecule(parent, at, motion.matches ? 0 : time, reach * 0.103 * size);
    return true;
  }
  function enter(id) {
    if (id === active) return;
    active = id;
    canvas.dataset.scene = id;
    canvas.dataset.perspective = id === 'toilet' ? 'outside' : 'inside';
    if (flight) onLocation(id);
  }
  function draw(dt) {
    if (active === 'plasma' || !active) return;
    const time = motion.matches ? 0 : age,
      part = renalPath[active],
      u = flight ? flight.u : part.stop;
    const outsideBody = active === 'toilet';
    const { yaw, pitch } = blood.look();
    camera.aspect = canvas.clientWidth / Math.max(1, canvas.clientHeight);
    outside.visible = bathroom.root.visible = outsideBody;
    lumen.root.visible = !outsideBody;
    scene.fog = outsideBody ? null : savedFog;
    const point = V();
    if (outsideBody) {
      scene.background.setHex(0x063144);
      if (u === 1) impact += dt;
      bathroom.update(time, 0, impact, u);
      camera.fov = 52;
      const d = Math.max(6.7, 4.55 / camera.aspect);
      camera.position.set(0.27 * d, 0.59 * d, 0.81 * d);
      camera.lookAt(0, 0.29, 0);
      bathroom.paths.toilet.getPointAt(u, point);
      key.position.set(1, 3, 2);
      fill.position.set(-2, 1, 1);
      nextLight.intensity = 0;
      molecule(scene, point, time, 0.074);
    } else {
      const s = part.start + u * part.size;
      const filter = renalPath.filter;
      const bloodSide = s < filter.start,
        wide = active === 'bladder';
      const aperture =
        T.MathUtils.smoothstep(s, filter.start - 3, filter.start + 1) *
        (1 - T.MathUtils.smoothstep(s, filter.end - 1, filter.end + 2));
      scene.background.setHex(bloodSide ? 0x430b18 : 0x431b2a);
      savedFog.color.setHex(bloodSide ? 0x661425 : 0x683041);
      savedFog.density = wide ? 0.075 : 0.097;
      camera.fov = camera.aspect < 0.78 ? 98 : 76;
      routePoint(s, camera.position);
      camera.lookAt(routePoint(s + 2.25));
      const reach = 1.44 - 0.65 * aperture;
      routePoint(s + reach, point);
      const size = Math.tan(T.MathUtils.degToRad(camera.fov * 0.5)) * Math.min(1, camera.aspect);
      molecule(scene, point, time, reach * 0.105 * size);
      key.position.copy(camera.position).add(V(0.13, 0.25, 0.07));
      fill.position.copy(routePoint(s + 3.1)).add(V(-0.2, 0.3, 0));
      fill.color.setHex(bloodSide ? 0xff947f : 0x9fe5f7);
      nextLight.position.copy(routePoint(s + 8.8));
      nextLight.intensity = wide ? 2.45 : 1.75;
      lumen.update(s, time);
      canvas.dataset.lumenDistance = s.toFixed(3);
      onProgress(active, u);
    }
    camera.rotateY(yaw);
    camera.rotateX(pitch);
    camera.updateProjectionMatrix();
    canvas.dataset.cameraPosition = JSON.stringify(camera.position.toArray());
    display.render(scene, camera);
  }
  function tick(now) {
    raf = 0;
    if (disposed || (document.hidden && !display.active) || paused || active === 'plasma') return;
    const dt = last === null ? 0 : Math.min(0.3, Math.max(0, (now - last) / 1000));
    last = now;
    age += dt;
    let done;
    if (flight) {
      flight.age = motion.matches ? flight.duration : Math.min(flight.duration, flight.age + dt);
      const part = flight.parts.find((p) => p.at + p.length > flight.age) || flight.parts.at(-1);
      const f = T.MathUtils.clamp((flight.age - part.at) / part.length, 0, 1);
      flight.u = T.MathUtils.lerp(part.start, part.end, f);
      enter(part.id);
      if (flight.age >= flight.duration) {
        done = flight.done;
        flight = null;
      }
    }
    draw(dt);
    done?.();
    if (!motion.matches && !paused && !disposed && !raf) raf = display.request(tick);
  }
  function wake() {
    if (
      !disposed &&
      !paused &&
      !raf &&
      active !== 'plasma' &&
      (!document.hidden || display.active)
    ) {
      last = null;
      raf = display.request(tick);
    }
  }
  document.addEventListener('visibilitychange', wake);
  motion.addEventListener('change', wake);
  return {
    wake,
    inBlood,
    show(id) {
      flight = null;
      if (id !== 'toilet') impact = 0;
      if (renalPath[id] && active !== id) blood.center();
      enter(renalPath[id] ? id : 'plasma');
      paused = false;
      wake();
    },
    travel(from, to, done) {
      blood.center();
      flight = { ...shotSequence(from, to), age: 0, done, u: 0 };
      enter(flight.parts[0].id);
      paused = false;
      wake();
    },
    pause(value) {
      paused = value;
      if (!paused) wake();
    },
    dispose() {
      disposed = true;
      display.cancel(raf);
      observer.disconnect();
      document.removeEventListener('visibilitychange', wake);
      motion.removeEventListener('change', wake);
      guide.removeFromParent();
      const items = new Set();
      for (const tree of [scene, guide])
        tree.traverse((o) => {
          if (o.isInstancedMesh) items.add(o);
          if (o.geometry) items.add(o.geometry);
          if (o.material) items.add(o.material);
          if (o.material?.map) items.add(o.material.map);
        });
      items.forEach((item) => item.dispose());
    },
  };
}
