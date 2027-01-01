// @ts-nocheck
// Ghanta Ghar, Lal Chowk — modelled after the renovated tower (2021):
//   three brick tiers, each face with a tall arched lattice (jali) window in a brick arch,
//   decorative corner strips, pagoda-style shingled eaves with scalloped valances between tiers,
//   a clock stage of gilded lattice panels with four dark dials (gold Roman numerals) between
//   dark metal corner posts, a flared shingled roof, a slender spire and a finial.
// At night: LED strips under every eave wash warm light down the brickwork, eave undersides and
// the gilded panels glow, the dials are backlit. The hands show the real time in Srinagar (IST).
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.min.js';
import { NIGHT } from './night.js';

// ------------------------------------------------------------------ procedural textures
function canvas(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  return t;
}
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

// thin Kashmiri bricks; 256 px = 1 m
const brickTex = () => canvas(256, 256, (g, W) => {
  g.fillStyle = '#d6c3a2'; g.fillRect(0, 0, W, W);
  const rows = 14, bh = W / rows, bl = W / 4.2;
  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * bl * 0.5;
    for (let x = -bl; x < W + bl; x += bl) {
      const h = 18 + rnd() * 14, s = 40 + rnd() * 18, l = 52 + rnd() * 14;
      g.fillStyle = `hsl(${h},${s}%,${l}%)`;
      g.fillRect(x + off + 1.5, r * bh + 1.5, bl - 3, bh - 3);
      g.fillStyle = `rgba(0,0,0,${rnd() * 0.12})`;
      g.fillRect(x + off + 1.5, r * bh + bh * 0.6, bl - 3, bh * 0.4 - 1.5);
    }
  }
});

// carved corner strip: cream band with dark border and a chain of diamonds; 64x128 px = 0.34 x 0.68 m
const stripTex = () => canvas(64, 128, (g, W, H) => {
  g.fillStyle = '#e6d6b6'; g.fillRect(0, 0, W, H);
  g.fillStyle = '#3b2a1f';
  g.fillRect(0, 0, 6, H); g.fillRect(W - 6, 0, 6, H);
  g.fillRect(10, 0, 2, H); g.fillRect(W - 12, 0, 2, H);
  for (let k = 0; k < 4; k++) {
    const cy = k * 32 + 16;
    g.beginPath(); g.moveTo(W / 2, cy - 15); g.lineTo(W - 16, cy); g.lineTo(W / 2, cy + 15); g.lineTo(16, cy); g.closePath(); g.fill();
    g.fillStyle = '#e6d6b6';
    g.beginPath(); g.moveTo(W / 2, cy - 8); g.lineTo(W - 24, cy); g.lineTo(W / 2, cy + 8); g.lineTo(24, cy); g.closePath(); g.fill();
    g.fillStyle = '#3b2a1f';
    g.fillRect(W / 2 - 2, cy - 2, 4, 4);
  }
});

// window jali: dark recess with a wooden diamond lattice; 128 px = 0.25 m
const latticeTex = () => canvas(128, 128, (g, W) => {
  g.fillStyle = '#120d09'; g.fillRect(0, 0, W, W);
  g.strokeStyle = '#7a5833'; g.lineWidth = 7;
  g.beginPath();
  for (let k = -W; k <= 2 * W; k += W / 2) { g.moveTo(k, 0); g.lineTo(k + W, W); g.moveTo(k, W); g.lineTo(k + W, 0); }
  g.stroke();
  g.fillStyle = '#9a7442';
  for (let y = 0; y <= W; y += W / 2) for (let x = 0; x <= W; x += W / 2) { g.beginPath(); g.arc(x + (y % W ? W / 4 : 0), y, 6, 0, 7); g.fill(); }
});

