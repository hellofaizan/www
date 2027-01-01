// @ts-nocheck
// Turns the packed map into a three.js scene, with the same wall, sign and tower code as the big project.
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.min.js';
import { mergeGeometries } from './merge.js';
import { groundMaterial, signMaterial, wallMaterial, waterMaterial } from './materials.js';
import { NIGHT, withNight } from './night.js';
import { makeStreet } from './street.js';
import { buildBridges } from './bridges.js';
import { buildClockTower } from './clocktower.js';
import { bytes } from './walker.js';

const HAZE = 0xcddbe4;

function partGeometry(p) {
  const q = new Uint16Array(bytes(p.pos).buffer), pos = new Float32Array(q.length);
  for (let i = 0; i < q.length; i++) pos[i] = q[i] * p.sc[i % 3] + p.lo[i % 3];
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(Float32Array.from(new Int8Array(bytes(p.nrm).buffer), (v) => v / 127), 3));
  g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(bytes(p.uv).buffer), 2));
  g.setAttribute('color', new THREE.BufferAttribute(Float32Array.from(bytes(p.col), (v) => v / 255), 3));
  g.setIndex(new THREE.BufferAttribute(new Uint32Array(bytes(p.idx).buffer), 1));
  g.computeBoundingSphere();
  return g;
}

// The bridges are hundreds of small pieces: join the ones that share a material, so phones draw them quickly.
function joined(root) {
  root.updateMatrixWorld(true);
  const byMat = new Map(), out = new THREE.Group();
  root.traverse((o) => {
    if (o.isLineSegments) { out.add(o.clone()); return; }
    if (!o.isMesh) return;
    const g = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()).applyMatrix4(o.matrixWorld);
    for (const k of Object.keys(g.attributes)) if (!/^(position|normal|uv)$/.test(k)) g.deleteAttribute(k);
    if (!byMat.has(o.material)) byMat.set(o.material, []);
    byMat.get(o.material).push(g);
  });
  for (const [mat, list] of byMat) {
    const m = new THREE.Mesh(mergeGeometries(list), mat);
    m.castShadow = m.receiveShadow = true;
    out.add(m);
  }
  return out;
}

function skyDome() {
  const g = new THREE.SphereGeometry(900, 24, 16), p = g.attributes.position, col = [];
  const low = new THREE.Color(HAZE), high = new THREE.Color(0x4f8fd0), c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    c.copy(low).lerp(high, Math.pow(Math.max(0, p.getY(i) / 900), 0.6));
    col.push(c.r, c.g, c.b);
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, toneMapped: false, depthWrite: false }));
  m.renderOrder = -1;
  return m;
}

