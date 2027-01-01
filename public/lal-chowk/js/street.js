// @ts-nocheck
// Street furniture: lamps on main roads, electric poles with sagging wires, rooftop water tanks.
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.min.js';
import { mergeGeometries } from './merge.js';

// geometries and materials are shared by every tile (tiles only dispose their instance meshes)
const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), s = new THREE.Vector3();
const UP = new THREE.Vector3(0, 1, 0);

function lampGeometry() {
  const pole = new THREE.CylinderGeometry(0.06, 0.1, 7.5, 6); pole.translate(0, 3.75, 0);
  const base = new THREE.CylinderGeometry(0.18, 0.2, 0.6, 6); base.translate(0, 0.3, 0);
  const arm = new THREE.BoxGeometry(1.7, 0.07, 0.07); arm.translate(0.85, 7.35, 0);
  const head = new THREE.BoxGeometry(0.6, 0.14, 0.28); head.translate(1.6, 7.28, 0);
  return mergeGeometries([pole, base, arm, head]);
}

function poleGeometry() {
  if (_poleGeo) return _poleGeo;
  const pole = new THREE.CylinderGeometry(0.09, 0.15, 8.6, 6); pole.translate(0, 4.3, 0);
  const cross = new THREE.BoxGeometry(0.1, 0.1, 1.5); cross.translate(0, 8.1, 0);
  const box = new THREE.BoxGeometry(0.3, 0.45, 0.2); box.translate(0.18, 5.2, 0);   // meter/junction box
  _poleGeo = mergeGeometries([pole, cross, box]);
  _poleGeo.userData.shared = true;
  return _poleGeo;
}

const lampGeo = lampGeometry(), lampMat = new THREE.MeshStandardMaterial({ color: 0x3d4a45, roughness: 0.6, metalness: 0.4 });
const poleMat = new THREE.MeshStandardMaterial({ color: 0x9a978f, roughness: 0.9 });
const wireMat = new THREE.LineBasicMaterial({ color: 0x1a1a1a });
const tankGeo = (() => {
  const geo = new THREE.CylinderGeometry(1, 1, 1, 10); geo.translate(0, 0.5, 0);
  const lid = new THREE.CylinderGeometry(0.35, 1, 0.18, 10); lid.translate(0, 1.09, 0);
  return mergeGeometries([geo, lid]);
})();
const tankMat = new THREE.MeshStandardMaterial({ roughness: 0.55 });
let _poleGeo = null;
lampGeo.userData.shared = tankGeo.userData.shared = true;

export function makeStreet(street) {
  const g = new THREE.Group();

  // lamps
  if (street.lamps?.length) {
    const mesh = new THREE.InstancedMesh(lampGeo, lampMat, street.lamps.length);
    street.lamps.forEach(([x, y, z, yaw], i) => {
      // yaw is in (east, north); arm geometry points +x (east). three z = -north.
      q.setFromAxisAngle(UP, yaw);
      m4.compose(p.set(x, y - 0.1, z), q, s.set(1, 1, 1));
      mesh.setMatrixAt(i, m4);
    });
    mesh.castShadow = true;
    g.add(mesh);
  }

  // electric poles ([x, y, z, yaw]) + wires ([x1, y1, z1, x2, y2, z2] between pole tops)
  const poles = street.poles || [];
  if (poles.length) {
    const mesh = new THREE.InstancedMesh(poleGeometry(), poleMat, poles.length);
    poles.forEach(([x, y, z, yaw], k) => {
      q.setFromAxisAngle(UP, yaw);
      m4.compose(p.set(x, y - 0.1, z), q, s.set(1, 1, 1));
      mesh.setMatrixAt(k, m4);
    });
    mesh.castShadow = true;
    g.add(mesh);
  }
  const wire = [];
  for (const [x, y, z, x2, y2, z2] of street.wires || []) {
    const dx = x2 - x, dz = z2 - z, L = Math.hypot(dx, dz);
    if (L < 1 || L > 50) continue;
    const ox = -dz / L, oz = dx / L; // offsets along the cross-arm
    const SEG = 8, sag = 0.5 + L * 0.012;
    for (const off of [-0.65, 0, 0.65]) {
      for (let j = 0; j < SEG; j++) {
        for (const t of [j / SEG, (j + 1) / SEG]) {
          wire.push(x + dx * t + ox * off, y + (y2 - y) * t + 8.15 - sag * 4 * t * (1 - t), z + dz * t + oz * off);
        }
      }
    }
  }
  if (wire.length) {
    const wg = new THREE.BufferGeometry();
    wg.setAttribute('position', new THREE.Float32BufferAttribute(wire, 3));
    g.add(new THREE.LineSegments(wg, wireMat));
  }

  // rooftop water tanks (the black plastic tanks on every Srinagar roof)
  if (street.tanks?.length) {
    const mesh = new THREE.InstancedMesh(tankGeo, tankMat, street.tanks.length);
    const col = new THREE.Color();
    street.tanks.forEach(([x, y, z, r, h, cr, cg, cb], i) => {
      m4.compose(p.set(x, y, z), q.identity(), s.set(r, h, r));
      mesh.setMatrixAt(i, m4);
      mesh.setColorAt(i, col.setRGB(cr, cg, cb, THREE.SRGBColorSpace));
    });
    mesh.castShadow = true;
    g.add(mesh);
  }
  return g;
}
