// @ts-nocheck
// Shared materials: ground (satellite + grain), facades, signboards, water.
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.min.js';


export const loadBin = (url) => fetch(url).then((r) => r.arrayBuffer()).then((b) => new Float32Array(b));
export const loadTex = (url, renderer) =>
  new Promise((res, rej) =>
    new THREE.TextureLoader().load(url, (t) => {
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = renderer.capabilities.getMaxAnisotropy();
      res(t);
    }, undefined, rej));

export function loadMask(url) {
  return new Promise((res, rej) => {
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas');
      c.width = img.width; c.height = img.height;
      const ctx = c.getContext('2d', { willReadFrequently: true });
      ctx.drawImage(img, 0, 0);
      const d = ctx.getImageData(0, 0, img.width, img.height).data;
      const m = new Uint8Array(img.width * img.height);
      for (let i = 0; i < m.length; i++) m[i] = d[i * 4] > 127 ? 1 : 0;
      res({ data: m, size: img.width });
    };
    img.onerror = rej;
    img.src = url;
  });
}

// Fine grain multiplied over the satellite photo so the ground isn't a blur at eye level.
let _detail = null;
function detailTexture() {
  if (_detail) return _detail;
  const S = 256, data = new Uint8Array(S * S * 4);
  let seed = 1;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < S * S; i++) {
    const v = 200 + rnd() * 55;
    data[i * 4] = data[i * 4 + 1] = data[i * 4 + 2] = v; data[i * 4 + 3] = 255;
  }
  const t = new THREE.DataTexture(data, S, S);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.needsUpdate = true;
  _detail = t;
  return t;
}

export function groundMaterial(map, repeat) {
  const mat = new THREE.MeshStandardMaterial({ map, roughness: 0.95, metalness: 0 });
  const detail = detailTexture();
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.detailMap = { value: detail };
    sh.uniforms.detailRepeat = { value: repeat };
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <map_pars_fragment>', '#include <map_pars_fragment>\nuniform sampler2D detailMap; uniform float detailRepeat;')
      .replace('#include <map_fragment>', `#include <map_fragment>
        float dt = texture2D(detailMap, vMapUv * detailRepeat).r * texture2D(detailMap, vMapUv * detailRepeat * 0.13).r;
        diffuseColor.rgb *= mix(1.0, dt * 1.35, 0.6);`);
  };
  return mat;
}

