import { TAU, clamp, lerp, rng, rg, lg, glow, add, sub, mul, norm, len, sstep, hash, noise1, EASE } from './core.js';
import { shade, INK } from './v5.js';
import { mk, soft, grainTile } from './bg5.js';
const W = 1080, H = 1920;
const eo = t => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
// ground shock ring (flattened) or air ring
export function shock(ctx, p, age, R, col = '255,230,200', flat = 0.3, dur = 0.45, w = 26) {
  if (age < 0 || age > dur) return; const u = age / dur, r = R * eo(u), a = (1 - u);
  ctx.save(); ctx.translate(p[0], p[1]); ctx.scale(1, flat); ctx.globalCompositeOperation = 'lighter';
  ctx.strokeStyle = `rgba(${col},${a * 0.9})`; ctx.lineWidth = w * (1 - u * 0.7) / Math.max(flat, 0.3); ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke();
  ctx.strokeStyle = `rgba(255,255,255,${a})`; ctx.lineWidth = w * 0.25 / Math.max(flat, 0.3); ctx.stroke();
  ctx.restore();
}
// infinity ripples at a point (blue concentric distortion + hex shimmer)
export function ripple(ctx, p, t, a = 1, R = 120) {
  if (a <= 0) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  glow(ctx, p[0], p[1], R * 1.6, '80,170,255', 0.35 * a);
  for (let i = 0; i < 4; i++) { const u = ((t * 2.2 + i / 4) % 1); const r = R * (0.25 + u * 1.1);
    ctx.strokeStyle = `rgba(150,220,255,${a * (1 - u) * 0.85})`; ctx.lineWidth = 6 * (1 - u) + 1.5; ctx.beginPath();
    for (let k = 0; k <= 6; k++) { const an = k / 6 * TAU + u * 0.6; const rr = r * (1 + 0.06 * Math.sin(k * 3 + t * 9)); const x = p[0] + Math.cos(an) * rr, y = p[1] + Math.sin(an) * rr; k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
    ctx.stroke(); }
  ctx.fillStyle = `rgba(230,250,255,${0.85 * a})`; ctx.beginPath(); ctx.arc(p[0], p[1], 10 + 4 * Math.sin(t * 40), 0, TAU); ctx.fill();
  ctx.restore();
}
// Infinity dome around a body
export function field(ctx, c, rx, ry, t, a) {
  if (a <= 0) return; ctx.save(); ctx.globalCompositeOperation = 'lighter';
  ctx.translate(c[0], c[1]);
  ctx.strokeStyle = `rgba(120,200,255,${0.18 * a})`; ctx.lineWidth = 3;
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(0, 0, rx * (1 + i * 0.03 + 0.01 * Math.sin(t * 3 + i)), ry * (1 + i * 0.03), 0, 0, TAU); ctx.stroke(); }
  ctx.fillStyle = rg(ctx, 0, 0, rx * 0.7, rx * 1.05, [[0, 'rgba(60,140,255,0)'], [1, `rgba(90,180,255,${0.12 * a})`]]); ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, TAU); ctx.fill();
  ctx.restore();
}
// motion smear: tapered streak from a to b
export function smear(ctx, a, b, w, col = '255,240,220', alpha = 0.8) {
  const d = sub(b, a), L = len(d); if (L < 4) return; const n = mul([-d[1] / L, d[0] / L], w);
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = lg(ctx, a[0], a[1], b[0], b[1], [[0, `rgba(${col},0)`], [0.7, `rgba(${col},${alpha * 0.5})`], [1, `rgba(${col},${alpha})`]]);
  ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0] + n[0], b[1] + n[1]); ctx.lineTo(b[0] - n[0], b[1] - n[1]); ctx.closePath(); ctx.fill();
  ctx.restore();
}
// radial speed lines (screen space, anime focus lines)
export function speedLines(ctx, cx, cy, t, a = 1, col = '255,255,255', inner = 260, n = 90) {
  if (a <= 0) return; const R = rng(Math.floor(t * 30) * 13 + 7);
  ctx.save(); ctx.fillStyle = `rgba(${col},${0.55 * a})`;
  for (let i = 0; i < n; i++) { const an = R() * TAU, r0 = inner + R() * 260, w = 2 + R() * 9; const r1 = 1600;
    const c = Math.cos(an), s = Math.sin(an); const px = -s, py = c;
    ctx.beginPath(); ctx.moveTo(cx + c * r0, cy + s * r0); ctx.lineTo(cx + c * r1 + px * w, cy + s * r1 + py * w); ctx.lineTo(cx + c * r1 - px * w, cy + s * r1 - py * w); ctx.closePath(); ctx.fill(); }
  ctx.restore();
}
// horizontal motion lines (for dashes / pans)
export function dashLines(ctx, t, a = 1, dir = 1, col = '255,255,255') {
  if (a <= 0) return; const R = rng(Math.floor(t * 30) * 7 + 3); ctx.save(); ctx.globalAlpha = a;
  for (let i = 0; i < 40; i++) { const y = R() * H, x = R() * W, l = 200 + R() * 600, w = 1 + R() * 4; ctx.fillStyle = `rgba(${col},${0.3 + R() * 0.4})`; ctx.fillRect(x - l / 2, y, l, w); }
  ctx.restore();
}
export function invert(ctx, a = 1) { ctx.save(); ctx.globalCompositeOperation = 'difference'; ctx.fillStyle = `rgba(255,255,255,${a})`; ctx.fillRect(0, 0, W, H); ctx.restore(); }
export function flash(ctx, a, col = '255,255,255') { if (a <= 0) return; ctx.fillStyle = `rgba(${col},${clamp(a, 0, 1)})`; ctx.fillRect(0, 0, W, H); }
// dust puffs (world coords inside camera transform)
export function dust(ctx, p, age, seed, n = 10, S = 1, dur = 1.4, col = [120, 100, 100], dir = 0) {
  if (age < 0 || age > dur) return; const R = rng(seed); const u = age / dur;
  for (let i = 0; i < n; i++) { const an = Math.PI + R() * Math.PI + dir; const sp = (120 + R() * 380) * S; const r = (30 + R() * 50) * S * (0.6 + eo(u) * 1.6);
    const x = p[0] + Math.cos(an) * sp * eo(u) * (dir ? 1.4 : 1), y = p[1] + Math.sin(an) * sp * eo(u) * 0.35 - 30 * S * u;
    const a = (1 - u) * 0.45 * (0.5 + R() * 0.5);
    ctx.fillStyle = rg(ctx, x, y, 0, r, [[0, `rgba(${col[0]},${col[1]},${col[2]},${a})`], [1, `rgba(${col[0]},${col[1]},${col[2]},0)`]]); ctx.fillRect(x - r, y - r, 2 * r, 2 * r); }
}
const DL = { key: [-0.7, -0.7], keyC: 'rgba(255,150,80,.7)', rimB: [0.8, -0.5], rimBC: 'rgba(120,200,255,.8)' };
// rock debris, ballistic (world coords)
export function debris(ctx, p, age, seed, n = 12, S = 1, vy = -900, spread = 1, dur = 1.6, vx0 = 0) {
  if (age < 0 || age > dur) return; const R = rng(seed);
  for (let i = 0; i < n; i++) { const an = -Math.PI / 2 + (R() - 0.5) * 2.4 * spread; const sp = (0.4 + R() * 0.8);
    const vx = Math.cos(an) * 700 * sp * S + vx0, v0 = (Math.sin(an) * 300 + vy * (0.5 + R() * 0.7)) * S;
    const x = p[0] + vx * age, y = p[1] + v0 * age + 1600 * S * age * age; if (y > p[1] + 40 && age > 0.15) continue;
    const s = (8 + R() * 24) * S, rot = R() * 6 + age * (R() - 0.5) * 14; const P = [];
    const m = 5; for (let k = 0; k < m; k++) { const b = k / m * TAU + rot; const rr = s * (0.7 + hash(i * 9 + k) * 0.5); P.push([x + Math.cos(b) * rr, y + Math.sin(b) * rr]); }
    shade(ctx, P, { base: '#3a3240', shade: '#17121b', size: s, ink: 2.2, rimW: 2 }, DL);
  }
}
export function floatRocks(ctx, c, t, a, seed, n = 14, rad = 380, lift = 1) {
  if (a <= 0) return; const R = rng(seed);
  for (let i = 0; i < n; i++) { const an = R() * TAU, d = rad * (0.4 + R() * 0.7); const bob = Math.sin(t * (1 + R()) + i) * 14;
    const x = c[0] + Math.cos(an) * d, y = c[1] + Math.sin(an) * d * 0.5 - (140 + R() * 300) * lift * a + bob; const s = 6 + R() * 18;
    const P = []; for (let k = 0; k < 5; k++) { const b = k / 5 * TAU + R() + t * 0.3; P.push([x + Math.cos(b) * s, y + Math.sin(b) * s]); }
    ctx.globalAlpha = a; shade(ctx, P, { base: '#3a3240', shade: '#17121b', size: s, ink: 2, rimW: 2 }, DL); ctx.globalAlpha = 1; }
}
// energy orbs (v5.2: volumetric, filaments, lightning, motes, lens streak)
export function bolt(ctx, x0, y0, x1, y1, seed, w = 4, col = '255,40,40', inner = '255,240,240', jag = 0.25) {
  const R = rng(seed), n = 10, pts = [[x0, y0]]; const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
  for (let i = 1; i < n; i++) { const u = i / n, o = (R() - 0.5) * L * jag; pts.push([x0 + dx * u + nx * o, y0 + dy * u + ny * o]); } pts.push([x1, y1]);
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const [lw, c] of [[w * 3.2, `rgba(${col},.3)`], [w, `rgba(${col},1)`], [w * 0.35, `rgba(${inner},1)`]]) { ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); }
  ctx.restore(); return pts;
}
const OC = { blue: ['30,110,255', '120,210,255', '#f2fcff', -1], red: ['255,30,20', '255,140,90', '#fff6ee', 1], purple: ['140,30,255', '225,140,255', '#ffffff', 1] };
export function orb(ctx, p, r, kind, t, a = 1) {
  if (r <= 0 || a <= 0) return; const C = OC[kind]; const dir = C[3]; const [x, y] = p;
  ctx.save(); ctx.globalAlpha = a; ctx.globalCompositeOperation = 'lighter';
  // volumetric halo (layered)
  glow(ctx, x, y, r * 5.5, C[0], 0.22); glow(ctx, x, y, r * 3.2, C[0], 0.45); glow(ctx, x, y, r * 1.7, C[1], 0.7);
  // light rays
  const RR = rng(kind.length * 7 + Math.floor(t * 12));
  for (let i = 0; i < 14; i++) { const an = i / 14 * TAU + t * 0.4 * dir + RR() * 0.2, L = r * (2.2 + RR() * 2.6), w = r * (0.05 + RR() * 0.1);
    ctx.fillStyle = lg(ctx, x, y, x + Math.cos(an) * L, y + Math.sin(an) * L, [[0, `rgba(${C[1]},.35)`], [1, `rgba(${C[1]},0)`]]);
    ctx.beginPath(); ctx.moveTo(x + Math.cos(an + 1.57) * w, y + Math.sin(an + 1.57) * w); ctx.lineTo(x + Math.cos(an) * L, y + Math.sin(an) * L); ctx.lineTo(x - Math.cos(an + 1.57) * w, y - Math.sin(an + 1.57) * w); ctx.fill(); }
  // spiral filaments
  ctx.lineCap = 'round';
  for (let i = 0; i < 9; i++) { const ph = t * 4.5 * dir + i * TAU / 9; ctx.beginPath();
    for (let k = 0; k <= 26; k++) { const u = k / 26, rr = r * (1.9 - 1.45 * u), an = ph + u * 3.4 * dir; const px = x + Math.cos(an) * rr, py = y + Math.sin(an) * rr * 0.92; k ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
    ctx.strokeStyle = `rgba(${C[1]},${0.55})`; ctx.lineWidth = Math.max(1.5, r * 0.045); ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = Math.max(0.8, r * 0.015); ctx.stroke(); }
  // motes (blue: in-flow, red: out-flow)
  for (let i = 0; i < 46; i++) { const ph = (t * (0.9 + hash(i) * 1.2) + hash(i + 3)) % 1, an = hash(i + 7) * TAU + t * 0.6 * dir; const u = dir < 0 ? 1 - ph : ph; const rr = r * (0.7 + u * 3.0);
    const px = x + Math.cos(an) * rr, py = y + Math.sin(an) * rr; const al = Math.sin(ph * Math.PI);
    ctx.fillStyle = `rgba(${C[1]},${al})`; ctx.beginPath(); ctx.arc(px, py, Math.max(1.5, r * 0.035) * (1 + hash(i + 9)), 0, TAU); ctx.fill(); }
  // crackling lightning
  for (let i = 0; i < 4; i++) { const sd = i * 31 + Math.floor(t * 18); if (hash(sd) < 0.35) continue; const an = hash(sd + 1) * TAU, L = r * (1.3 + hash(sd + 2) * 1.6);
    bolt(ctx, x + Math.cos(an) * r * 0.5, y + Math.sin(an) * r * 0.5, x + Math.cos(an + 0.4) * L, y + Math.sin(an + 0.4) * L, sd, Math.max(1.5, r * 0.035), C[0], '255,255,255', 0.35); }
  // anamorphic streak
  ctx.fillStyle = lg(ctx, x - r * 6, y, x + r * 6, y, [[0, `rgba(${C[1]},0)`], [0.5, `rgba(${C[1]},.55)`], [1, `rgba(${C[1]},0)`]]); ctx.fillRect(x - r * 6, y - r * 0.05, r * 12, r * 0.1);
  // body + hot core
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = rg(ctx, x, y, 0, r * 0.75, [[0, C[2]], [0.35, C[2]], [0.7, `rgba(${C[1]},1)`], [1, `rgba(${C[0]},0)`]]); ctx.beginPath(); ctx.arc(x, y, r * 0.75, 0, TAU); ctx.fill();
  if (kind === 'purple') { ctx.fillStyle = rg(ctx, x, y, 0, r * 0.42, [[0, 'rgba(5,0,15,1)'], [0.8, 'rgba(30,0,60,.95)'], [1, 'rgba(120,40,255,0)']]); ctx.beginPath(); ctx.arc(x, y, r * 0.42, 0, TAU); ctx.fill();
    ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = '#fff'; ctx.lineWidth = r * 0.035; ctx.beginPath(); ctx.arc(x, y, r * 0.42, 0, TAU); ctx.stroke();
    // twin interference rings (blue + red)
    for (const [c, d] of [['80,170,255', 1], ['255,70,60', -1]]) { ctx.strokeStyle = `rgba(${c},.8)`; ctx.lineWidth = r * 0.04; ctx.beginPath(); ctx.ellipse(x, y, r * 1.15, r * 0.35, t * 2 * d, 0, TAU); ctx.stroke(); } }
  ctx.restore();
}
// impact star + sparks (cinematic clash)
export function impact(ctx, x, y, age, s = 1, rgb = '255,255,255', seed = 1) {
  if (age < 0 || age > 0.5) return; const u = clamp(age / 0.5, 0, 1);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(ctx, x, y, 260 * s * (0.6 + u), rgb, (1 - u) * 0.95);
  const R = rng(seed); ctx.fillStyle = `rgba(255,255,255,${1 - u})`;
  for (let i = 0; i < 14; i++) { const a = i / 14 * TAU + R() * 0.3, L = (90 + R() * 220) * s * (0.5 + EASE.o(u)), w = (8 + R() * 12) * s * (1 - u);
    ctx.beginPath(); ctx.moveTo(x + Math.cos(a + 1.57) * w, y + Math.sin(a + 1.57) * w); ctx.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L); ctx.lineTo(x - Math.cos(a + 1.57) * w, y - Math.sin(a + 1.57) * w); ctx.fill(); }
  ctx.strokeStyle = `rgba(${rgb},${1 - u})`; ctx.lineWidth = 12 * s * (1 - u); ctx.beginPath(); ctx.arc(x, y, (30 + 300 * EASE.o(u)) * s, 0, TAU); ctx.stroke();
  ctx.restore();
  if (u < 0.2) { ctx.fillStyle = `rgba(255,255,255,${0.8 * (1 - u * 5)})`; ctx.beginPath(); ctx.arc(x, y, 40 * s, 0, TAU); ctx.fill(); }
}
export function sparks(ctx, x, y, age, n = 30, seed = 1, rgb = '255,220,160', spd = 900, g = 900, s = 1) {
  if (age < 0 || age > 1.2) return; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) { const a = hash(seed * 11 + i) * TAU, v = spd * (0.3 + hash(seed + i * 3) * 0.9) * s, life = 0.4 + hash(i + seed * 5) * 0.7; if (age > life) continue;
    const tt = age, px = x + Math.cos(a) * v * tt, py = y + Math.sin(a) * v * tt + g * tt * tt, al = 1 - tt / life;
    ctx.strokeStyle = `rgba(${rgb},${al})`; ctx.lineWidth = (2 + hash(i) * 3) * s; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px - Math.cos(a) * v * 0.035, py - (Math.sin(a) * v + g * tt * 2) * 0.035); ctx.stroke(); }
  ctx.restore();
}
// manga impact frame: B/W crush of the current frame + radial ink lines + one colour accent
let MF;
export function mangaFrame(ctx, c, fr, rgb = '120,200,255') {
  if (!MF) MF = mk(W / 2, H / 2); const mx = MF.getContext('2d', { willReadFrequently: true }); mx.drawImage(ctx.canvas, 0, 0, W / 2, H / 2);
  const id = mx.getImageData(0, 0, W / 2, H / 2), d = id.data; const inv = fr % 2 === 0;
  for (let i = 0; i < d.length; i += 4) { const l = d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11; let v = l > 95 ? 255 : 0; if (inv) v = 255 - v; d[i] = d[i + 1] = d[i + 2] = v; }
  mx.putImageData(id, 0, 0); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(MF, 0, 0, W, H);
  const ink = inv ? '255,255,255' : '0,0,0';
  for (let i = 0; i < 120; i++) { const a = hash(i * 3 + fr) * TAU, r0 = 220 + hash(i + 7 + fr) * 260, r1 = 1600, w = 2 + hash(i * 5) * 12;
    ctx.fillStyle = `rgba(${ink},${0.75})`; ctx.beginPath(); ctx.moveTo(c[0] + Math.cos(a) * r0, c[1] + Math.sin(a) * r0); ctx.lineTo(c[0] + Math.cos(a + w / r1) * r1, c[1] + Math.sin(a + w / r1) * r1); ctx.lineTo(c[0] + Math.cos(a - w / r1) * r1, c[1] + Math.sin(a - w / r1) * r1); ctx.fill(); }
  ctx.globalCompositeOperation = 'lighter'; glow(ctx, c[0], c[1], 170, rgb, 0.8); ctx.restore();
}
// cinematic light pass: darken the world away from a light, then bloom its colour
export function lightPass(ctx, c, rgb, k = 1, R = 900) {
  if (k <= 0) return; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = clamp(k, 0, 1);
  ctx.fillStyle = rg(ctx, c[0], c[1], R * 0.15, R * 1.5, [[0, 'rgb(255,255,255)'], [0.5, 'rgb(150,150,170)'], [1, 'rgb(45,45,60)']]); ctx.fillRect(0, 0, W, H);
  ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, c[0], c[1], 0, R, [[0, `rgba(${rgb},.55)`], [0.4, `rgba(${rgb},.18)`], [1, `rgba(${rgb},0)`]]); ctx.fillRect(0, 0, W, H);
  ctx.restore();
}
// lines being sucked into a point (Blue)
export function suck(ctx, p, t, a, R = 700) {
  if (a <= 0) return; const rr = rng(Math.floor(t * 20) + 5); ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 40; i++) { const an = rr() * TAU, r0 = R * (0.4 + rr() * 0.6), r1 = r0 * (0.3 + rr() * 0.3);
    ctx.strokeStyle = `rgba(140,210,255,${a * (0.2 + rr() * 0.5)})`; ctx.lineWidth = 1 + rr() * 3; ctx.beginPath(); ctx.moveTo(p[0] + Math.cos(an) * r0, p[1] + Math.sin(an) * r0); ctx.lineTo(p[0] + Math.cos(an + 0.2) * r1, p[1] + Math.sin(an + 0.2) * r1); ctx.stroke(); }
  ctx.restore();
}
// shattered glass over the screen (domain / infinity break)
export function glassCracks(ctx, c, prog, seed, col = 'rgba(255,255,255,.95)', n = 14, R0 = 1400) {
  if (prog <= 0) return; const R = rng(seed); ctx.save(); ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) { let an = i / n * TAU + R() * 0.3; let p = c.slice(); const steps = 7;
    ctx.beginPath(); ctx.moveTo(p[0], p[1]);
    for (let s = 0; s < steps; s++) { if ((s + 1) / steps > prog) break; an += (R() - 0.5) * 0.5; const l = R0 / steps * (0.6 + R() * 0.8); p = [p[0] + Math.cos(an) * l, p[1] + Math.sin(an) * l]; ctx.lineTo(p[0], p[1]); }
    ctx.strokeStyle = 'rgba(0,0,0,.8)'; ctx.lineWidth = 9; ctx.stroke(); ctx.strokeStyle = col; ctx.lineWidth = 3.5; ctx.stroke(); }
  // rings
  for (let k = 1; k <= 3; k++) { if (prog < k * 0.25) break; ctx.strokeStyle = col; ctx.lineWidth = 2.5; ctx.beginPath(); const rr = k * 140; for (let j = 0; j <= n; j++) { const an = j / n * TAU; const q = rr * (0.85 + hash(j * 7 + k) * 0.3); const x = c[0] + Math.cos(an) * q, y = c[1] + Math.sin(an) * q; j ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); }
  ctx.restore();
}
// shards flying out from center (screen) - draws pieces of an image
export function shatter(ctx, img, c, age, seed, dur = 0.9) {
  if (age < 0 || age > dur) return; const R = rng(seed); const u = age / dur;
  for (let i = 0; i < 40; i++) { const an = R() * TAU, d0 = 80 + R() * 700; const cx = c[0] + Math.cos(an) * d0, cy = c[1] + Math.sin(an) * d0; const s = 60 + R() * 140;
    const dx = Math.cos(an) * (600 + R() * 900) * eo(u), dy = Math.sin(an) * (600 + R() * 900) * eo(u) + 900 * u * u;
    ctx.save(); ctx.globalAlpha = 1 - u; ctx.translate(cx + dx, cy + dy); ctx.rotate((R() - 0.5) * 6 * u); ctx.beginPath(); ctx.moveTo(-s * 0.5, -s * 0.4); ctx.lineTo(s * 0.6, -s * 0.2); ctx.lineTo(s * 0.1, s * 0.6); ctx.closePath(); ctx.clip();
    ctx.drawImage(img, -cx, -cy); ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 3; ctx.stroke(); ctx.restore(); }
}
// fonts / text
export function shout(ctx, str, x, y, size, age, opt = {}) {
  if (age < 0) return; const dur = opt.dur ?? 1.2; if (age > dur) return;
  const pop = age < 0.12 ? 1.6 - 0.6 * eo(age / 0.12) : 1; const fade = age > dur - 0.2 ? (dur - age) / 0.2 : 1;
  const jit = opt.shake ? [Math.sin(age * 90) * 4, Math.cos(age * 70) * 3] : [0, 0];
  ctx.save(); ctx.globalAlpha = clamp(fade, 0, 1); ctx.translate(x + jit[0], y + jit[1]); ctx.rotate(opt.rot || -0.04); ctx.scale(pop, pop);
  ctx.font = `${size}px MB`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round'; ctx.strokeStyle = '#000'; ctx.lineWidth = size * 0.22; ctx.strokeText(str, 0, 0);
  ctx.fillStyle = opt.col2 ? lg(ctx, 0, -size / 2, 0, size / 2, [[0, opt.col || '#fff'], [1, opt.col2]]) : (opt.col || '#fff'); ctx.fillText(str, 0, 0);
  if (opt.glow) { ctx.globalCompositeOperation = 'lighter'; ctx.shadowColor = opt.glow; ctx.shadowBlur = 30; ctx.fillText(str, 0, 0); }
  ctx.restore();
}
export function caption(ctx, str, y, age, dur = 2, size = 52, col = '#fff') { shout(ctx, str, 540, y, size, age, { dur, rot: 0, col }); }
export function embers(ctx, t, n, warmSplit = 0.55, a = 1) {
  const R = rng(44); ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) { const x0 = R() * W, y0 = R() * H, sp = 30 + R() * 90, s = 1 + R() * 3.2; const y = ((y0 - t * sp) % H + H) % H, x = x0 + Math.sin(t * (0.5 + R()) + i) * 30;
    const col = (x < W * warmSplit ? R() < 0.85 : R() < 0.35) ? '255,150,60' : '120,200,255'; glow(ctx, x, y, s * 5, col, 0.45 * a); ctx.fillStyle = `rgba(${col},${0.95 * a})`; ctx.beginPath(); ctx.arc(x, y, s * 0.7, 0, TAU); ctx.fill(); }
  ctx.restore();
}
let BL;
export function post(ctx, t, grade = 1) {
  const src = ctx.canvas; if (!BL) BL = mk(W / 8, H / 8); const bx = BL.getContext('2d', { willReadFrequently: true }); bx.clearRect(0, 0, BL.width, BL.height); bx.drawImage(src, 0, 0, W / 8, H / 8);
  const id = bx.getImageData(0, 0, BL.width, BL.height), d = id.data; for (let i = 0; i < d.length; i += 4) { const l = (d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11); const k = clamp((l - 200) / 55, 0, 1); d[i] *= k; d[i + 1] *= k; d[i + 2] *= k; } bx.putImageData(id, 0, 0);
  const bs = soft(BL, 2); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.4; ctx.drawImage(bs, 0, 0, W, H); ctx.globalAlpha = 0.15; ctx.drawImage(BL, 0, 0, W, H); ctx.restore();
  if (grade > 0) { ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.globalAlpha = grade; ctx.fillStyle = lg(ctx, 0, 0, W, 0, [[0, 'rgba(255,140,70,.35)'], [0.5, 'rgba(128,128,128,0)'], [1, 'rgba(70,140,255,.4)']]); ctx.fillRect(0, 0, W, H); ctx.restore(); }
  ctx.fillStyle = rg(ctx, W / 2, H * 0.48, H * 0.25, H * 0.75, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.66)']]); ctx.fillRect(0, 0, W, H);
  const g = grainTile(); const ox = (hash(Math.floor(t * 60)) * 256) | 0, oy = (hash(Math.floor(t * 60) + 3) * 256) | 0;
  ctx.save(); ctx.globalCompositeOperation = 'overlay'; const pat = ctx.createPattern(g, 'repeat'); pat.setTransform(new DOMMatrix().translateSelf(ox, oy)); ctx.fillStyle = pat; ctx.fillRect(0, 0, W, H); ctx.restore();
}
