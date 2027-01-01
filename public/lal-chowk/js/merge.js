// @ts-nocheck
// Joins geometries that carry position, normal and uv into one.
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.min.js';
export function mergeGeometries(list) {
  const flat = list.map((g) => (g.index ? g.toNonIndexed() : g)), out = new THREE.BufferGeometry();
  for (const [name, size] of [['position', 3], ['normal', 3], ['uv', 2]]) {
    const all = new Float32Array(flat.reduce((n, g) => n + g.attributes.position.count, 0) * size);
    let at = 0;
    for (const g of flat) { all.set(g.attributes[name].array, at); at += g.attributes.position.count * size; }
    out.setAttribute(name, new THREE.BufferAttribute(all, size));
  }
  out.computeBoundingSphere();
  return out;
}