export async function buildScene(map, groundUrl, canvas, small) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !small, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.72;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(HAZE, 50, 330);
  const camera = new THREE.PerspectiveCamera(70, 1, 0.1, 1000);
  camera.rotation.order = 'YXZ';
  const sky = skyDome();
  scene.add(sky);

  scene.add(new THREE.HemisphereLight(0xcfe3ff, 0x6b5f4a, 1.1));
  const sun = new THREE.DirectionalLight(0xfff1dc, 3.2), SH = small ? 55 : 80, SM = small ? 1024 : 2048;
  const sunDir = new THREE.Vector3().setFromSphericalCoords(1, THREE.MathUtils.degToRad(48), THREE.MathUtils.degToRad(215));
  sun.castShadow = true;
  sun.shadow.mapSize.set(SM, SM);
  Object.assign(sun.shadow.camera, { left: -SH, right: SH, top: SH, bottom: -SH, near: 1, far: 400 });
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.6;
  scene.add(sun, sun.target);

  // the night shader code expects a light map even by day
  const dark = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1);
  dark.needsUpdate = true;
  NIGHT.glowMap.value = dark;

  const coloured = (o) => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, ...o });
  const mats = {
    walls: withNight(wallMaterial(), { kind: 'walls', pool: 1.5, wallFall: true }),
    signs: withNight(signMaterial(), { kind: 'signs' }),
    tin: coloured({ roughness: 0.45, metalness: 0.35, side: THREE.DoubleSide }),
    plain: coloured({}),
    roof: map.photo ? new THREE.MeshStandardMaterial({ roughness: 0.85 }) : coloured({}),
    water: waterMaterial(),
    zebra: new THREE.MeshStandardMaterial({ color: 0xe8e6de, roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }),
  };
  const pick = (n) => n.startsWith('walls') ? mats.walls : n.startsWith('signs') ? mats.signs
    : n.startsWith('rooftin') || n.startsWith('awnings') ? mats.tin : n.startsWith('water') ? mats.water
      : n.startsWith('zebra') ? mats.zebra : n.startsWith('roofflat') ? mats.roof : mats.plain;
  for (const p of map.parts) {
    const geo = partGeometry(p), mesh = new THREE.Mesh(geo, pick(p.name));
    if (map.photo && p.name.startsWith('roofflat')) {
      const { position: a, uv } = geo.attributes;
      for (let i = 0; i < uv.count; i++) uv.setXY(i, a.getX(i) / (2 * map.half) + 0.5, 0.5 - a.getZ(i) / (2 * map.half));
    }
    mesh.castShadow = !/^(water|zebra)/.test(p.name);
    mesh.receiveShadow = true;
    scene.add(mesh);
  }
  scene.add(makeStreet(map.street));

  // ground: the map's own height grid, plus a wide border that carries its edge out into the haze
  const n = map.n, terrain = new Uint16Array(bytes(map.terrain).buffer), at = (r, c) => terrain[r * n + c] / 50 - 100;
  const grid = (m, rings) => {
    const g = new THREE.PlaneGeometry(1, 1, m - 1, m - 1), p = g.attributes.position;
    for (let r = 0, k = 0; r < m; r++) for (let c = 0; c < m; c++, k++) p.setXYZ(k, ...rings(r, c));
    g.computeVertexNormals();
    return g;
  };
  const step = (2 * map.half) / (n - 1), lastRow = n - 1;
  const inner = grid(n, (r, c) => [c * step - map.half, at(r, c), r * step - map.half]);
  const photo = await new THREE.TextureLoader().loadAsync(groundUrl);
  photo.colorSpace = THREE.SRGBColorSpace;
  photo.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const ground = new THREE.Mesh(inner, groundMaterial(photo, (2 * map.half) / 4.2));
  ground.receiveShadow = true;
  const K = 42, cell = (n - 1) / 40, clamp = (v) => Math.min(lastRow, Math.max(0, Math.round((v - 1) * cell)));
  const along = (v) => v === 0 ? -map.half - 900 : v === K ? map.half + 900 : (clamp(v) * step) - map.half;
  const outer = grid(K + 1, (r, c) => {
    const rim = r <= 1 || c <= 1 || r >= K - 1 || c >= K - 1;
    return [along(c), rim ? Math.max(-2.9, at(clamp(r), clamp(c)) - 0.05) : -30, along(r)];
  });
  scene.add(ground, new THREE.Mesh(outer, new THREE.MeshStandardMaterial({ color: 0x5f6350, roughness: 1 })));
  if (map.photo) {                                          // flat roofs wear the same picture, seen from above
    mats.roof.map = photo;
    mats.roof.needsUpdate = true;
  }

  // each bridge on its own, so the ones behind you are skipped
  for (const r of map.bridges || []) scene.add(joined(buildBridges([r])));

  const tower = map.tower ? buildClockTower(map.tower) : null;
  if (tower) scene.add(tower);

  let ratio = Math.min(devicePixelRatio || 1, small ? 1.25 : 1.5), most = ratio, t = 0, frames = 0;
  renderer.setPixelRatio(ratio);

  return {
    renderer,
    resize(w, h) { renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = w < h ? 80 : 68; camera.updateProjectionMatrix(); },
    draw(walker, dt) {
      t += dt; frames++;                                  // slow phone: draw fewer pixels
      if (t > 2) {
        const fps = frames / t, next = fps < 34 ? Math.max(0.6, ratio - 0.2) : fps > 57 ? Math.min(most, ratio + 0.1) : ratio;
        if (next !== ratio) { ratio = next; renderer.setPixelRatio(ratio); }
        t = 0; frames = 0;
      }
      camera.position.set(walker.x, walker.eye, walker.z);
      camera.rotation.set(walker.pitch, walker.yaw, 0);
      sky.position.copy(camera.position);
      const texel = (2 * SH) / SM, tx = Math.round(walker.x / texel) * texel, tz = Math.round(walker.z / texel) * texel;
      sun.target.position.set(tx, 0, tz);
      sun.position.set(tx, 0, tz).addScaledVector(sunDir, 200);
      tower?.userData.update();
      mats.water.userData.uniforms.time.value += dt;
      renderer.render(scene, camera);
    },
  };
}