// Facade shader. UV.x = bays (3 m) + style seed*200 + shopfront flag 20000; UV.y = floors.
// v > 40 means "plain wall" (gable ends, parapets).
export function wallMaterial() {
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, metalness: 0 });
  mat.defines = { USE_UV: '' };
  mat.onBeforeCompile = (sh) => {
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
        float hsh(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        // window mask for a style; s = shrink (for the frame/glass split)
        float win(vec2 f, float style, float ww, float wt, float s) {
          float wb = 0.28 + s;
          if (style < 1.0) return step(abs(f.x - 0.5), ww - s) * step(wb, f.y) * step(f.y, wt - s);
          if (style < 2.0) {                       // arched (old Srinagar)
            float cy = wt - ww;
            float rect = step(abs(f.x - 0.5), ww - s) * step(wb, f.y) * step(f.y, cy);
            float arch = step(length(vec2(f.x - 0.5, (f.y - cy) * 0.8)), ww - s) * step(cy, f.y);
            return max(rect, arch);
          }
          if (style < 3.0) {                       // paired narrow windows
            float a = step(abs(f.x - 0.31), ww * 0.55 - s) + step(abs(f.x - 0.69), ww * 0.55 - s);
            return min(a, 1.0) * step(wb, f.y) * step(f.y, wt - s);
          }
          return step(abs(f.x - 0.5), 0.4 - s) * step(0.42 + s, f.y) * step(f.y, 0.78 - s);   // wide strip
        }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        {
          vec2 w = vUv;
          bool shop = w.x >= 19000.0;
          float bx = shop ? w.x - 20000.0 : w.x;
          float seed = floor(bx / 200.0 + 0.0001);
          w.x = bx - seed * 200.0;
          float fl = floor(w.y);
          vec2 f = fract(w);
          float bay = floor(w.x);
          float s1 = hsh(vec2(seed, 1.7)), s2 = hsh(vec2(seed, 9.2)), s3 = hsh(vec2(seed, 4.4));
          float style = floor(s3 * 4.0);
          float ww = mix(0.17, 0.27, s1), wt = mix(0.74, 0.86, s2);
          vec3 frameCol = style == 1.0 ? vec3(0.36, 0.22, 0.12) : (s2 > 0.6 ? vec3(0.88, 0.86, 0.8) : vec3(0.3, 0.32, 0.3));
          if (w.y > 0.0 && w.y < 40.0) {
            if (w.y < 0.1) diffuseColor.rgb *= 0.62;                       // plinth
            else if (fl >= 1.0 && f.y < 0.045 && s1 > 0.35) diffuseColor.rgb *= 0.78;   // floor band
            if (shop && fl < 1.0) {
              float h = hsh(vec2(bay + seed * 31.0, 3.1));
              if (f.x > 0.06 && f.x < 0.94 && f.y < 0.72 && w.y > 0.1) {
                if (h < 0.35) {                                            // open shop: dark interior + goods
                  vec3 goods = vec3(hsh(vec2(bay, 1.0)), hsh(vec2(bay, 2.0)), hsh(vec2(bay, 4.0)));
                  diffuseColor.rgb = vec3(0.06, 0.05, 0.05) + goods * 0.35 * step(0.5, fract(f.x * 7.0 + f.y * 2.0)) * step(f.y, 0.55);
                  totalEmissiveRadiance += (vec3(1.0, 0.85, 0.6) * 0.9 + goods * 0.6 * step(f.y, 0.55)) * night;
                } else {                                                   // rolling shutter
                  float rib = 0.8 + 0.2 * step(0.5, fract(f.y * 28.0));
                  vec3 sc = mix(vec3(0.55, 0.57, 0.58), vec3(0.32, 0.42, 0.52), step(0.75, h));
                  diffuseColor.rgb = sc * rib;
                }
              }
            } else if (fl >= 0.0) {
              float h = hsh(vec2(bay + seed * 17.0, fl));
              float outer = win(f, style, ww, wt, 0.0);
              float inner = win(f, style, ww, wt, 0.035);
              if (outer > 0.5) {
                vec3 glass = mix(vec3(0.1, 0.13, 0.16), vec3(0.34, 0.4, 0.45), f.y);
                if (h < 0.15) glass = vec3(0.34, 0.24, 0.14);              // wooden shutter
                bool mullion = abs(f.x - 0.5) < 0.012 && style != 2.0;
                diffuseColor.rgb = (inner < 0.5 || mullion) ? frameCol : glass;
                float lit = hsh(vec2(bay * 3.1 + seed, fl * 7.3 + 0.5));
                if (inner > 0.5 && !mullion && h >= 0.15 && lit < 0.42) {
                  vec3 warm = lit < 0.08 ? vec3(0.75, 0.85, 1.0) : vec3(1.0, 0.74, 0.45);   // a few tube-light windows
                  totalEmissiveRadiance += warm * night * (0.55 + 0.6 * fract(lit * 13.0)) * (0.7 + 0.3 * f.y);
                }
              } else if (f.y > 0.235 && f.y < 0.28 && abs(f.x - 0.5) < ww + 0.04 && style != 3.0) {
                diffuseColor.rgb *= 0.7;                                   // sill
              }
            }
          }
        }`);
  };
  return mat;
}

// Signboards: vertex colour background + procedural "lettering". UV.x = metres + seed*100, UV.y 0..1 (sides: -1).
export function signMaterial() {
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6 });
  mat.defines = { USE_UV: '' };
  mat.onBeforeCompile = (sh) => {
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
        float hsh(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        if (vUv.y >= 0.0) {
          float seed = floor(vUv.x / 100.0 + 0.0001);
          float u = vUv.x - seed * 100.0, v = vUv.y;
          vec3 bg = diffuseColor.rgb;
          float lum = dot(bg, vec3(0.3, 0.59, 0.11));
          vec3 fg = lum > 0.5 ? vec3(0.08, 0.08, 0.1) : vec3(1.0, 0.97, 0.9);
          if (hsh(vec2(seed, 2.0)) < 0.25 && lum < 0.5) fg = vec3(0.98, 0.82, 0.15);
          float cw = mix(0.22, 0.34, hsh(vec2(seed, 5.0)));
          float ci = floor(u / cw), cx = fract(u / cw);
          float big = step(0.5, hsh(vec2(seed, 8.0)));                // one big line or two small lines
          float r0 = mix(0.22, 0.18, big), r1 = mix(0.78, 0.48, big);
          float rows = 1.0 + (1.0 - big);
          float row = v > 0.52 ? 1.0 : 0.0;
          float vv = big > 0.5 ? (v - 0.22) / 0.56 : fract((v - 0.12) / 0.42);
          bool inRow = vv > 0.0 && vv < 1.0 && v > 0.1 && v < 0.9 && cx < 0.78 && u > 0.25;
          vec2 g = vec2(floor(cx / 0.78 * 3.0), floor(vv * 5.0));
          float bit = step(0.42, hsh(vec2(ci * 7.0 + g.x + row * 101.0, g.y + seed * 13.0)));
          float gap = step(0.84, hsh(vec2(ci + row * 57.0, seed)));
          if (inRow && bit > 0.5 && gap < 0.5) diffuseColor.rgb = fg;
          if (v < 0.05 || v > 0.95) diffuseColor.rgb = mix(bg, fg, 0.6);
          totalEmissiveRadiance += diffuseColor.rgb * night * (0.55 + 0.5 * step(0.3, hsh(vec2(seed, 11.0))));
        }`);
  };
  return mat;
}

export function waterMaterial() {
  const mat = new THREE.MeshStandardMaterial({ color: 0x3d5a4c, roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0.93 });
  mat.defines = { USE_UV: '' };
  const uniforms = { time: { value: 0 } };
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.time = uniforms.time;
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float time;')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        {
          vec2 p = vUv * 20.0;
          float a = sin(p.x * 0.9 + time * 0.9 + sin(p.y * 0.5)) + sin(p.y * 1.3 - time * 0.7 + p.x * 0.4);
          float b = cos(p.x * 1.7 - time * 1.1) * 0.5 + cos((p.x + p.y) * 2.3 + time * 1.4) * 0.3;
          vec3 pert = vec3(a * 0.06 + b * 0.04, 0.0, b * 0.06 - a * 0.03);
          normal = normalize(normal + (viewMatrix * vec4(pert, 0.0)).xyz);
        }`);
  };
  mat.userData.uniforms = uniforms;
  return mat;
}