// gilded clock-stage lattice; 256 px = 0.5 m
const goldJaliTex = () => canvas(256, 256, (g, W) => {
  g.fillStyle = '#4a3216'; g.fillRect(0, 0, W, W);
  g.strokeStyle = '#ecc46a'; g.lineWidth = 11;
  for (const [cx, cy] of [[0, 0], [W, 0], [0, W], [W, W], [W / 2, W / 2]]) {
    g.beginPath(); g.arc(cx, cy, W * 0.36, 0, 7); g.stroke();
    g.beginPath(); g.arc(cx, cy, W * 0.2, 0, 7); g.stroke();
  }
  g.lineWidth = 7;
  g.beginPath(); g.moveTo(W / 2, 0); g.lineTo(W, W / 2); g.lineTo(W / 2, W); g.lineTo(0, W / 2); g.closePath(); g.stroke();
  g.fillStyle = '#f2cf7a';
  for (const [cx, cy] of [[W / 2, 0], [W, W / 2], [W / 2, W], [0, W / 2], [W / 2, W / 2]]) { g.beginPath(); g.arc(cx, cy, 9, 0, 7); g.fill(); }
});

// fish-scale roof shingles; 128 px = 0.5 m
const shingleTex = (base, line) => canvas(128, 128, (g, W) => {
  g.fillStyle = line; g.fillRect(0, 0, W, W);
  const r = W / 8;
  for (let row = -1; row < 9; row++) {
    for (let k = -1; k < 5; k++) {
      const x = k * 2 * r + (row % 2) * r + r, y = row * r;
      const grd = g.createLinearGradient(0, y, 0, y + 2 * r);
      grd.addColorStop(0, base); grd.addColorStop(1, line);
      g.fillStyle = grd;
      g.beginPath(); g.arc(x, y + r, r - 1.5, 0, Math.PI); g.lineTo(x - r + 1.5, y); g.lineTo(x + r - 1.5, y); g.fill();
    }
  }
});

// scalloped valance hanging from each eave (alpha-tested); 128 x 32 px = 0.5 x 0.125 m
const valanceTex = () => {
  const t = canvas(128, 32, (g, W, H) => {
    g.clearRect(0, 0, W, H);
    g.fillStyle = '#e9cf8f';
    g.fillRect(0, 0, W, H * 0.35);
    for (let k = 0; k < 4; k++) {
      g.beginPath(); g.moveTo(k * 32, H * 0.3); g.lineTo(k * 32 + 16, H); g.lineTo(k * 32 + 32, H * 0.3); g.fill();
    }
    g.fillStyle = '#7b5a2c'; g.fillRect(0, H * 0.3, W, 2);
  });
  return t;
};

// clock dial: dark face, gold chapter ring with Roman numerals
const dialTex = () => canvas(512, 512, (g, W) => {
  const c = W / 2;
  g.fillStyle = '#2a1d10'; g.fillRect(0, 0, W, W);
  g.fillStyle = '#c99a45'; g.beginPath(); g.arc(c, c, c, 0, 7); g.fill();
  g.fillStyle = '#16100a'; g.beginPath(); g.arc(c, c, c * 0.93, 0, 7); g.fill();
  g.strokeStyle = '#d8ab55'; g.lineWidth = 3;
  for (const r of [0.9, 0.66, 0.62]) { g.beginPath(); g.arc(c, c, c * r, 0, 7); g.stroke(); }
  for (let m = 0; m < 60; m++) {
    const a = (m / 60) * Math.PI * 2, r0 = c * (m % 5 ? 0.86 : 0.83);
    g.lineWidth = m % 5 ? 2 : 5;
    g.beginPath(); g.moveTo(c + Math.sin(a) * r0, c - Math.cos(a) * r0); g.lineTo(c + Math.sin(a) * c * 0.9, c - Math.cos(a) * c * 0.9); g.stroke();
  }
  const nums = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
  g.fillStyle = '#e6bb62';
  g.font = `bold ${Math.round(c * 0.17)}px "Times New Roman", Georgia, serif`;
  g.textAlign = 'center'; g.textBaseline = 'middle';
  nums.forEach((n, k) => {
    const a = (k / 12) * Math.PI * 2;
    g.save(); g.translate(c + Math.sin(a) * c * 0.74, c - Math.cos(a) * c * 0.74); g.rotate(a);
    g.fillText(n, 0, 0); g.restore();
  });
  // filigree in the centre
  g.strokeStyle = 'rgba(214,170,85,0.6)'; g.lineWidth = 2;
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2;
    g.beginPath(); g.ellipse(c + Math.sin(a) * c * 0.3, c - Math.cos(a) * c * 0.3, c * 0.08, c * 0.22, a, 0, 7); g.stroke();
  }
});

