// @ts-nocheck
// Night mode: shared uniforms, a baked "light pool" texture from street lamps and
// shopfronts (applied to ground + facades), lamp halos and stars.
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.min.js';

export const NIGHT = {
  night: { value: 0 },          // 0 = day, 1 = night
  glowMap: { value: null },     // top-down light pools, same layout as ground.jpg
  glowB: { value: new THREE.Vector4(-800, 800, -800, 800) },   // area bounds: east0, east1, north0, north1
};

// Wraps a material's onBeforeCompile: declares the night uniforms and (optionally)
// lights the surface with the light-pool texture. wallFall fades pools with height (walls: UV.y = floors).
// kind names the shader variant (programs are shared between materials of the same kind).
export function withNight(mat, { kind, pool = 0, wallFall = false, yFall = false } = {}) {
  const prev = mat.onBeforeCompile;
  mat.onBeforeCompile = (sh, r) => {
    if (prev) prev(sh, r);
    Object.assign(sh.uniforms, NIGHT);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vWPos;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvWPos = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vWPos;\nuniform float night;\nuniform sampler2D glowMap;\nuniform vec4 glowB;');
    if (pool > 0) {
      sh.fragmentShader = sh.fragmentShader.replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        {
          vec2 gUv = vec2((vWPos.x - glowB.x) / (glowB.y - glowB.x), (-vWPos.z - glowB.z) / (glowB.w - glowB.z));
          vec3 g = texture2D(glowMap, gUv).rgb;
          float fall = ${wallFall ? 'clamp(1.0 - vUv.y / 3.2, 0.0, 1.0) * step(vUv.y, 40.0)' : yFall ? 'clamp(1.0 - vWPos.y / 7.0, 0.0, 1.0)' : '1.0'};
          reflectedLight.indirectDiffuse += diffuseColor.rgb * g * night * ${pool.toFixed(2)} * fall;
        }`);
    }
  };
  mat.customProgramCacheKey = () => `night-${kind}-${pool}-${wallFall}-${yFall}`;
  return mat;
}

const lampHead = (l) => {
  const [x, y, z, yaw] = l;
  return [x + Math.cos(yaw) * 1.6, y + 7.15, z - Math.sin(yaw) * 1.6];
};

function spriteTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.15, 'rgba(255,230,190,0.9)');
  g.addColorStop(0.4, 'rgba(255,180,110,0.25)');
  g.addColorStop(1, 'rgba(255,160,90,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

// one material for all tiles' halos; main.js fades its opacity with the night factor
export const haloMaterial = new THREE.PointsMaterial({
  size: 3.2, map: spriteTexture(), transparent: true, depthWrite: false,
  blending: THREE.AdditiveBlending, opacity: 0, fog: false,
});

export function lampHalos(lamps) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(lamps.flatMap(lampHead), 3));
  return new THREE.Points(g, haloMaterial);
}

export function stars() {
  const pos = [];
  let seed = 3;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 2500; i++) {
    const u = rnd() * 2 - 1, th = rnd() * Math.PI * 2;
    if (u < 0.05) continue;                          // above the horizon only
    const r = Math.sqrt(1 - u * u);
    pos.push(Math.cos(th) * r * 20000, u * 20000, Math.sin(th) * r * 20000);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  const mat = new THREE.PointsMaterial({ size: 1.6, sizeAttenuation: false, color: 0xdfe8ff, transparent: true, opacity: 0, fog: false, depthWrite: false });
  const pts = new THREE.Points(g, mat);
  pts.frustumCulled = false;
  return pts;
}
