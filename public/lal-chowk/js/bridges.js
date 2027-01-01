// @ts-nocheck
// The Jhelum bridges, each modelled after reference photos. Placement comes from meta.bridges
// (pipeline/build.py): centre line, deck-height profile, water level, river bed, and the part over water.
//   zero      Zero Bridge (Rajbagh): low rust-red wooden trestle bridge — paired posts with fanned knee
//             braces, lattice railing, little hip-roofed kiosks, warm string lights at night
//   amira     Amira Kadal (Lal Chowk): heavy piers with cutwaters, red steel lattice railing and a long
//             timber pavilion with a row of gabled dormers, outlined in lights at night
//   abdullah  Abdullah Bridge: long humpback cream concrete girder with recessed panels, rounded wall
//             piers, metal railing and lamp posts
//   budshah   Budshah Bridge: modern grey girder, twin-column piers, green railings
//   cable     Lal Mandi Footbridge: cable-stayed — tall white mast, fan of stays, yellow railings
//   truss     steel Warren-truss footbridges (New Amira Kadal footbridge, Skewed Bridge, Sonwar)
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.min.js';
import { NIGHT } from './night.js';

// ------------------------------------------------------------------ shared helpers
function tex(w, h, draw, repeat = true) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  return t;
}

const glowList = [];
const glow = (m, k) => { glowList.push([m, k]); return m; };

// railing / lattice textures (alpha-tested), 1 texture unit = 1 m along the bridge
const latticeRail = (col, bg = null) => tex(128, 128, (g, W, H) => {
  g.clearRect(0, 0, W, H);
  if (bg) { g.fillStyle = bg; g.fillRect(0, 0, W, H); }
  g.strokeStyle = col; g.lineWidth = 7;
  g.strokeRect(3, 3, W - 6, H - 6);
  g.lineWidth = 5;
  g.beginPath(); g.moveTo(0, 0); g.lineTo(W, H); g.moveTo(W, 0); g.lineTo(0, H); g.stroke();
  g.beginPath(); g.moveTo(W / 2, 0); g.lineTo(W / 2, H); g.stroke();
});
const barRail = (col) => tex(128, 128, (g, W, H) => {
  g.clearRect(0, 0, W, H);
  g.fillStyle = col;
  g.fillRect(0, 0, W, 12); g.fillRect(0, H - 10, W, 10); g.fillRect(0, H * 0.45, W, 6);
  for (let x = 6; x < W; x += 21) g.fillRect(x, 0, 6, H);
});
const panelFascia = (base, line) => tex(256, 64, (g, W, H) => {
  g.fillStyle = base; g.fillRect(0, 0, W, H);
  g.strokeStyle = line; g.lineWidth = 4;
  for (let x = 8; x < W; x += 64) g.strokeRect(x, 10, 48, H - 20);
});
const stoneTex = () => tex(128, 128, (g, W) => {
  g.fillStyle = '#5c5852'; g.fillRect(0, 0, W, W);
  let seed = 3; const r = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let y = 0; y < W; y += 16) for (let x = -(y % 32); x < W; x += 32) {
    const l = 120 + r() * 40; g.fillStyle = `rgb(${l},${l - 4},${l - 10})`; g.fillRect(x + 2, y + 2, 28, 12);
  }
});
const shingle = (base, line) => tex(64, 64, (g, W) => {
  g.fillStyle = line; g.fillRect(0, 0, W, W);
  for (let row = 0; row < 8; row++) for (let k = -1; k < 5; k++) {
    g.fillStyle = base;
    g.beginPath(); g.arc(k * 16 + (row % 2) * 8 + 8, row * 8 + 8, 7, 0, Math.PI); g.fill();
  }
});

// centre-line path in three.js (x, z) with arc length, tangent and deck height
function makePath(rec) {
  const P = rec.pts.map(([x, z]) => new THREE.Vector2(x, z));
  const cum = [0];
  for (let i = 1; i < P.length; i++) cum.push(cum[i - 1] + P[i].distanceTo(P[i - 1]));
  const L = cum[cum.length - 1];
  const at = (s) => {
    s = Math.max(0, Math.min(L, s));
    let i = 1;
    while (i < P.length - 1 && cum[i] < s) i++;
    const a = P[i - 1], b = P[i], t = (s - cum[i - 1]) / Math.max(1e-6, cum[i] - cum[i - 1]);
    const p = a.clone().lerp(b, t), d = b.clone().sub(a).normalize();
    return { p, d, n: new THREE.Vector2(-d.y, d.x) };   // n: to the left of travel in x/z
  };
  const y = (s) => { const t = Math.max(0, Math.min(1, s / L)); return rec.ya + (rec.yb - rec.ya) * t + rec.hump * Math.sin(Math.PI * t); };
  return { L, at, y };
}

