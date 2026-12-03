// ===== background: prerendered layers + destructible buildings + crack decals =====
import { TAU, clamp, lerp, rng, rg, lg, glow, add, sub, mul, norm, sstep } from './core.js';
import { shade, path } from './v5.js';
export const HZW = -260; // world y of horizon
export function mk(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
export function soft(src, f) { let c = src; let w = src.width, h = src.height; while (f > 1) { w = Math.max(1, w >> 1); h = Math.max(1, h >> 1); const d = mk(w, h); const x = d.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, w, h); c = d; f /= 2; } return c; }
let SKY, FAR, MID, GRAIN, GTEX;
export const BUILD = [];
export const DECALS = [];
const SKY_H = 2700, SKY_W = 1500, SKY_HZ = 2600;
function makeSky() {
  SKY = mk(SKY_W, SKY_H); const ctx = SKY.getContext('2d');
  ctx.fillStyle = lg(ctx, 0, 0, 0, SKY_HZ, [[0, '#020309'], [0.45, '#05060f'], [0.66, '#0d1128'], [0.85, '#2a1e3a'], [0.95, '#6b2d2a'], [1, '#c4562a']]); ctx.fillRect(0, 0, SKY_W, SKY_H);
  ctx.save(); ctx.globalCompositeOperation = 'soft-light';
  ctx.fillStyle = lg(ctx, 0, 0, SKY_W, 0, [[0, 'rgba(255,120,40,.55)'], [0.5, 'rgba(0,0,0,0)'], [1, 'rgba(40,120,255,.6)']]); ctx.fillRect(0, 0, SKY_W, SKY_H); ctx.restore();
  const R = rng(7);
  for (let i = 0; i < 700; i++) { const x = R() * SKY_W, y = R() * SKY_HZ * 0.8, a = R() * 0.8 * (1 - y / (SKY_HZ * 0.85)); ctx.fillStyle = `rgba(255,255,255,${a})`; const s = R() < 0.08 ? 2.4 : 1.2; ctx.fillRect(x, y, s, s); }
  // moon
  const mx = SKY_W / 2 + 20, my = SKY_HZ - 800, mr = 150;
  glow(ctx, mx, my, mr * 3.2, '180,195,255', 0.35);
  ctx.save(); ctx.beginPath(); ctx.arc(mx, my, mr, 0, TAU); ctx.fillStyle = rg(ctx, mx - 40, my - 50, 10, mr * 1.1, [[0, '#ffffff'], [0.7, '#f0f0f6'], [1, '#c8cce0']]); ctx.fill(); ctx.clip();
  const R2 = rng(3); for (let i = 0; i < 22; i++) { const x = mx + (R2() - 0.5) * mr * 1.8, y = my + (R2() - 0.5) * mr * 1.8, r = 6 + R2() * 26; ctx.fillStyle = `rgba(120,125,150,${0.12 + R2() * 0.18})`; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); }
  ctx.fillStyle = rg(ctx, mx + 70, my + 60, mr * 0.4, mr * 1.3, [[0, 'rgba(30,20,60,0)'], [1, 'rgba(30,20,60,.35)']]); ctx.fillRect(mx - mr, my - mr, 2 * mr, 2 * mr); ctx.restore();
  const R3 = rng(11);
  for (let i = 0; i < 22; i++) { const y = SKY_HZ - 740 + R3() * 520, x = R3() * SKY_W, rw = 260 + R3() * 380, rh = 30 + R3() * 50; ctx.save(); ctx.translate(x, y); ctx.scale(1, rh / rw); ctx.fillStyle = rg(ctx, 0, 0, 0, rw, [[0, `rgba(${R3() < 0.5 ? '40,30,50' : '70,40,40'},${0.25 + R3() * 0.25})`], [1, 'rgba(0,0,0,0)']]); ctx.beginPath(); ctx.arc(0, 0, rw, 0, TAU); ctx.fill(); ctx.restore(); }
  // cloud deck high up (the serious punch will clear a hole in it)
  for (let i = 0; i < 40; i++) { const y = 500 + R3() * 500, x = R3() * SKY_W, rw = 200 + R3() * 300, rh = 40 + R3() * 50; ctx.save(); ctx.translate(x, y); ctx.scale(1, rh / rw); ctx.fillStyle = rg(ctx, 0, 0, 0, rw, [[0, `rgba(60,60,90,${0.35 + R3() * 0.25})`], [1, 'rgba(0,0,0,0)']]); ctx.beginPath(); ctx.arc(0, 0, rw, 0, TAU); ctx.fill(); ctx.restore(); }
}
function skylineTo(ctx, seed, W, base, hmin, hmax, col, winA, fireA) {
  const R = rng(seed); let x = -20;
  while (x < W + 20) {
    const w = 50 + R() * 110, h = hmin + R() * (hmax - hmin), top = base - h;
    ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x, base); ctx.lineTo(x, top + (R() < 0.5 ? 0 : 20));
    const nb = 2 + (R() * 4 | 0); for (let k = 1; k <= nb; k++) ctx.lineTo(x + w * k / (nb + 1), top + (R() < 0.6 ? R() * h * 0.25 : -R() * 12));
    ctx.lineTo(x + w, top + R() * 30); ctx.lineTo(x + w, base); ctx.closePath(); ctx.fill();
    if (winA > 0) for (let yy = top + 30; yy < base - 20; yy += 22) for (let xx = x + 10; xx < x + w - 12; xx += 18) if (R() < 0.13) { ctx.fillStyle = `rgba(255,${170 + R() * 60 | 0},90,${winA * (0.4 + R() * 0.6)})`; ctx.fillRect(xx, yy, 7, 10); }
    if (fireA > 0 && R() < 0.35) glow(ctx, x + w / 2, top + 10, 90 + R() * 80, '255,110,30', fireA);
    x += w - 6;
  }
}
function makeFar() {
  FAR = mk(4200, 700); const c = FAR.getContext('2d');
  skylineTo(c, 2, 4200, 700, 160, 440, '#1a1426', 0.15, 0.12);
  c.fillStyle = lg(c, 0, 300, 0, 700, [[0, 'rgba(160,70,50,0)'], [1, 'rgba(160,70,50,.35)']]); c.fillRect(0, 300, 4200, 400);
}
// near destructible buildings (parallax layer 0.5)
function makeBuilding(seed, w, h, ruined) {
  const pad = 40; const C = mk(w + pad * 2, h + pad); const c = C.getContext('2d'); const R = rng(seed);
  const base = h + pad; c.translate(pad, 0);
  const top = pad;
  const col = '#120d1a';
  c.fillStyle = col; c.beginPath(); c.moveTo(0, base);
  if (!ruined) { c.lineTo(0, top); c.lineTo(w * 0.3, top); c.lineTo(w * 0.3, top - 18); c.lineTo(w * 0.42, top - 18); c.lineTo(w * 0.42, top); c.lineTo(w, top); }
  else { const rt = top + h * 0.55; let xx = 0; c.lineTo(0, rt + R() * 60); while (xx < w) { xx += 12 + R() * 26; c.lineTo(Math.min(w, xx), rt + (R() - 0.3) * 120); } }
  c.lineTo(w, base); c.closePath(); c.fill();
  c.save(); c.clip();
  c.fillStyle = lg(c, 0, 0, w, 0, [[0, 'rgba(255,120,60,.12)'], [0.5, 'rgba(0,0,0,0)'], [1, 'rgba(70,140,255,.12)']]); c.fillRect(0, 0, w, base);
  for (let yy = top + 26; yy < base - 20; yy += 26) for (let xx = 10; xx < w - 14; xx += 20) { const r = R(); if (r < 0.18) { c.fillStyle = `rgba(255,${170 + R() * 60 | 0},90,${0.35 + R() * 0.5})`; c.fillRect(xx, yy, 9, 13); } else if (r < 0.5) { c.fillStyle = 'rgba(40,50,80,.55)'; c.fillRect(xx, yy, 9, 13); } }
  if (ruined) { for (let i = 0; i < 6; i++) glow(c, R() * w, top + h * 0.55 + R() * 120, 60 + R() * 70, '255,110,30', 0.5); c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(0, 0, w, base); }
  c.restore();
  c.strokeStyle = 'rgba(255,160,90,.35)'; c.lineWidth = 2; c.strokeRect(0.5, top, 1, h);
  return C;
}
function makeMid() {
  const R = rng(55); let x = -2600;
  while (x < 3600) {
    const w = 110 + R() * 150, h = 300 + R() * 420, seed = (R() * 1e6) | 0;
    BUILD.push({ x, w, h, intact: makeBuilding(seed, w, h, false), ruin: makeBuilding(seed, w, h, true), td: 1e9, seed });
    x += w + 10 + R() * 40;
  }
}
// crack decal (world, on ground). Rendered once.
function crackTree(R, p, ang, L, w, depth, out) {
  const pts = [p]; let cur = p, a = ang; const n = 5 + (R() * 4 | 0);
  for (let i = 0; i < n; i++) { a += (R() - 0.5) * 0.55; const sl = L / n * (0.6 + R() * 0.8); cur = add(cur, [Math.cos(a) * sl, Math.sin(a) * sl * 0.32]); pts.push(cur); }
  out.push({ pts, w });
  if (depth > 0) for (let i = 1; i < pts.length - 1; i++) if (R() < 0.3) crackTree(R, pts[i], a + (R() < 0.5 ? -1 : 1) * (0.5 + R() * 0.9), L * 0.45, w * 0.55, depth - 1, out);
}
export function addDecal(x, t0, size, seed, opt = {}) {
  const S = Math.ceil(size * 2.4), C = mk(S, Math.ceil(S * 0.5)); const c = C.getContext('2d'); const c0 = [S / 2, S / 4];
  const R = rng(seed), out = [];
  const arms = opt.arms ?? 7; const dir = opt.dir;
  for (let k = 0; k < arms; k++) { const a = dir != null ? dir + (R() - 0.5) * 0.7 : k / arms * TAU + R() * 0.5; crackTree(R, c0, a, size * (0.55 + R() * 0.45), size * 0.03 + 4, 1, out); }
  if (opt.crater) { c.save(); c.translate(c0[0], c0[1]); c.scale(1, 0.3); c.fillStyle = rg(c, 0, 0, 0, size * 0.45, [[0, 'rgba(0,0,0,.7)'], [0.6, 'rgba(0,0,0,.35)'], [1, 'rgba(0,0,0,0)']]); c.beginPath(); c.arc(0, 0, size * 0.45, 0, TAU); c.fill(); c.restore(); }
  for (const q of out) {
    const P = q.pts; const ws = P.map((_, i) => q.w * (1 - i / P.length) + 1.2);
    const A = [], B = []; for (let i = 0; i < P.length; i++) { const d = norm(sub(P[Math.min(i + 1, P.length - 1)], P[Math.max(i - 1, 0)])); const n = [-d[1], d[0]]; A.push(add(P[i], mul(n, ws[i]))); B.push(sub(P[i], mul(n, ws[i]))); }
    const poly = [...A, ...B.reverse()];
    c.fillStyle = opt.lip || 'rgba(255,160,90,.6)'; path(c, poly, 0, -3); c.fill(); c.fillStyle = '#030205'; path(c, poly); c.fill();
    c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = opt.glow || 'rgba(255,110,40,.4)'; c.lineWidth = Math.max(1, q.w * 0.25); c.beginPath(); c.moveTo(P[0][0], P[0][1]); for (const p of P) c.lineTo(p[0], p[1]); c.stroke(); c.restore();
  }
  DECALS.push({ x, t0, C, size, grow: opt.grow ?? 0.25 });
}
export function initBG() {
  makeSky(); makeFar(); makeMid();
  GRAIN = mk(256, 256); const g = GRAIN.getContext('2d'); const id = g.createImageData(256, 256); const R = rng(99);
  for (let i = 0; i < id.data.length; i += 4) { const v = R() * 255; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 22; } g.putImageData(id, 0, 0);
  GTEX = mk(512, 256); const gt = GTEX.getContext('2d'); gt.fillStyle = '#16121c'; gt.fillRect(0, 0, 512, 256); const R2 = rng(5);
  for (let i = 0; i < 3500; i++) { gt.fillStyle = `rgba(${R2() < 0.5 ? '255,255,255' : '0,0,0'},${0.05 + R2() * 0.08})`; gt.fillRect(R2() * 512, R2() * 256, 1 + R2() * 2.5, 1 + R2()); }
}
export function grainTile() { return GRAIN; }
// ---- per-frame draw ----
// cam: {x,y,z}; toS(world)->screen
export function drawSky(ctx, cam, hzS, s, opt = {}) {
  const dx = 540 - SKY_W / 2 - cam.x * 0.03; const dy = hzS - SKY_HZ;
  ctx.drawImage(SKY, dx, dy);
  if (dy > 0) { ctx.fillStyle = '#020309'; ctx.fillRect(0, 0, 1080, dy + 1); }
  if (opt.cloudHole > 0) { // punched hole in the clouds -> clear starry sky + light shaft
    const hx = 540 + 260 - cam.x * 0.03, hy = hzS - 1700; const r = opt.cloudHole * 700;
    ctx.save(); ctx.translate(hx, hy); ctx.scale(1, 0.32); ctx.fillStyle = rg(ctx, 0, 0, r * 0.6, r, [[0, 'rgba(2,3,9,1)'], [1, 'rgba(2,3,9,0)']]); ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill();
    ctx.restore();
  }
}
export function drawFar(ctx, cam, hzS, sk) {
  const w = 4200 * sk, h = 700 * sk; const dx = 540 - w / 2 - cam.x * 0.15 * sk; ctx.drawImage(FAR, dx, hzS - h + 8 * sk, w, h);
}
export function drawMid(ctx, cam, hzS, sk, s, toS) {
  const par = 0.45;
  for (const b of BUILD) {
    const sx = 540 + (b.x - cam.x * par) * sk * 0.9; const w = b.w * sk * 0.9; if (sx + w < -60 || sx > 1140) continue;
    const img = s >= b.td ? b.ruin : b.intact; const scale = sk * 0.9;
    let jy = 0, jx = 0; const age = s - b.td;
    if (age > 0 && age < 0.4) { jx = Math.sin(age * 90) * 10 * (1 - age / 0.4); }
    ctx.drawImage(img, sx - 40 * scale + jx, hzS - (b.h + 40) * scale + 6 * sk + jy, img.width * scale, img.height * scale);
    b._sx = sx + w / 2; b._sy = hzS - b.h * scale * 0.6; b._sc = scale;
  }
}
export function drawGround(ctx, cam, toS, z, s) {
  const a = toS([cam.x - 2400 / z, HZW]), b = toS([cam.x + 2400 / z, 1200]);
  ctx.fillStyle = lg(ctx, 0, a[1], 0, b[1], [[0, '#2a1c22'], [0.06, '#1b1520'], [0.4, '#121019'], [1, '#08070c']]); ctx.fillRect(0, a[1], 1080, b[1] - a[1]);
  ctx.save(); ctx.globalAlpha = 0.9; ctx.beginPath(); ctx.rect(0, a[1], 1080, b[1] - a[1]); ctx.clip();
  const pat = ctx.createPattern(GTEX, 'repeat'); const m = new DOMMatrix().translateSelf(a[0], a[1]).scaleSelf(z, z * 0.6); pat.setTransform(m); ctx.fillStyle = pat; ctx.globalCompositeOperation = 'overlay'; ctx.fillRect(0, a[1], 1080, b[1] - a[1]); ctx.restore();
  // horizon haze
  ctx.fillStyle = lg(ctx, 0, a[1] - 40, 0, a[1] + 120, [[0, 'rgba(255,110,40,0)'], [0.35, 'rgba(255,120,50,.3)'], [1, 'rgba(255,120,50,0)']]); ctx.fillRect(0, a[1] - 40, 1080, 160);
  // road dashes in perspective-ish world space
  ctx.save(); ctx.fillStyle = 'rgba(230,200,120,.35)';
  for (let i = -12; i < 12; i++) { const x0 = i * 260; const p = toS([x0, 120]), q = toS([x0 + 140, 120]); if (q[0] < -50 || p[0] > 1130) continue; ctx.fillRect(p[0], p[1], q[0] - p[0], Math.max(2, 10 * z)); }
  ctx.restore();
  for (const d of DECALS) {
    if (s < d.t0) continue; const g = clamp((s - d.t0) / d.grow, 0, 1); const e = 1 - Math.pow(1 - g, 3);
    const p = toS([d.x, 0]); const w = d.C.width * z, h = d.C.height * z;
    if (p[0] + w / 2 < -20 || p[0] - w / 2 > 1100) continue;
    ctx.save(); ctx.beginPath(); ctx.ellipse(p[0], p[1], w / 2 * e + 1, h / 2 * e + 1, 0, 0, TAU); ctx.clip(); ctx.drawImage(d.C, p[0] - w / 2, p[1] - h / 2, w, h); ctx.restore();
  }
}
