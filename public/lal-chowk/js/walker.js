// @ts-nocheck
// Walking, running and jumping on the packed map. No graphics in here, so it can be tested on its own.
const EYE = 1.7, RADIUS = 0.35, WALK = 4.2, RUN = 9, JUMP = 5.2, GRAVITY = 13, TURN = 1.9;

export function bytes(b64) {
  const s = atob(b64), u = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i);
  return u;
}
const heights = (b64) => Float32Array.from(new Uint16Array(bytes(b64).buffer), (v) => v / 50 - 100);

export class Ground {
  constructor(map) {
    this.half = map.half; this.edge = map.half - 60;      // stop well before the map ends
    this.n = map.n; this.size = map.maskSize;
    this.terrain = heights(map.terrain); this.walk = heights(map.walk); this.bits = bytes(map.mask);
  }
  heightAt(x, z) {
    const n = this.n, res = (2 * this.half) / (n - 1), fx = (x + this.half) / res, fz = (z + this.half) / res;
    const c = Math.min(n - 2, Math.max(0, Math.floor(fx))), r = Math.min(n - 2, Math.max(0, Math.floor(fz)));
    const tx = Math.min(1, Math.max(0, fx - c)), tz = Math.min(1, Math.max(0, fz - r)), h = this.walk, k = r * n + c;
    return (h[k] * (1 - tx) + h[k + 1] * tx) * (1 - tz) + (h[k + n] * (1 - tx) + h[k + n + 1] * tx) * tz;
  }
  blocked(x, z) {
    if (Math.abs(x) > this.edge || Math.abs(z) > this.edge) return true;
    const S = this.size, k = Math.floor(((z + this.half) / (2 * this.half)) * S) * S + Math.floor(((x + this.half) / (2 * this.half)) * S);
    return ((this.bits[k >> 3] >> (7 - (k & 7))) & 1) === 1;
  }
  free(x, z) {
    if (this.blocked(x, z)) return false;
    for (let a = 0; a < 8; a++) if (this.blocked(x + Math.cos(a * 0.7854) * RADIUS, z + Math.sin(a * 0.7854) * RADIUS)) return false;
    return true;
  }
}

export class Walker {
  constructor(ground, spawn, lookAt) {
    this.g = ground; this.vy = 0; this.air = false; this.pitch = 0.16;
    let x = spawn.x, z = spawn.z;
    for (let r = 0, a = 0; r < 80 && !ground.free(x, z); r += 0.25, a += 0.6) { x = spawn.x + Math.cos(a) * r; z = spawn.z + Math.sin(a) * r; }
    this.x = x; this.z = z; this.y = ground.heightAt(x, z);
    this.yaw = Math.atan2(-(lookAt.x - x), -(lookAt.z - z));   // yaw 0 looks along -z (north)
  }
  get atEdge() { return Math.max(Math.abs(this.x), Math.abs(this.z)) > this.g.edge - 1.2; }
  get eye() { return this.y + EYE; }
  look(dx, dy) {
    this.yaw -= dx;
    this.pitch = Math.max(-1.2, Math.min(1.35, this.pitch - dy));
  }
  // input: forward -1..1, side -1..1, turn -1..1, run, jump
  step(input, dt) {
    this.yaw -= (input.turn || 0) * TURN * dt;
    let f = input.forward || 0, s = input.side || 0;
    const len = Math.hypot(f, s);
    if (len > 1) { f /= len; s /= len; }
    if (len > 0.05) {
      const v = (input.run ? RUN : WALK) * dt, sn = Math.sin(this.yaw), cs = Math.cos(this.yaw);
      const mx = (-sn * f + cs * s) * v, mz = (-cs * f - sn * s) * v, parts = Math.ceil(Math.hypot(mx, mz) / 0.25);
      for (let i = 0; i < parts; i++) {                 // small steps, so a slow phone can't walk through a wall
        const dx = mx / parts, dz = mz / parts;
        if (this.g.free(this.x + dx, this.z + dz)) { this.x += dx; this.z += dz; }
        else if (this.g.free(this.x + dx, this.z)) this.x += dx;      // slide along the wall
        else if (this.g.free(this.x, this.z + dz)) this.z += dz;
      }
    }
    const floor = this.g.heightAt(this.x, this.z);
    if (input.jump && !this.air) { this.vy = JUMP; this.air = true; }
    if (this.air) {
      this.y += this.vy * dt; this.vy -= GRAVITY * dt;
      if (this.y <= floor && this.vy < 0) { this.y = floor; this.vy = 0; this.air = false; }
    } else this.y += (floor - this.y) * Math.min(1, dt * 12);
  }
}