// sample a strip along the path; fn(s) -> [ [x,y,z] left/bottom, [x,y,z] right/top ]; uv: u = s, v = 0..vmax
function strip(path, s0, s1, step, fn, vmax = 1) {
  const pos = [], uv = [], idx = [];
  const n = Math.max(1, Math.ceil((s1 - s0) / step));
  for (let i = 0; i <= n; i++) {
    const s = s0 + ((s1 - s0) * i) / n;
    const [a, b] = fn(s);
    pos.push(...a, ...b);
    uv.push(s, 0, s, vmax);
    if (i < n) { const k = i * 2; idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

function mesh(geo, mat, parent) {
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = true; m.receiveShadow = true;
  parent.add(m);
  return m;
}

// deck slab (top, bottom, both fascias) following the profile
function deck(group, path, w, thick, topMat, sideMat, s0 = 0, s1 = path.L, botMat = sideMat) {
  const P = (s, off, dy) => { const f = path.at(s); return [f.p.x + f.n.x * off, path.y(s) + dy, f.p.y + f.n.y * off]; };
  mesh(strip(path, s0, s1, 2, (s) => [P(s, w / 2, 0), P(s, -w / 2, 0)], w), topMat, group);
  mesh(strip(path, s0, s1, 2, (s) => [P(s, -w / 2, -thick), P(s, w / 2, -thick)], w), botMat, group);
  mesh(strip(path, s0, s1, 2, (s) => [P(s, w / 2, -thick), P(s, w / 2, 0)], thick), sideMat, group);
  mesh(strip(path, s0, s1, 2, (s) => [P(s, -w / 2, 0), P(s, -w / 2, -thick)], thick), sideMat, group);
}

// vertical band along one side (railings, trusses), double-sided alpha-tested
function band(group, path, off, h, mat, s0 = 0, s1 = path.L, base = 0) {
  const P = (s, dy) => { const f = path.at(s); return [f.p.x + f.n.x * off, path.y(s) + base + dy, f.p.y + f.n.y * off]; };
  return mesh(strip(path, s0, s1, 1.5, (s) => [P(s, 0), P(s, h)], h), mat, group);
}

// place an object at arc length s, oriented along the bridge (local x along, z across)
function placeAt(group, path, s, obj, dy = 0, off = 0) {
  const f = path.at(s);
  obj.position.set(f.p.x + f.n.x * off, path.y(s) + dy, f.p.y + f.n.y * off);
  obj.rotation.y = Math.atan2(-f.d.y, f.d.x);
  group.add(obj);
  return obj;
}

function boxGeo(w, h, d) { return new THREE.BoxGeometry(w, h, d); }

// pier positions: evenly spread over the wet stretch (never closer than `min` to the banks)
function pierStations(rec, spacing) {
  const [a, b] = rec.wet, len = b - a;
  const n = Math.max(1, Math.round(len / spacing));
  const out = [];
  for (let i = 1; i < n; i++) out.push(a + (len * i) / n);
  out.push(a + 1.5, b - 1.5);                         // abutments at the banks
  return out;
}

// ------------------------------------------------------------------ Zero Bridge
function zero(rec, g, path) {
  const w = rec.width;
  const wood = glow(new THREE.MeshStandardMaterial({ color: 0x8c3a22, roughness: 0.85, emissive: 0xff8a40, emissiveIntensity: 0 }), 0.22);
  const woodDark = glow(new THREE.MeshStandardMaterial({ color: 0x6a2a18, roughness: 0.9, emissive: 0xff8a40, emissiveIntensity: 0 }), 0.12);
  const planks = tex(128, 128, (c, W) => { c.fillStyle = '#7a4a2c'; c.fillRect(0, 0, W, W); c.fillStyle = '#5e3620'; for (let x = 0; x < W; x += 16) c.fillRect(x, 0, 2, W); });
  const deckTop = new THREE.MeshStandardMaterial({ map: planks, roughness: 0.9 });
  const rt = latticeRail('#c88a3e'); rt.repeat.set(1 / 1.2, 1);
  const rail = glow(new THREE.MeshStandardMaterial({ map: rt, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.7, emissive: 0xffb060, emissiveMap: rt, emissiveIntensity: 0 }), 0.9);
  deck(g, path, w, 0.55, deckTop, wood);
  for (const side of [1, -1]) {
    band(g, path, side * (w / 2 - 0.05), 1.05, rail);
    // top rail with warm string lights at night
    const lights = glow(new THREE.MeshStandardMaterial({ color: 0xc88a3e, emissive: 0xffc070, emissiveIntensity: 0 }), 3.0);
    band(g, path, side * (w / 2 - 0.05), 0.12, lights, 0, path.L, 1.05);
  }
  // timber trestles: paired posts, cap beam and fanned knee braces up to the deck
  const span = 12;
  for (const s of pierStations(rec, span)) {
    const y = path.y(s), bot = rec.bed - 0.5, hgt = y - 0.55 - bot;
    const bent = new THREE.Group();
    for (const z of [-w / 2 + 0.25, w / 2 - 0.25]) {
      const post = mesh(boxGeo(0.4, hgt, 0.4), wood, bent); post.position.set(0, -0.55 - hgt / 2, z);
      for (const dir of [-1, 1]) {
        for (const [reach, drop] of [[2.6, 2.2], [4.4, 1.6]]) {        // two fanned braces each way
          const len = Math.hypot(reach, drop);
          const br = mesh(boxGeo(len, 0.22, 0.22), woodDark, bent);
          br.position.set((dir * reach) / 2, -0.55 - drop / 2, z);
          br.rotation.z = -dir * Math.atan2(drop, reach);
        }
      }
    }
    mesh(boxGeo(0.5, 0.35, w + 0.4), wood, bent).position.set(0, -0.72, 0);
    placeAt(g, path, s, bent, 0);
  }
  // small hip-roofed kiosks along the deck
  const roofMat = new THREE.MeshStandardMaterial({ map: shingle('#7a2a1a', '#4a1a10'), roughness: 0.8 });
  for (const t of [0.12, 0.5, 0.88]) {
    const k = new THREE.Group();
    for (const [x, z] of [[-1.4, -w / 2 + 0.2], [1.4, -w / 2 + 0.2], [-1.4, w / 2 - 0.2], [1.4, w / 2 - 0.2]]) {
      mesh(boxGeo(0.22, 2.5, 0.22), wood, k).position.set(x, 1.25, z);
    }
    const roof = mesh(new THREE.ConeGeometry(Math.hypot(1.9, w / 2 + 0.4), 1.4, 4, 1), roofMat, k);
    roof.position.y = 3.2; roof.rotation.y = Math.PI / 4; roof.scale.set(1.9 / (w / 2 + 0.4), 1, 1);
    mesh(boxGeo(3.4, 0.25, w + 0.4), woodDark, k).position.y = 2.55;
    placeAt(g, path, path.L * t, k, 0);
  }
}

// ------------------------------------------------------------------ Amira Kadal
function amira(rec, g, path) {
  const w = rec.width;
  const concrete = new THREE.MeshStandardMaterial({ color: 0x9a968e, roughness: 0.9 });
  const asphalt = new THREE.MeshStandardMaterial({ color: 0x6b5a4c, roughness: 0.95 });
  const rt = latticeRail('#a8342a'); rt.repeat.set(1 / 1.0, 1);
  const rail = glow(new THREE.MeshStandardMaterial({ map: rt, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.6, metalness: 0.3, emissive: 0xffb060, emissiveMap: rt, emissiveIntensity: 0 }), 0.8);
  deck(g, path, w, 1.3, asphalt, concrete);
  for (const side of [1, -1]) band(g, path, side * (w / 2 - 0.05), 1.15, rail);
  // heavy stone piers with pointed cutwaters (up- and downstream)
  const stone = new THREE.MeshStandardMaterial({ map: stoneTex(), roughness: 0.95 });
  for (const s of pierStations(rec, 26)) {
    const y = path.y(s), bot = rec.bed - 1, hgt = y - 1.3 - bot;
    const pier = new THREE.Group();
    mesh(boxGeo(2.6, hgt, w - 1.2), stone, pier).position.y = -1.3 - hgt / 2;
    for (const side of [1, -1]) {
      const cw = mesh(new THREE.CylinderGeometry(0.01, 1.84, hgt, 4), stone, pier);
      cw.position.set(0, -1.3 - hgt / 2, side * (w / 2 - 0.6 + 0.4)); cw.rotation.y = Math.PI / 4; cw.scale.set(1, 1, 0.6);
    }
    placeAt(g, path, s, pier, 0);
  }
  // long timber pavilion with gabled dormers along both sides
  const s0 = path.L * 0.18, s1 = path.L * 0.82, pw = w - 1.6;
  const wood = glow(new THREE.MeshStandardMaterial({ color: 0x7a5232, roughness: 0.8, emissive: 0xffa050, emissiveIntensity: 0 }), 0.35);
  const roofT = shingle('#6d6a66', '#45423f'); roofT.repeat.set(0.5, 0.5);
  const roofMat = new THREE.MeshStandardMaterial({ map: roofT, roughness: 0.75, side: THREE.DoubleSide });
  const lights = glow(new THREE.MeshStandardMaterial({ color: 0xf2e6c8, emissive: 0xffc070, emissiveIntensity: 0 }), 1.8);
  for (let s = s0; s <= s1 + 0.01; s += 3.2) {
    for (const side of [1, -1]) {
      const post = new THREE.Mesh(boxGeo(0.25, 3.2, 0.25), wood);
      post.castShadow = true;
      placeAt(g, path, s, post, 1.6, side * (pw / 2));
    }
  }
  const eave = 3.2, ridge = 4.9;
  const P = (s, off, dy) => { const f = path.at(s); return [f.p.x + f.n.x * off, path.y(s) + dy, f.p.y + f.n.y * off]; };
  for (const side of [1, -1]) {
    mesh(strip(path, s0 - 1, s1 + 1, 1.5, (s) => [P(s, side * (pw / 2 + 0.7), eave - 0.2), P(s, 0, ridge)], 2), roofMat, g);
    band(g, path, side * (pw / 2 + 0.7), 0.08, lights, s0 - 1, s1 + 1, eave - 0.28);   // lit eave line
  }
  // dormers: small triangular gables facing outwards
  const gableMat = glow(new THREE.MeshStandardMaterial({ color: 0xe9e0cc, roughness: 0.8, emissive: 0xffc888, emissiveIntensity: 0 }), 0.3);
  for (let s = s0 + 1.6; s < s1 - 1; s += 3.2) {
    for (const side of [1, -1]) {
      const d = new THREE.Group();
      const shape = new THREE.Shape([new THREE.Vector2(-1.15, 0), new THREE.Vector2(1.15, 0), new THREE.Vector2(0, 1.3)]);
      const gable = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: 1.6, bevelEnabled: false }), gableMat);
      gable.position.z = side > 0 ? -0.2 : -1.4; gable.castShadow = true;
      d.add(gable);
      for (const [x0, x1] of [[-1.15, 0], [1.15, 0]]) {                         // lit gable outline
        const len = Math.hypot(1.15, 1.3);
        const bar = new THREE.Mesh(boxGeo(len, 0.07, 0.07), lights);
        bar.position.set((x0 + x1) / 2, 0.65, side > 0 ? 1.42 : -1.42);
        bar.rotation.z = (x0 < 0 ? 1 : -1) * Math.atan2(1.3, 1.15);
        d.add(bar);
      }
      placeAt(g, path, s, d, eave, side * (pw / 2 + 0.2));
    }
  }
}