// ------------------------------------------------------------------ geometry helpers
// Box with UVs in metres on every face.
function boxM(w, h, d) {
  const g = new THREE.BoxGeometry(w, h, d);
  const uv = g.attributes.uv;
  const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];   // px nx py ny pz nz
  for (let f = 0; f < 6; f++) for (let v = 0; v < 4; v++) {
    const i = f * 4 + v;
    uv.setXY(i, uv.getX(i) * dims[f][0], uv.getY(i) * dims[f][1]);
  }
  return g;
}

// Square "lathe": a profile of (halfWidth, y) points swept around 4 sides. UV: u along the side,
// v along the slope (metres). flip = faces point inwards/down (undersides).
function sweep(profile, flip = false) {
  const pos = [], uv = [];
  let vAcc = 0;
  for (let s = 0; s < profile.length - 1; s++) {
    const [h0, y0] = profile[s], [h1, y1] = profile[s + 1];
    const len = Math.hypot(h1 - h0, y1 - y0);
    for (let k = 0; k < 4; k++) {
      const rot = (p) => {
        const a = (k * Math.PI) / 2, c = Math.cos(a), sn = Math.sin(a);
        return [p[0] * c + p[2] * sn, p[1], -p[0] * sn + p[2] * c];
      };
      const a0 = rot([-h0, y0, h0]), b0 = rot([h0, y0, h0]), b1 = rot([h1, y1, h1]), a1 = rot([-h1, y1, h1]);
      const tri = flip ? [a0, b1, b0, a0, a1, b1] : [a0, b0, b1, a0, b1, a1];
      const uvs = { a0: [-h0, vAcc], b0: [h0, vAcc], b1: [h1, vAcc + len], a1: [-h1, vAcc + len] };
      const names = flip ? ['a0', 'b1', 'b0', 'a0', 'a1', 'b1'] : ['a0', 'b0', 'b1', 'a0', 'b1', 'a1'];
      tri.forEach((p) => pos.push(...p));
      names.forEach((n) => uv.push(...uvs[n]));
    }
    vAcc += len;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.computeVertexNormals();
  return g;
}

function archShape(w, h, grow = 0) {
  const r = w / 2 + grow, s = new THREE.Shape();
  s.moveTo(-r, -grow);
  s.lineTo(r, -grow);
  s.lineTo(r, h - w / 2);
  s.absarc(0, h - w / 2, r, 0, Math.PI, false);
  s.lineTo(-r, -grow);
  return s;
}

// put an object on each of the 4 faces (object built facing +z at the face plane)
function onFaces(group, make) {
  for (let k = 0; k < 4; k++) {
    const o = make(k);
    const pivot = new THREE.Group();
    pivot.rotation.y = (k * Math.PI) / 2;
    pivot.add(o);
    group.add(pivot);
  }
}

// ------------------------------------------------------------------ the tower
export function buildClockTower(info) {
  // OSM footprint includes the base course; the shaft is ~90% of it (≈4.2 m)
  const S = THREE.MathUtils.clamp((info.side || 4.7) * 0.9, 3.4, 4.6), hw = S / 2;
  const tower = new THREE.Group();
  tower.position.set(info.x, info.y, info.z);
  tower.rotation.y = info.angle || 0;

  const EAVES = [5.0, 9.0, 13.0];              // tops of the three brick tiers
  const TIERS = [[1.0, 5.0], [5.0, 9.0], [9.0, 13.0]];
  const CLOCK = [13.3, 16.6], hc = hw - 0.1;

  // night wash: every LED strip under an eave lights the brick below it
  const washed = (mat, strength = 1) => {
    mat.onBeforeCompile = (sh) => {
      sh.uniforms.night = NIGHT.night;
      sh.uniforms.baseY = { value: info.y };
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', '#include <common>\nvarying float vWy;')
        .replace('#include <project_vertex>', '#include <project_vertex>\nvWy = (modelMatrix * vec4(transformed, 1.0)).y;');
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying float vWy;\nuniform float night;\nuniform float baseY;')
        .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
          {
            float y = vWy - baseY, lit = 0.12;
            ${EAVES.map((e) => `if (y < ${e.toFixed(2)}) lit += exp(-(${e.toFixed(2)} - y) / 1.7) * 1.2;`).join('\n')}
            lit += exp(-y / 1.2) * 0.35;   // ground spill
            reflectedLight.indirectDiffuse += diffuseColor.rgb * vec3(1.0, 0.62, 0.3) * night * lit * ${strength.toFixed(2)} * 1.35;
          }`);
    };
    mat.customProgramCacheKey = () => `tower-wash-${strength}`;
    return mat;
  };

  const tex = {
    brick: brickTex(), strip: stripTex(), lattice: latticeTex(), gold: goldJaliTex(),
    shingle: shingleTex('#d1a24f', '#6d4a22'), under: shingleTex('#f0d8a0', '#b9945a'), valance: valanceTex(), dial: dialTex(),
  };
  tex.strip.repeat.set(1 / 0.42, 1 / 0.84);
  tex.lattice.repeat.set(4, 4);
  tex.gold.repeat.set(2, 2);
  tex.shingle.repeat.set(2, 2);
  tex.under.repeat.set(2, 2);
  tex.valance.repeat.set(2, 1 / 0.25);
  tex.valance.wrapT = THREE.ClampToEdgeWrapping;

  const M = {
    brick: washed(new THREE.MeshStandardMaterial({ map: tex.brick, roughness: 0.92 })),
    archBrick: washed(new THREE.MeshStandardMaterial({ map: tex.brick, color: 0xc89078, roughness: 0.9 })),
    strip: washed(new THREE.MeshStandardMaterial({ map: tex.strip, roughness: 0.8 }), 0.9),
    lattice: washed(new THREE.MeshStandardMaterial({ map: tex.lattice, roughness: 0.7 }), 0.6),
    stone: washed(new THREE.MeshStandardMaterial({ color: 0x9c968c, roughness: 0.95 }), 0.5),
    shingle: new THREE.MeshStandardMaterial({ map: tex.shingle, roughness: 0.5, metalness: 0.45, emissive: 0xffb050, emissiveMap: tex.shingle, emissiveIntensity: 0 }),
    under: new THREE.MeshStandardMaterial({ map: tex.under, roughness: 0.7, emissive: 0xffc070, emissiveMap: tex.under, emissiveIntensity: 0, side: THREE.DoubleSide }),
    valance: new THREE.MeshStandardMaterial({ map: tex.valance, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.6, emissive: 0xffc070, emissiveMap: tex.valance, emissiveIntensity: 0 }),
    led: new THREE.MeshStandardMaterial({ color: 0xfff1d0, emissive: 0xffe2a8, emissiveIntensity: 0 }),
    gold: new THREE.MeshStandardMaterial({ map: tex.gold, roughness: 0.4, metalness: 0.6, emissive: 0xffd080, emissiveMap: tex.gold, emissiveIntensity: 0 }),
    dial: new THREE.MeshStandardMaterial({ map: tex.dial, roughness: 0.5, emissive: 0xffe0a0, emissiveMap: tex.dial, emissiveIntensity: 0 }),
    rim: new THREE.MeshStandardMaterial({ color: 0xd4a548, roughness: 0.3, metalness: 0.9, emissive: 0xffc060, emissiveIntensity: 0 }),
    metal: new THREE.MeshStandardMaterial({ color: 0x1e1b19, roughness: 0.5, metalness: 0.6 }),
    hand: new THREE.MeshStandardMaterial({ color: 0x0b0908, roughness: 0.4, metalness: 0.5 }),
    finial: new THREE.MeshStandardMaterial({ color: 0xc89a3e, roughness: 0.3, metalness: 0.9 }),
  };
  const add = (geo, mat, parent = tower) => {
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = true; m.receiveShadow = true;
    parent.add(m);
    return m;
  };

  // plinth: two stone steps + a darker brick base course
  add(boxM(S + 3.4, 0.35, S + 3.4), M.stone).position.y = -0.025;       // platform (~7.6 m)
  add(boxM(S + 2.0, 0.4, S + 2.0), M.stone).position.y = 0.35;
  add(boxM(S + 0.4, 0.5, S + 0.4), M.archBrick).position.y = 0.8;        // base course

  // three brick tiers
  for (const [y0, y1] of TIERS) {
    add(boxM(S, y1 - y0, S), M.brick).position.y = (y0 + y1) / 2;
    onFaces(tower, () => {
      const g = new THREE.Group();
      // carved strips at both edges of the face
      for (const sx of [-1, 1]) {
        const st = add(boxM(0.42, y1 - y0, 0.05), M.strip, g);
        st.position.set(sx * (hw - 0.21), (y0 + y1) / 2, hw + 0.025);
      }
      // arched lattice window in a brick arch
      const ww = S * 0.27, wh = (y1 - y0) - 1.35, wy = y0 + 0.8;
      const win = add(new THREE.ShapeGeometry(archShape(ww, wh), 14), M.lattice, g);
      win.position.set(0, wy, hw + 0.012);
      const frameShape = archShape(ww, wh, 0.15);
      frameShape.holes.push(archShape(ww, wh));
      const frame = add(new THREE.ExtrudeGeometry(frameShape, { depth: 0.07, bevelEnabled: false, curveSegments: 14 }), M.archBrick, g);
      frame.position.set(0, wy, hw);
      // brick sill
      add(boxM(ww + 0.45, 0.1, 0.12), M.archBrick, g).position.set(0, wy - 0.2, hw + 0.06);
      return g;
    });
  }

  // pagoda eaves between the tiers (the last one carries the clock stage)
  const eave = (yWall, hIn, proj, drop) => {
    const yEdge = yWall - drop, hOut = hIn + proj;
    add(sweep([[hOut, yEdge], [hIn + proj * 0.45, yWall - drop * 0.25], [hIn, yWall]]), M.shingle);
    add(sweep([[hIn, yWall - 0.16], [hOut, yEdge - 0.05]], true), M.under);
    add(sweep([[hOut + 0.005, yEdge], [hOut + 0.005, yEdge - 0.3]]), M.valance);
    // LED strip where the underside meets the wall
    add(sweep([[hIn + 0.05, yWall - 0.17], [hIn + 0.05, yWall - 0.24]]), M.led);
  };
  eave(EAVES[0] + 0.35, hw, S * 0.24, 0.55);
  eave(EAVES[1] + 0.35, hw, S * 0.26, 0.6);
  eave(EAVES[2] + 0.4, hw, S * 0.3, 0.65);

  // clock stage: gilded lattice panels, dark corner posts, dials, real-time hands
  add(boxM(2 * hc, 0.15, 2 * hc), M.metal).position.y = CLOCK[0] + 0.075;
  add(boxM(2 * hc, 0.15, 2 * hc), M.metal).position.y = CLOCK[1] - 0.075;
  const ch = CLOCK[1] - CLOCK[0], cy = (CLOCK[0] + CLOCK[1]) / 2;
  add(boxM(2 * hc - 0.02, ch - 0.3, 2 * hc - 0.02), M.gold).position.y = cy;
  for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
    add(boxM(0.18, ch, 0.18), M.metal).position.set(sx * (hc - 0.03), cy, sz * (hc - 0.03));
  }
  const hands = [];
  const R = Math.min(1.12, hc - 0.32);
  onFaces(tower, () => {
    const g = new THREE.Group();
    const dial = add(new THREE.CircleGeometry(R, 64), M.dial, g);
    dial.position.set(0, cy, hc + 0.02);
    const rim = add(new THREE.TorusGeometry(R + 0.03, 0.055, 8, 64), M.rim, g);
    rim.position.set(0, cy, hc + 0.03);
    const mk = (len, w, z) => {
      const geo = new THREE.BoxGeometry(w, len, 0.025);
      geo.translate(0, len / 2 - 0.12, 0);
      const pivot = new THREE.Group();
      pivot.position.set(0, cy, hc + z);
      add(geo, M.hand, pivot);
      g.add(pivot);
      return pivot;
    };
    hands.push({ hour: mk(R * 0.55, 0.075, 0.06), minute: mk(R * 0.85, 0.05, 0.075) });
    add(new THREE.CircleGeometry(0.06, 16), M.rim, g).position.set(0, cy, hc + 0.09);
    return g;
  });

  // flared main roof + valance + underside + LEDs
  const r0 = CLOCK[1];
  const ro = hw + S * 0.36;                    // roof overhang half-width
  add(sweep([[ro, r0 - 0.12], [hw + S * 0.15, r0 + 0.4], [0.95, r0 + 1.55], [0.7, r0 + 2.25]]), M.shingle);
  add(sweep([[hc, r0 - 0.05], [ro, r0 - 0.17]], true), M.under);
  add(sweep([[ro + 0.005, r0 - 0.12], [ro + 0.005, r0 - 0.42]]), M.valance);
  add(sweep([[hc + 0.05, r0 - 0.07], [hc + 0.05, r0 - 0.14]]), M.led);
  // neck, spire, finial
  const ny = r0 + 2.25;
  add(boxM(1.3, 0.35, 1.3), M.shingle).position.y = ny + 0.175;
  add(sweep([[0.95, ny + 0.35], [0.7, ny + 0.75], [0.0, ny + 3.0]]), M.shingle);
  add(sweep([[0.98, ny + 0.35], [0.98, ny + 0.2]]), M.valance);
  const fin = new THREE.Group();
  fin.position.y = ny + 3.0;
  add(new THREE.CylinderGeometry(0.035, 0.05, 1.1, 8), M.finial, fin).position.y = 0.55;
  for (const [yy, r] of [[0.25, 0.11], [0.55, 0.08], [0.82, 0.06]]) add(new THREE.SphereGeometry(r, 12, 8), M.finial, fin).position.y = yy;
  tower.add(fin);

  // -------------------------------------------------------------- per-frame update
  const glowMats = [
    [M.under, 0.5], [M.valance, 0.55], [M.led, 2.5], [M.gold, 0.7], [M.dial, 0.6], [M.rim, 0.4], [M.shingle, 0.06],
  ];
  tower.userData.update = () => {
    const n = NIGHT.night.value;
    for (const [m, k] of glowMats) m.emissiveIntensity = n * k;
    // Indian Standard Time = UTC + 5:30
    const now = new Date();
    const mins = (now.getUTCHours() * 60 + now.getUTCMinutes() + 330 + now.getUTCSeconds() / 60) % 720;
    const hA = -(mins / 720) * Math.PI * 2, mA = -((mins % 60) / 60) * Math.PI * 2;
    for (const h of hands) { h.hour.rotation.z = hA; h.minute.rotation.z = mA; }
  };
  tower.userData.update();
  return tower;
}