// ------------------------------------------------------------------ Abdullah Bridge
function abdullah(rec, g, path) {
  const w = rec.width;
  const cream = new THREE.MeshStandardMaterial({ color: 0xd9ccb0, roughness: 0.9 });
  const ft = panelFascia('#d9ccb0', '#bfae8c'); ft.repeat.set(1 / 4, 1);
  const fascia = new THREE.MeshStandardMaterial({ map: ft, roughness: 0.9 });
  const road = new THREE.MeshStandardMaterial({ color: 0x4a4a4c, roughness: 0.95 });
  deck(g, path, w, 1.8, road, fascia, 0, path.L, cream);
  const rt = barRail('#3b3f44'); rt.repeat.set(1 / 1.0, 1);
  const rail = new THREE.MeshStandardMaterial({ map: rt, alphaTest: 0.5, side: THREE.DoubleSide, metalness: 0.5, roughness: 0.5 });
  for (const side of [1, -1]) band(g, path, side * (w / 2 - 0.1), 1.1, rail);
  for (const side of [1, -1]) band(g, path, side * (w / 2 - 1.6), 0.25, cream);          // footpath kerbs
  // rounded wall piers
  for (const s of pierStations(rec, 38)) {
    const y = path.y(s), bot = rec.bed - 1, hgt = y - 1.8 - bot;
    const pier = new THREE.Group();
    mesh(boxGeo(2.0, hgt, w - 2.4), cream, pier).position.y = -1.8 - hgt / 2;
    for (const side of [1, -1]) mesh(new THREE.CylinderGeometry(1.0, 1.0, hgt, 16), cream, pier).position.set(0, -1.8 - hgt / 2, side * (w / 2 - 1.2));
    mesh(boxGeo(2.6, 0.5, w + 0.2), cream, pier).position.y = -2.05;
    placeAt(g, path, s, pier, 0);
  }
  // lamp posts both sides
  const metal = new THREE.MeshStandardMaterial({ color: 0x2f3236, metalness: 0.5, roughness: 0.5 });
  const lamp = glow(new THREE.MeshStandardMaterial({ color: 0xfff5e0, emissive: 0xffe0a0, emissiveIntensity: 0 }), 2.2);
  for (let s = 10, k = 0; s < path.L - 8; s += 22, k++) {
    const side = k % 2 ? 1 : -1;
    const L = new THREE.Group();
    mesh(new THREE.CylinderGeometry(0.06, 0.1, 7, 8), metal, L).position.y = 3.5;
    const arm = mesh(boxGeo(0.07, 0.07, 1.4), metal, L); arm.position.set(0, 6.95, -side * 0.6);
    mesh(new THREE.SphereGeometry(0.22, 12, 8), lamp, L).position.set(0, 6.75, -side * 1.25);
    placeAt(g, path, s, L, 0, side * (w / 2 - 0.25));
  }
}

// ------------------------------------------------------------------ Budshah Bridge
function budshah(rec, g, path) {
  const w = rec.width;
  const concrete = new THREE.MeshStandardMaterial({ color: 0xa7a59f, roughness: 0.9 });
  const road = new THREE.MeshStandardMaterial({ color: 0x4d4d50, roughness: 0.95 });
  deck(g, path, w, 1.5, road, concrete);
  const rt = barRail('#2f7a4a'); rt.repeat.set(1 / 1.0, 1);
  const rail = new THREE.MeshStandardMaterial({ map: rt, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.6 });
  for (const side of [1, -1]) band(g, path, side * (w / 2 - 0.1), 1.05, rail);
  for (const s of pierStations(rec, 30)) {
    const y = path.y(s), bot = rec.bed - 1, hgt = y - 1.5 - bot;
    const pier = new THREE.Group();
    for (const side of [1, -1]) mesh(new THREE.CylinderGeometry(0.7, 0.7, hgt, 14), concrete, pier).position.set(0, -1.5 - hgt / 2, side * w * 0.25);
    mesh(boxGeo(1.6, 0.9, w), concrete, pier).position.y = -1.95;
    placeAt(g, path, s, pier, 0);
  }
}

// ------------------------------------------------------------------ Lal Mandi cable-stayed footbridge
function cable(rec, g, path) {
  const w = rec.width;
  const white = new THREE.MeshStandardMaterial({ color: 0xf1f1ee, roughness: 0.5 });
  const steel = new THREE.MeshStandardMaterial({ color: 0xdcdcd8, roughness: 0.5, metalness: 0.4 });
  const planks = new THREE.MeshStandardMaterial({ color: 0x8a8580, roughness: 0.9 });
  deck(g, path, w, 0.6, planks, steel);
  const rt = barRail('#e2b62e'); rt.repeat.set(1 / 1.0, 1);
  const rail = new THREE.MeshStandardMaterial({ map: rt, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.5 });
  for (const side of [1, -1]) band(g, path, side * (w / 2 - 0.05), 1.1, rail);
  const [a, b] = rec.wet;
  const sm = a + (b - a) * 0.2, H = 24, off = -(w / 2 + 0.7);
  const mast = new THREE.Group();
  const yb = rec.bed - 1, ytop = path.y(sm) + H;
  mesh(new THREE.CylinderGeometry(0.32, 0.6, ytop - yb, 20), white, mast).position.y = (ytop - yb) / 2 + (yb - path.y(sm));
  mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.5, 16), white, mast).position.y = H - 1.2;
  placeAt(g, path, sm, mast, 0, off);
  // stays: from the mast head to both deck edges, fanned along the span both ways
  const stays = [];
  const top = path.at(sm);
  const head = new THREE.Vector3(top.p.x + top.n.x * off, ytop - 0.6, top.p.y + top.n.y * off);
  const anchors = [];
  for (let k = 1; k <= 6; k++) anchors.push(sm + k * ((b - sm) / 7), sm - k * ((sm - a + 6) / 7));
  for (const s of anchors) for (const side of [1, -1]) {
    const f = path.at(s);
    stays.push(head.x, head.y, head.z, f.p.x + f.n.x * side * (w / 2), path.y(s) + 1.1, f.p.y + f.n.y * side * (w / 2));
  }
  const sg = new THREE.BufferGeometry();
  sg.setAttribute('position', new THREE.Float32BufferAttribute(stays, 3));
  g.add(new THREE.LineSegments(sg, new THREE.LineBasicMaterial({ color: 0xe8e8e4 })));
  // shorter mast on the far bank
  const m2 = new THREE.Group();
  mesh(new THREE.CylinderGeometry(0.22, 0.35, 9, 16), white, m2).position.y = 4.5;
  placeAt(g, path, b - 2, m2, 0, off);
  for (const s of pierStations(rec, 28)) {
    const pier = new THREE.Group(), hgt = path.y(s) - 0.6 - (rec.bed - 1);
    mesh(new THREE.CylinderGeometry(0.35, 0.35, hgt, 12), steel, pier).position.y = -0.6 - hgt / 2;
    placeAt(g, path, s, pier, 0);
  }
}

// ------------------------------------------------------------------ steel truss footbridge
function truss(rec, g, path) {
  const w = rec.width, H = 2.4;
  const green = new THREE.MeshStandardMaterial({ color: 0x2e5b4a, roughness: 0.6, metalness: 0.4 });
  const deckMat = new THREE.MeshStandardMaterial({ color: 0x7d7a74, roughness: 0.9 });
  deck(g, path, w, 0.5, deckMat, green);
  const rt = barRail('#2e5b4a'); rt.repeat.set(1 / 1.0, 1);
  const rail = new THREE.MeshStandardMaterial({ map: rt, alphaTest: 0.5, side: THREE.DoubleSide });
  for (const side of [1, -1]) {
    band(g, path, side * (w / 2 - 0.05), 1.0, rail);
    band(g, path, side * (w / 2 + 0.05), 0.18, green, 0, path.L, H);                  // top chord
    for (let s = 2, k = 0; s < path.L - 2; s += 2.5, k++) {                            // Warren diagonals
      const s2 = Math.min(path.L - 2, s + 2.5);
      const f1 = path.at(s), f2 = path.at(s2), o = side * (w / 2 + 0.05);
      const p1 = new THREE.Vector3(f1.p.x + f1.n.x * o, path.y(s) + (k % 2 ? H : 0), f1.p.y + f1.n.y * o);
      const p2 = new THREE.Vector3(f2.p.x + f2.n.x * o, path.y(s2) + (k % 2 ? 0 : H), f2.p.y + f2.n.y * o);
      const len = p1.distanceTo(p2);
      const bar = new THREE.Mesh(boxGeo(0.12, len, 0.12), green);
      bar.position.copy(p1).add(p2).multiplyScalar(0.5);
      bar.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), p2.clone().sub(p1).normalize());
      bar.castShadow = true;
      g.add(bar);
    }
  }
  for (const s of pierStations(rec, 30)) {
    const pier = new THREE.Group(), hgt = path.y(s) - 0.5 - (rec.bed - 1);
    for (const side of [1, -1]) mesh(new THREE.CylinderGeometry(0.25, 0.25, hgt, 10), green, pier).position.set(0, -0.5 - hgt / 2, side * (w / 2 - 0.3));
    placeAt(g, path, s, pier, 0);
  }
}

const STYLES = { zero, amira, abdullah, budshah, cable, truss };

export function buildBridges(records) {
  const root = new THREE.Group();
  for (const rec of records || []) {
    const fn = STYLES[rec.style];
    if (!fn) continue;
    const g = new THREE.Group();
    g.name = `bridge-${rec.id}`;
    fn(rec, g, makePath(rec));
    root.add(g);
  }
  root.userData.update = () => { const n = NIGHT.night.value; for (const [m, k] of glowList) m.emissiveIntensity = n * k; };
  root.userData.update();
  return root;
}
