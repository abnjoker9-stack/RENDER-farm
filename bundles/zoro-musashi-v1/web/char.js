import { TAU, D2R, clamp, lerp, sub, add, mul, norm, mix, len, ik, rg, lg, glow, poly, INK, noise1, EASE } from './core.js';

export const SK = { TORSO: 132, NECK: 14, HR: 62, UA: 78, FA: 72, TH: 96, SH: 92 };
// poses: hands rel. shoulder, feet rel. hip (facing right, y down)
export const POSES = {
  stance:  { lean: 8, hd: 0, hF: [78, -22], hB: [48, 0], fF: [62, 182], fB: [-58, 180] },
  stance2: { lean: 12, hd: 4, hF: [70, -10], hB: [55, -25], fF: [66, 180], fB: [-62, 181] },
  pockets: { lean: -3, hd: 4, hF: [16, 118], hB: [-12, 120], fF: [24, 186], fB: [-26, 186] },
  punch:   { lean: 20, hd: -4, hF: [150, -18], hB: [28, 12], fF: [92, 172], fB: [-80, 168] },
  cross:   { lean: 24, hd: -4, hF: [30, 8], hB: [150, -12], fF: [92, 172], fB: [-80, 168] },
  upper:   { lean: -6, hd: -14, hF: [62, -140], hB: [26, 14], fF: [56, 180], fB: [-62, 176] },
  elbow:   { lean: 22, hd: 0, hF: [70, -30], hB: [30, 10], fF: [80, 174], fB: [-76, 170] },
  hook:    { lean: 14, hd: 0, hF: [120, -50], hB: [20, 20], fF: [84, 176], fB: [-74, 172] },
  kickHi:  { lean: -28, hd: 10, hF: [40, -30], hB: [-60, 30], fF: [170, -70], fB: [-12, 186] },
  kickMid: { lean: -18, hd: 6, hF: [50, -14], hB: [-44, 30], fF: [184, 10], fB: [-16, 186] },
  knee:    { lean: 18, hd: 0, hF: [80, 20], hB: [70, 10], fF: [80, 40], fB: [-30, 186] },
  block:   { lean: 2, hd: 6, hF: [56, -62], hB: [50, -34], fF: [48, 182], fB: [-62, 180] },
  duck:    { lean: 38, hd: -8, hF: [60, 0], hB: [40, 20], fF: [96, 140], fB: [-92, 132] },
  lean:    { lean: -34, hd: 14, hF: [-20, 40], hB: [-40, 50], fF: [70, 180], fB: [-50, 182] },
  hurt:    { lean: -30, hd: 24, hF: [-60, -110], hB: [-90, -50], fF: [62, 180], fB: [-44, 182] },
  hurtAir: { lean: -50, hd: 30, hF: [-90, -100], hB: [-110, -30], fF: [90, 120], fB: [10, 170] },
  dash:    { lean: 52, hd: -12, hF: [-110, 50], hB: [-120, 20], fF: [110, 150], fB: [-124, 118] },
  crouch:  { lean: 30, hd: -4, hF: [60, 46], hB: [24, 64], fF: [92, 138], fB: [-90, 136] },
  land:    { lean: 34, hd: -10, hF: [90, 90], hB: [-60, 60], fF: [96, 120], fB: [-100, 128] },
  jump:    { lean: 10, hd: -8, hF: [60, -120], hB: [-50, 40], fF: [60, 110], fB: [-40, 150] },
  tuck:    { lean: 40, hd: 0, hF: [60, 60], hB: [40, 70], fF: [70, 70], fB: [20, 90] },
  airKick: { lean: -32, hd: 12, hF: [30, -40], hB: [-80, 0], fF: [182, -14], fB: [-40, 120] },
  sweep:   { lean: 40, hd: -6, hF: [30, 110], hB: [-70, 90], fF: [186, 60], fB: [-20, 100] },
  skid:    { lean: 38, hd: -8, hF: [30, 60], hB: [-80, 70], fF: [96, 150], fB: [-110, 130] },
  sign:    { lean: 2, hd: -2, hF: [52, -78], hB: [-6, 124], fF: [32, 186], fB: [-36, 185] },
  signN:   { lean: 4, hd: 0, hF: [60, 0], hB: [56, -6], fF: [56, 182], fB: [-56, 182] },
  palm:    { lean: 4, hd: 0, hF: [146, -8], hB: [-6, 124], fF: [44, 185], fB: [-42, 184] },
  raise:   { lean: -6, hd: -12, hF: [20, -150], hB: [-6, 124], fF: [30, 186], fB: [-32, 186] },
  twin:    { lean: 0, hd: -4, hF: [130, -40], hB: [130, 30], fF: [46, 184], fB: [-46, 184] },
  orb:     { lean: 14, hd: 2, hF: [104, 30], hB: [92, 4], fF: [70, 178], fB: [-70, 176] },
  orbRun:  { lean: 46, hd: -10, hF: [120, 20], hB: [-110, 30], fF: [110, 150], fB: [-124, 118] },
  orbUp:   { lean: -4, hd: -16, hF: [30, -150], hB: [-40, 40], fF: [56, 182], fB: [-56, 182] },
  throw:   { lean: 32, hd: -6, hF: [148, -60], hB: [-70, 40], fF: [92, 172], fB: [-94, 164] },
  roar:    { lean: -14, hd: -26, hF: [-40, 70], hB: [-60, 60], fF: [70, 180], fB: [-64, 180] },
  power:   { lean: 18, hd: -6, hF: [70, 90], hB: [30, 100], fF: [90, 170], fB: [-90, 170] },
  float:   { lean: 0, hd: 0, hF: [20, 118], hB: [-14, 120], fF: [14, 182], fB: [-18, 176] },
  floatSign:{ lean: 0, hd: -4, hF: [54, -76], hB: [-10, 120], fF: [16, 180], fB: [-16, 174] },
  frozen:  { lean: -6, hd: -16, hF: [26, 112], hB: [-14, 118], fF: [20, 184], fB: [-20, 184] },
  point:   { lean: 2, hd: 0, hF: [150, -30], hB: [-8, 120], fF: [40, 184], fB: [-40, 184] },
  wipe:    { lean: 8, hd: 8, hF: [70, -140], hB: [-10, 120], fF: [30, 186], fB: [-30, 186] },
  windup:  { lean: -14, hd: 8, hF: [-70, -10], hB: [60, -40], fF: [80, 178], fB: [-86, 170] },
  lunge:   { lean: 40, hd: -14, hF: [160, -10], hB: [-90, 40], fF: [60, 120], fB: [-120, 90] },
  airWind: { lean: -20, hd: 6, hF: [-90, -60], hB: [70, -20], fF: [60, 110], fB: [-60, 150] },
  snap:    { lean: -42, hd: 34, hF: [-40, 30], hB: [-80, 10], fF: [80, 176], fB: [-70, 180] },
  upperG:  { lean: -10, hd: -18, hF: [50, -170], hB: [-50, 40], fF: [60, 180], fB: [-80, 170] },
  flyUp:   { lean: -2, hd: -10, hF: [20, -160], hB: [-30, 90], fF: [20, 170], fB: [-20, 150] },
  tumble:  { lean: -70, hd: 30, hF: [-60, -120], hB: [-100, 20], fF: [80, 100], fB: [20, 160] },
  bow:     { lean: 6, hd: 10, hF: [30, 110], hB: [-10, 118], fF: [26, 186], fB: [-28, 186] },
};
const PF = ['lean', 'hd', 'sa', 'sb']; const PV = ['hF', 'hB', 'fF', 'fB'];
export function poseOf(p) { if (typeof p === 'string') return POSES[p]; if (Array.isArray(p)) return Object.assign({}, POSES[p[0]], p[1]); return p; }
export function blendPose(a, b, u) { const o = {}; for (const k of PF) o[k] = lerp(a[k] ?? 0, b[k] ?? 0, u); for (const k of PV) o[k] = mix(a[k], b[k], u); return o; }
// keys: {t, p, x, y(null=ground), fc, e}
export function prep(keys) { let last = { x: 0, y: null, fc: 1, p: 'stance' }; return keys.map(k => { const o = Object.assign({}, last, k); o.P = poseOf(o.p); last = o; return o; }); }
export function sampleK(K, t) {
  if (t <= K[0].t) return { ...K[0] };
  if (t >= K[K.length - 1].t) return { ...K[K.length - 1] };
  let i = 0; while (K[i + 1].t <= t) i++;
  const a = K[i], b = K[i + 1]; const u = EASE[b.e || 'io']((t - a.t) / (b.t - a.t));
  const P = blendPose(a.P, b.P, u);
  const ay = a.y == null ? groundHip(a.P) : a.y, by = b.y == null ? groundHip(b.P) : b.y;
  const ag = a.y == null, bg = b.y == null;
  let y = lerp(ay, by, u); if (ag && bg) y = groundHip(P);
  if (b.arc) y -= Math.sin(u * Math.PI) * b.arc;
  return { x: lerp(a.x, b.x, u), y, fc: u < 0.5 ? a.fc : b.fc, P, grounded: ag && bg };
}
export function groundHip(P) { const s = [P.fF[1], P.fB[1]].map(v => Math.min(v, SK.TH + SK.SH - 2)); return -Math.max(...s); }

// ---------- solve skeleton ----------
export function solve(S, sc = 1) {
  const P = S.P, fc = S.fc, l = P.lean * D2R;
  const H = [S.x, S.y];
  const up = [fc * Math.sin(l), -Math.cos(l)];
  const Sh = add(H, mul(up, SK.TORSO * sc));
  const hl = (P.lean + P.hd) * D2R; const hup = [fc * Math.sin(hl), -Math.cos(hl)];
  const Nk = add(Sh, mul(up, SK.NECK * sc));
  const Hd = add(Nk, mul(hup, SK.HR * 0.9 * sc));
  const T = v => [fc * v[0] * sc, v[1] * sc];
  const arm = (rel) => { const tgt = add(Sh, T(rel)); const c1 = ik(Sh, tgt, SK.UA * sc, SK.FA * sc, 1), c2 = ik(Sh, tgt, SK.UA * sc, SK.FA * sc, -1);
    // elbow: prefer lower & slightly behind
    const s1 = c1[0][1] - fc * c1[0][0] * 0.3, s2 = c2[0][1] - fc * c2[0][0] * 0.3; return s1 > s2 ? c1 : c2; };
  const leg = (rel) => { const tgt = add(H, T(rel)); const c1 = ik(H, tgt, SK.TH * sc, SK.SH * sc, 1), c2 = ik(H, tgt, SK.TH * sc, SK.SH * sc, -1);
    return fc * c1[0][0] > fc * c2[0][0] ? c1 : c2; };
  const [eF, hF] = arm(P.hF), [eB, hB] = arm(P.hB), [kF, fF] = leg(P.fF), [kB, fB] = leg(P.fB);
  return { H, Sh, Nk, Hd, up, hup, ha: hl * fc, eF, hF, eB, hB, kF, fF, kB, fB, fc, sc, l };
}

// ---------- tapered cel limb ----------
const LIGHT = norm([0.5, 0.86]);
function taperPath(ctx, pts, ws) {
  const n = pts.length, A = [], B = [];
  for (let i = 0; i < n; i++) {
    let d; if (i === 0) d = norm(sub(pts[1], pts[0])); else if (i === n - 1) d = norm(sub(pts[i], pts[i - 1]));
    else { const a = norm(sub(pts[i], pts[i - 1])), b = norm(sub(pts[i + 1], pts[i])); const s = add(a, b); d = len(s) < 0.2 ? a : norm(s); }
    const nn = [-d[1], d[0]]; A.push(add(pts[i], mul(nn, ws[i]))); B.push(sub(pts[i], mul(nn, ws[i])));
  }
  ctx.beginPath(); ctx.moveTo(A[0][0], A[0][1]); for (let i = 1; i < n; i++) ctx.lineTo(A[i][0], A[i][1]);
  const de = norm(sub(pts[n - 1], pts[n - 2])), ae = Math.atan2(de[1], de[0]); ctx.arc(pts[n - 1][0], pts[n - 1][1], ws[n - 1], ae - Math.PI / 2, ae + Math.PI / 2);
  for (let i = n - 1; i >= 0; i--) ctx.lineTo(B[i][0], B[i][1]);
  const ds = norm(sub(pts[1], pts[0])), as = Math.atan2(ds[1], ds[0]); ctx.arc(pts[0][0], pts[0][1], ws[0], as + Math.PI / 2, as + Math.PI * 1.5); ctx.closePath();
}
function offLine(pts, k) { return pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)]; const d = norm(sub(b, a)); let nn = [-d[1], d[0]]; if (nn[0] * LIGHT[0] + nn[1] * LIGHT[1] < 0) nn = [-nn[0], -nn[1]]; return add(p, mul(nn, k)); }); }
function pl(ctx, pts, w, col) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); ctx.stroke(); }
export function cel(ctx, pts, ws, base, shade, rim, ink = 3.2, hi) {
  taperPath(ctx, pts, ws.map(w => w + ink)); ctx.fillStyle = INK; ctx.fill();
  taperPath(ctx, pts, ws); ctx.fillStyle = base; ctx.fill();
  ctx.save(); taperPath(ctx, pts, ws); ctx.clip(); const mw = Math.max(...ws);
  pl(ctx, offLine(pts, mw * 0.9), mw * 1.1, shade);
  if (hi) pl(ctx, offLine(pts, -mw * 0.35), mw * 0.25, hi);
  if (rim) { ctx.globalCompositeOperation = 'lighter'; pl(ctx, offLine(pts, -mw * 1.0), mw * 0.38, rim); }
  ctx.restore();
}

// ---------- palettes ----------
export const PAL = {
  G: { arm: '#1a2036', armS: '#0a0d1a', armB: '#121729', armBS: '#06080f', leg: '#151a2d', legS: '#080a14', legB: '#0f1322', legBS: '#05060c',
       coat: '#1b2138', coatS: '#090c18', skin: '#f6f1ee', skinS: '#c9c4d6', shoe: '#0a0b10', shoeS: '#000', hi: 'rgba(120,140,200,.35)' },
  N: { arm: '#191a24', armS: '#07070c', armB: '#121219', armBS: '#050508', leg: '#ff8a1c', legS: '#c4520a', legB: '#d96a10', legBS: '#8f3600',
       coat: '#ff8a1c', coatS: '#c4520a', skin: '#f7d6b6', skinS: '#d9a47c', shoe: '#1f2a44', shoeS: '#10162a', hi: 'rgba(255,230,170,.45)' },
};

// ---------- hands ----------
export function fist(ctx, p, dir, r, C, back) {
  ctx.beginPath(); ctx.arc(p[0], p[1], r + 3, 0, TAU); ctx.fillStyle = INK; ctx.fill();
  ctx.beginPath(); ctx.arc(p[0], p[1], r, 0, TAU); ctx.fillStyle = back ? C.skinS : C.skin; ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.arc(p[0], p[1], r, 0, TAU); ctx.clip(); ctx.beginPath(); ctx.arc(p[0] + LIGHT[0] * r, p[1] + LIGHT[1] * r, r, 0, TAU); ctx.fillStyle = C.skinS; ctx.fill(); ctx.restore();
  const a = Math.atan2(dir[1], dir[0]); ctx.strokeStyle = 'rgba(70,40,40,.55)'; ctx.lineWidth = 1.6;
  for (let k = -1; k <= 1; k++) { ctx.beginPath(); ctx.arc(p[0], p[1], r * 0.62, a + k * 0.5 - 0.18, a + k * 0.5 + 0.18); ctx.stroke(); }
}
function finger(ctx, a, b, w, col) { ctx.lineCap = 'round'; pl(ctx, [a, b], w + 5, INK); pl(ctx, [a, b], w, col); }
export function signHand(ctx, p, dir, r, C, fc) { // gojo crossed fingers, fingers point along 'up' of forearm
  fist(ctx, p, dir, r, C);
  const d = norm(dir), n = [-d[1], d[0]];
  const b1 = add(p, mul(n, -3)), b2 = add(p, mul(n, 4));
  finger(ctx, b1, add(add(p, mul(d, r * 2.9)), mul(n, 5)), 7, C.skin);
  finger(ctx, b2, add(add(p, mul(d, r * 2.6)), mul(n, -5)), 7, '#e9e6ef');
}
export function openHand(ctx, p, dir, r, C) {
  const d = norm(dir), n = [-d[1], d[0]];
  ctx.beginPath(); ctx.ellipse(p[0], p[1], r * 1.05 + 3, r * 1.25 + 3, Math.atan2(d[1], d[0]), 0, TAU); ctx.fillStyle = INK; ctx.fill();
  ctx.beginPath(); ctx.ellipse(p[0], p[1], r * 1.05, r * 1.25, Math.atan2(d[1], d[0]), 0, TAU); ctx.fillStyle = C.skin; ctx.fill();
  for (let k = -1.5; k <= 1.5; k++) finger(ctx, add(p, mul(n, k * 5)), add(add(p, mul(d, r * 2.1 - Math.abs(k) * 3)), mul(n, k * 6.5)), 5, C.skin);
  finger(ctx, add(p, mul(n, -r * 0.8)), add(add(p, mul(d, r * 0.6)), mul(n, -r * 1.7)), 5.5, C.skin);
}

// ---------- hair helpers (head-local units, head radius 118) ----------
function hair2(ctx, cx, cy, r, spikes, pal, cap, wind) {
  if (cap) { ctx.beginPath(); ctx.ellipse(cx, cy, r * 1.02, r * 0.95, 0, Math.PI * 0.98, Math.PI * 2.02); ctx.quadraticCurveTo(cx, cy - r * 0.25, cx - r * 1.02, cy); ctx.closePath();
    ctx.fillStyle = lg(ctx, cx, cy - r, cx, cy, [[0, pal[0]], [1, pal[1]]]); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke(); }
  for (const s of spikes) {
    const [a, L, w, bend0 = 0.12] = s; const bend = bend0 - wind * 0.12 * (1 + Math.cos(a) * 0.3);
    const b0 = [cx + Math.cos(a - w) * r * 0.78, cy + Math.sin(a - w) * r * 0.78], b1 = [cx + Math.cos(a + w) * r * 0.78, cy + Math.sin(a + w) * r * 0.78];
    const tb = a + bend, tip = [cx + Math.cos(tb) * (r + L), cy + Math.sin(tb) * (r + L)];
    const m0 = [cx + Math.cos(a - w * 0.55 + bend * 0.4) * (r + L * 0.5), cy + Math.sin(a - w * 0.55 + bend * 0.4) * (r + L * 0.5)];
    const m1 = [cx + Math.cos(a + w * 0.25 + bend * 0.7) * (r + L * 0.45), cy + Math.sin(a + w * 0.25 + bend * 0.7) * (r + L * 0.45)];
    const path = () => { ctx.beginPath(); ctx.moveTo(b0[0], b0[1]); ctx.quadraticCurveTo(m0[0], m0[1], tip[0], tip[1]); ctx.quadraticCurveTo(m1[0], m1[1], b1[0], b1[1]); ctx.closePath(); };
    path(); ctx.fillStyle = lg(ctx, cx + Math.cos(a) * r * 0.8, cy + Math.sin(a) * r * 0.8, tip[0], tip[1], [[0, pal[1]], [0.5, pal[0]], [1, pal[2]]]); ctx.fill();
    ctx.save(); path(); ctx.clip();
    ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * r * 0.78, cy + Math.sin(a) * r * 0.78); ctx.quadraticCurveTo((m1[0] + tip[0]) / 2, (m1[1] + tip[1]) / 2, tip[0], tip[1]); ctx.lineTo(b1[0], b1[1]); ctx.closePath(); ctx.globalAlpha = 0.55; ctx.fillStyle = pal[2]; ctx.fill(); ctx.globalAlpha = 1;
    ctx.beginPath(); ctx.moveTo(cx + Math.cos(a - w * 0.6) * r * 0.95, cy + Math.sin(a - w * 0.6) * r * 0.95);
    ctx.quadraticCurveTo(cx + Math.cos(a - w * 0.35 + bend * 0.5) * (r + L * 0.45), cy + Math.sin(a - w * 0.35 + bend * 0.5) * (r + L * 0.45), cx + Math.cos(tb - w * 0.08) * (r + L * 0.82), cy + Math.sin(tb - w * 0.08) * (r + L * 0.82));
    ctx.quadraticCurveTo(cx + Math.cos(a - w * 0.2 + bend * 0.5) * (r + L * 0.4), cy + Math.sin(a - w * 0.2 + bend * 0.5) * (r + L * 0.4), cx + Math.cos(a - w * 0.3) * r * 0.95, cy + Math.sin(a - w * 0.3) * r * 0.95); ctx.closePath();
    ctx.fillStyle = pal[3]; ctx.fill(); ctx.restore();
    path(); ctx.strokeStyle = INK; ctx.lineWidth = 4.5; ctx.lineJoin = 'round'; ctx.stroke();
  }
}
function ofill(ctx, path, fill, lw = 4.5) { path(); ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.stroke(); }

// ---------- GOJO HEAD (local units, r=118, facing +x) ----------
const GP = ['#ffffff', '#d3dbef', '#8691bb', 'rgba(255,255,255,.85)'];
export function gojoHead(ctx, st, t) {
  const hr = 118, hx = 0, hy = 0, wind = st.wind || 0;
  hair2(ctx, hx, hy - 10, hr, [[-3.05, 70, .34, -.2], [-2.75, 110, .33, -.15], [-2.4, 140, .32, -.08], [-2.0, 160, .3, -.03], [-1.6, 170, .3, .02], [-1.2, 155, .3, .06], [-0.82, 135, .32, .12], [-0.45, 105, .33, .18], [-0.12, 70, .34, .22]], GP, false, wind);
  ctx.beginPath(); ctx.ellipse(hx, hy, hr, hr * 1.04, 0, 0, TAU); ctx.fillStyle = rg(ctx, hx - 40, hy - 40, 10, hr * 1.3, [[0, '#ffffff'], [0.6, '#eef3fa'], [1, '#c4d0e2']]); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.stroke();
  ctx.save(); ctx.beginPath(); ctx.ellipse(hx, hy, hr - 3, hr * 1.04 - 3, 0, 0, TAU); ctx.clip(); ctx.fillStyle = 'rgba(120,150,190,.25)'; ctx.beginPath(); ctx.ellipse(hx - 85, hy + 30, 70, 130, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgba(255,160,175,.22)'; ctx.beginPath(); ctx.ellipse(hx - 38, hy + 48, 20, 10, 0, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(hx + 80, hy + 44, 16, 9, 0, 0, TAU); ctx.fill(); ctx.restore();
  hair2(ctx, hx, hy - (st.blind === 'off' ? 38 : 14), hr * 0.98, [[-2.9, 55, .36, -.25], [-2.45, 80, .34, -.18], [-1.95, 95, .32, -.08], [-1.45, 100, .32, .04], [-0.95, 88, .33, .14], [-0.45, 62, .35, .24]], GP, true, wind);
  const bl = st.blind || 'full';
  const eye = (ex, ey, s) => {
    const g = st.eyeGlow ?? 1;
    glow(ctx, ex, ey, 80 * s * (0.6 + g), '120,230,255', 0.55 * g);
    const shp = () => { ctx.beginPath(); ctx.moveTo(ex - 30 * s, ey + 2 * s); ctx.quadraticCurveTo(ex - 4 * s, ey - 24 * s, ex + 30 * s, ey - 6 * s); ctx.quadraticCurveTo(ex + 8 * s, ey + 22 * s, ex - 30 * s, ey + 2 * s); ctx.closePath(); };
    ofill(ctx, shp, '#f6fbff', 3.5);
    ctx.save(); shp(); ctx.clip(); const ix = ex + 2 * s, iy = ey - 1 * s;
    ctx.fillStyle = rg(ctx, ix, iy, 0, 19 * s, [[0, '#eaffff'], [0.25, '#7ff0ff'], [0.6, '#1fb6f2'], [0.9, '#0a5fb0'], [1, '#063a78']]); ctx.beginPath(); ctx.arc(ix, iy, 18 * s, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.65)'; ctx.lineWidth = 0.9; for (let i = 0; i < 22; i++) { const a = i / 22 * TAU; ctx.beginPath(); ctx.moveTo(ix + Math.cos(a) * 5 * s, iy + Math.sin(a) * 5 * s); ctx.lineTo(ix + Math.cos(a) * 16 * s, iy + Math.sin(a) * 16 * s); ctx.stroke(); }
    ctx.fillStyle = '#04204a'; ctx.beginPath(); ctx.arc(ix, iy, 5 * s, 0, TAU); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ix - 7 * s, iy - 7 * s, 4.5 * s, 0, TAU); ctx.fill(); ctx.restore();
    ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(ex - 32 * s, ey + 2 * s); ctx.quadraticCurveTo(ex - 4 * s, ey - 27 * s, ex + 33 * s, ey - 7 * s); ctx.stroke();
    for (const l of [[28, -8, 40, -16], [22, -13, 30, -24], [14, -17, 18, -28]]) { ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(ex + l[0] * s, ey + l[1] * s); ctx.lineTo(ex + l[2] * s, ey + l[3] * s); ctx.stroke(); ctx.strokeStyle = '#eef5ff'; ctx.lineWidth = 1.8; ctx.stroke(); }
  };
  if (bl === 'full') {
    ofill(ctx, () => { ctx.beginPath(); ctx.moveTo(hx - hr - 6, hy - 58); ctx.bezierCurveTo(hx - 40, hy - 74, hx + 60, hy - 76, hx + hr + 8, hy - 50); ctx.lineTo(hx + hr + 6, hy + 10); ctx.bezierCurveTo(hx + 60, hy - 4, hx - 40, hy - 4, hx - hr - 4, hy + 6); ctx.closePath(); },
      lg(ctx, hx, hy - 76, hx, hy + 10, [[0, '#30364a'], [0.5, '#14161f'], [1, '#05060a']]), 5);
    ctx.strokeStyle = 'rgba(130,150,190,.45)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(hx - 100, hy - 44); ctx.bezierCurveTo(hx - 40, hy - 58, hx + 40, hy - 60, hx + 104, hy - 40); ctx.stroke();
    ctx.strokeStyle = 'rgba(0,0,0,.8)'; ctx.beginPath(); ctx.moveTo(hx - 90, hy - 14); ctx.bezierCurveTo(hx - 30, hy - 24, hx + 40, hy - 22, hx + 100, hy - 10); ctx.stroke();
    // glow through cloth when power
    if (st.eyeGlow > 0.3) glow(ctx, hx + 60, hy - 24, 70, '120,220,255', 0.4 * st.eyeGlow);
  } else if (bl === 'up') {
    ofill(ctx, () => { ctx.beginPath(); ctx.moveTo(hx - hr - 10, hy - 70); ctx.bezierCurveTo(hx - 40, hy - 100, hx + 60, hy - 104, hx + hr + 10, hy - 82); ctx.lineTo(hx + hr + 8, hy - 48);
      ctx.bezierCurveTo(hx + 80, hy - 62, hx + 40, hy - 62, hx + 14, hy - 44); ctx.bezierCurveTo(hx - 6, hy - 10, hx - 50, hy + 8, hx - hr - 4, hy - 4); ctx.closePath(); }, lg(ctx, hx, hy - 100, hx, hy, [[0, '#30364a'], [0.5, '#14161f'], [1, '#05060a']]), 5);
    eye(hx + 60, hy + 2, 1);
  } else { // off: both eyes
    for (const s of [[hx + 64, hy - 6, 1, 0], [hx - 18, hy - 8, 0.82, 1]]) eye(s[0], s[1], s[2]);
    // white brows
    for (const b of [[hx + 32, hx + 94, -34], [hx - 44, hx + 4, -38]]) { ctx.fillStyle = '#f4f8ff'; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(b[0], hy + b[2]); ctx.quadraticCurveTo((b[0] + b[1]) / 2, hy + b[2] - 12, b[1], hy + b[2] + 2); ctx.quadraticCurveTo((b[0] + b[1]) / 2, hy + b[2] - 4, b[0], hy + b[2] + 6); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  }
  if (bl === 'up') { ctx.fillStyle = '#f4f8ff'; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(hx + 30, hy - 30); ctx.quadraticCurveTo(hx + 60, hy - 42, hx + 92, hy - 30); ctx.quadraticCurveTo(hx + 60, hy - 34, hx + 30, hy - 24); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  // nose
  ctx.strokeStyle = 'rgba(60,70,100,.7)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(hx + 26, hy + 20); ctx.quadraticCurveTo(hx + 34, hy + 36, hx + 24, hy + 42); ctx.stroke();
  // mouth
  const ex = st.expr || 'smirk'; ctx.strokeStyle = INK; ctx.lineWidth = 4.5; ctx.lineCap = 'round';
  if (ex === 'smirk') { ctx.beginPath(); ctx.moveTo(hx - 24, hy + 64); ctx.quadraticCurveTo(hx + 14, hy + 82, hx + 56, hy + 58); ctx.stroke(); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(hx + 54, hy + 60); ctx.quadraticCurveTo(hx + 62, hy + 54, hx + 64, hy + 50); ctx.stroke(); }
  else if (ex === 'serious') { ctx.beginPath(); ctx.moveTo(hx - 4, hy + 70); ctx.lineTo(hx + 48, hy + 68); ctx.stroke(); }
  else if (ex === 'grin') { ofill(ctx, () => { ctx.beginPath(); ctx.moveTo(hx - 26, hy + 58); ctx.quadraticCurveTo(hx + 18, hy + 70, hx + 62, hy + 52); ctx.quadraticCurveTo(hx + 30, hy + 98, hx - 26, hy + 58); ctx.closePath(); }, '#fff', 4);
    ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(hx - 20, hy + 64); ctx.quadraticCurveTo(hx + 20, hy + 74, hx + 58, hy + 58); ctx.stroke(); }
  else if (ex === 'shout') { ofill(ctx, () => { ctx.beginPath(); ctx.ellipse(hx + 22, hy + 70, 24, 18, -0.1, 0, TAU); }, '#3a1018', 4); ctx.fillStyle = '#fff'; ctx.fillRect(hx + 4, hy + 55, 36, 6); }
  else { ofill(ctx, () => { ctx.beginPath(); ctx.ellipse(hx + 22, hy + 70, 10, 13, 0, 0, TAU); }, '#3a1018', 4); }
  if (st.blood > 0) { const b = st.blood; ctx.fillStyle = '#c8101c'; ctx.strokeStyle = '#5a0008'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(hx + 50, hy + 62); ctx.quadraticCurveTo(hx + 58, hy + 62 + 30 * b, hx + 52, hy + 70 + 42 * b); ctx.quadraticCurveTo(hx + 44, hy + 70 + 30 * b, hx + 44, hy + 64); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(hx + 52, hy + 70 + 44 * b, 5 * b + 1, 0, TAU); ctx.fill(); }
  if (st.sweat) { ctx.fillStyle = 'rgba(200,235,255,.9)'; ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(hx - 70, hy - 40); ctx.quadraticCurveTo(hx - 58, hy - 14, hx - 70, hy - 6); ctx.quadraticCurveTo(hx - 82, hy - 14, hx - 70, hy - 40); ctx.fill(); ctx.stroke(); }
  // rim
  ctx.save(); ctx.beginPath(); ctx.ellipse(hx, hy, hr - 2, hr * 1.04 - 2, 0, 0, TAU); ctx.clip(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = st.rimC || 'rgba(110,215,255,.75)'; ctx.lineWidth = 10; ctx.beginPath(); ctx.ellipse(hx, hy, hr, hr * 1.04, 0, -0.2, 1.2); ctx.stroke(); ctx.restore();
}

// ---------- NARUTO HEAD ----------
export function narutoHead(ctx, st, t) {
  const hr = 92 * 1.28, hx = 0, hy = 0, wind = st.wind || 0, km = st.kurama || 0;
  const NP = km > 0.5 ? ['#fff3a0', '#ffd02a', '#e08a00', 'rgba(255,255,230,.9)'] : ['#ffe45c', '#ffb21a', '#c86a00', 'rgba(255,252,210,.8)'];
  // headband tails
  const tw = Math.sin(t * 9) * 8 + wind * 30;
  ofill(ctx, () => { ctx.beginPath(); ctx.moveTo(hx - 100, hy - 50); ctx.bezierCurveTo(hx - 160, hy - 70 + tw * 0.3, hx - 200, hy - 30 - tw, hx - 260, hy - 64 + tw); ctx.lineTo(hx - 252, hy - 42 + tw); ctx.bezierCurveTo(hx - 200, hy - 10 - tw * 0.5, hx - 160, hy - 40, hx - 102, hy - 26); ctx.closePath(); }, '#151b2e', 4);
  ofill(ctx, () => { ctx.beginPath(); ctx.moveTo(hx - 100, hy - 36); ctx.bezierCurveTo(hx - 150, hy - 10 - tw * 0.4, hx - 190, hy + 10, hx - 236, hy - 6 - tw * 0.6); ctx.lineTo(hx - 228, hy + 12 - tw * 0.5); ctx.bezierCurveTo(hx - 180, hy + 34, hx - 140, hy + 12, hx - 102, hy - 16); ctx.closePath(); }, '#101526', 4);
  hair2(ctx, hx, hy - 8, hr, [[-3.2, 70, .36, -.25], [-2.85, 100, .34, -.2], [-2.5, 125, .33, -.12], [-2.12, 140, .32, -.06], [-1.75, 148, .32, 0], [-1.38, 142, .32, .06], [-1.0, 128, .33, .12], [-0.62, 110, .34, .18], [-0.25, 84, .36, .24], [0.1, 54, .36, .3]], NP, false, wind);
  ctx.beginPath(); ctx.ellipse(hx, hy, hr, hr * 1.02, 0, 0, TAU); ctx.fillStyle = rg(ctx, hx - 30, hy - 30, 8, hr * 1.25, [[0, '#fff1e2'], [0.6, '#f7d6b6'], [1, '#d9a47c']]); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.stroke();
  ctx.save(); ctx.beginPath(); ctx.ellipse(hx, hy, hr - 3, hr * 1.02 - 3, 0, 0, TAU); ctx.clip(); ctx.fillStyle = 'rgba(180,90,40,.18)'; ctx.beginPath(); ctx.ellipse(hx - 80, hy + 30, 64, 120, 0, 0, TAU); ctx.fill(); ctx.restore();
  hair2(ctx, hx, hy - 22, hr * 0.96, [[-2.8, 52, .36, -.2], [-2.3, 74, .34, -.12], [-1.8, 86, .33, -.02], [-1.3, 84, .33, .08], [-0.8, 70, .35, .18], [-0.35, 48, .36, .25]], NP, true, wind);
  // side locks
  for (const l of [[hx - hr + 8, hy - 36, 54, 1.75, 15], [hx + hr - 10, hy - 36, 52, 1.35, 14]]) { const [x, y, L, a, w] = l; const tip = [x + Math.cos(a) * L, y + Math.sin(a) * L], nx = Math.cos(a + Math.PI / 2), ny = Math.sin(a + Math.PI / 2);
    ofill(ctx, () => { ctx.beginPath(); ctx.moveTo(x - nx * w, y - ny * w); ctx.quadraticCurveTo(x + Math.cos(a) * L * 0.55 - nx * w * 0.9, y + Math.sin(a) * L * 0.55 - ny * w * 0.9, tip[0], tip[1]); ctx.quadraticCurveTo(x + Math.cos(a) * L * 0.5 + nx * w * 0.6, y + Math.sin(a) * L * 0.5 + ny * w * 0.6, x + nx * w, y + ny * w); ctx.closePath(); }, lg(ctx, x, y, tip[0], tip[1], [[0, NP[1]], [0.4, NP[0]], [1, NP[2]]]), 4); }
  // headband
  const fx = 14; // shift features toward facing side
  ofill(ctx, () => { ctx.beginPath(); ctx.moveTo(hx - hr + 2, hy - 64); ctx.quadraticCurveTo(hx, hy - 96, hx + hr - 2, hy - 62); ctx.lineTo(hx + hr + 2, hy - 26); ctx.quadraticCurveTo(hx, hy - 58, hx - hr - 2, hy - 28); ctx.closePath(); }, '#18203a', 4.5);
  ofill(ctx, () => { ctx.beginPath(); ctx.moveTo(hx + fx - 66, hy - 76); ctx.quadraticCurveTo(hx + fx, hy - 96, hx + fx + 70, hy - 74); ctx.lineTo(hx + fx + 72, hy - 38); ctx.quadraticCurveTo(hx + fx, hy - 58, hx + fx - 68, hy - 40); ctx.closePath(); }, lg(ctx, hx, hy - 96, hx, hy - 38, [[0, '#f4f7fb'], [0.45, '#aab3c2'], [0.55, '#8d97a8'], [1, '#d7dde6']]), 4);
  for (const p of [[-56, -62], [60, -60], [-56, -48], [60, -46]]) { ctx.fillStyle = '#5c6475'; ctx.beginPath(); ctx.arc(hx + fx + p[0], hy + p[1], 3, 0, TAU); ctx.fill(); }
  ctx.strokeStyle = '#2b3140'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath();
  for (let q = 0; q < 9.5; q += 0.15) { const r = 1.6 + q * 1.4; ctx.lineTo(hx + fx + 2 + Math.cos(q + 1) * r, hy - 62 + Math.sin(q + 1) * r * 0.8); } ctx.stroke();
  ctx.beginPath(); ctx.moveTo(hx + fx + 15, hy - 66); ctx.lineTo(hx + fx + 32, hy - 76); ctx.quadraticCurveTo(hx + fx + 22, hy - 54, hx + fx + 10, hy - 52); ctx.stroke();
  // eyes
  const ex = st.expr || 'angry';
  for (const [x, y, s] of [[hx + fx - 36, hy + 2, -1], [hx + fx + 38, hy + 2, 1]]) {
    if (km > 0.5) glow(ctx, x, y, 50, '255,140,40', 0.55);
    const shut = ex === 'pain';
    const eyeP = () => { ctx.beginPath(); if (ex === 'shock') { ctx.ellipse(x, y, 20, 22, 0, 0, TAU); } else { ctx.moveTo(x - s * 22, y + 2); ctx.quadraticCurveTo(x + s * 2, y - 14, x + s * 26, y - 16); ctx.quadraticCurveTo(x + s * 16, y + 14, x - s * 22, y + 2); } ctx.closePath(); };
    if (shut) { ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x - 20, y - 6); ctx.lineTo(x + 2 * s, y + 2); ctx.lineTo(x + 20, y - 8); ctx.stroke(); continue; }
    ofill(ctx, eyeP, '#fff8ee', 3.5);
    ctx.save(); eyeP(); ctx.clip();
    if (km > 0.5) { ctx.fillStyle = rg(ctx, x + s * 3, y + 1, 0, 15, [[0, '#fff1a0'], [0.35, '#ffb020'], [0.75, '#e2400a'], [1, '#7a1500']]); ctx.beginPath(); ctx.arc(x + s * 3, y + 1, 14, 0, TAU); ctx.fill(); ctx.fillStyle = '#1a0500'; ctx.fillRect(x + s * 3 - 9, y - 1, 18, 4); }
    else { ctx.fillStyle = rg(ctx, x + s * 3, y + 1, 0, 14, [[0, '#bfe9ff'], [0.5, '#2f8fe0'], [1, '#0c2f78']]); ctx.beginPath(); ctx.arc(x + s * 3, y + 1, ex === 'shock' ? 9 : 13, 0, TAU); ctx.fill(); ctx.fillStyle = '#04102a'; ctx.beginPath(); ctx.arc(x + s * 3, y + 1, 5, 0, TAU); ctx.fill(); }
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x + s * 3 - 4, y - 4, 3, 0, TAU); ctx.fill(); ctx.restore();
    ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath();
    if (ex === 'grin') { ctx.moveTo(x - s * 22, y - 22); ctx.quadraticCurveTo(x, y - 32, x + s * 24, y - 26); }
    else if (ex === 'shock') { ctx.moveTo(x - s * 20, y - 34); ctx.quadraticCurveTo(x, y - 42, x + s * 22, y - 34); }
    else { ctx.moveTo(x - s * 22, y - 6); ctx.lineTo(x + s * 26, y - 24); }
    ctx.stroke();
    if (km > 0.5) { ctx.strokeStyle = 'rgba(200,80,0,.85)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x - s * 16, y - 12); ctx.lineTo(x + s * 24, y - 28); ctx.stroke(); }
  }
  if (ex === 'angry' || ex === 'yell') { ctx.strokeStyle = 'rgba(120,60,30,.8)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(hx + fx - 6, hy - 22); ctx.lineTo(hx + fx - 2, hy - 12); ctx.moveTo(hx + fx + 6, hy - 22); ctx.lineTo(hx + fx + 2, hy - 12); ctx.stroke(); }
  // whiskers
  const wl = km > 0.5 ? 6 : 4;
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const y0 = hy + 28 + i * 13; ctx.strokeStyle = INK; ctx.lineWidth = wl; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(hx + fx + s * 52, y0 - 2); ctx.quadraticCurveTo(hx + fx + s * 70, y0, hx + fx + s * 88, y0 + 3 - i * 2); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(120,60,30,.8)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(hx + fx + 4, hy + 20); ctx.lineTo(hx + fx + 11, hy + 34); ctx.lineTo(hx + fx + 2, hy + 36); ctx.stroke();
  // mouth
  const mx = hx + fx + 4, my = hy + 66;
  if (ex === 'angry' || ex === 'grin') {
    ofill(ctx, () => { ctx.beginPath(); ctx.moveTo(mx - 38, my - 10); ctx.quadraticCurveTo(mx, ex === 'grin' ? my - 8 : my - 18, mx + 38, my - 10); ctx.quadraticCurveTo(mx + 32, my + 16, mx, my + 18); ctx.quadraticCurveTo(mx - 32, my + 16, mx - 38, my - 10); ctx.closePath(); }, '#fbfbfb', 4);
    ctx.strokeStyle = 'rgba(30,30,40,.8)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(mx - 35, my + 2); ctx.quadraticCurveTo(mx, my - 2, mx + 35, my + 2); ctx.stroke();
    for (let k = -3; k <= 3; k++) { ctx.beginPath(); ctx.moveTo(mx + k * 10, my - 13 + Math.abs(k)); ctx.lineTo(mx + k * 10, my + 15 - Math.abs(k)); ctx.stroke(); }
    if (km > 0.5) { ctx.fillStyle = '#fff'; ctx.strokeStyle = INK; ctx.lineWidth = 1.5; for (const x of [mx - 26, mx + 26]) { ctx.beginPath(); ctx.moveTo(x - 6, my - 10); ctx.lineTo(x + 6, my - 10); ctx.lineTo(x, my + 3); ctx.closePath(); ctx.fill(); ctx.stroke(); } }
  } else if (ex === 'yell') {
    ofill(ctx, () => { ctx.beginPath(); ctx.moveTo(mx - 34, my - 14); ctx.quadraticCurveTo(mx, my - 22, mx + 34, my - 14); ctx.quadraticCurveTo(mx + 30, my + 34, mx, my + 36); ctx.quadraticCurveTo(mx - 30, my + 34, mx - 34, my - 14); ctx.closePath(); }, '#5a1410', 4);
    ctx.fillStyle = '#fff'; ctx.fillRect(mx - 28, my - 16, 56, 7); ctx.fillStyle = '#e0626a'; ctx.beginPath(); ctx.ellipse(mx, my + 24, 18, 8, 0, 0, TAU); ctx.fill();
  } else if (ex === 'shock') { ofill(ctx, () => { ctx.beginPath(); ctx.ellipse(mx, my + 4, 14, 20, 0, 0, TAU); }, '#4a1010', 4); }
  else { ofill(ctx, () => { ctx.beginPath(); ctx.moveTo(mx - 30, my); ctx.quadraticCurveTo(mx, my - 12, mx + 30, my); ctx.quadraticCurveTo(mx, my + 14, mx - 30, my); ctx.closePath(); }, '#fff', 4); }
  ctx.save(); ctx.beginPath(); ctx.ellipse(hx, hy, hr - 2, hr * 1.02 - 2, 0, 0, TAU); ctx.clip(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = st.rimC || 'rgba(255,210,120,.7)'; ctx.lineWidth = 10; ctx.beginPath(); ctx.ellipse(hx, hy, hr, hr * 1.02, 0, -0.2, 1.2); ctx.stroke(); ctx.restore();
}

// ---------- full fighter ----------
// st: {who:'G'|'N', vel:[vx,vy], blind, expr, eyeGlow, kurama, hand:'fist'|'sign'|'palm', handB, alpha, rim:'r,g,b'}
export function drawFighter(ctx, J, st, t) {
  const C = PAL[st.who], isN = st.who === 'N', fc = J.fc, sc = J.sc;
  const rim = st.rim ? `rgba(${st.rim},.9)` : (isN ? 'rgba(255,210,120,.75)' : 'rgba(110,200,255,.75)');
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; if (st.alpha != null) ctx.globalAlpha = st.alpha;
  const vel = st.vel || [0, 0];
  const arm = (S, E, Hn, back, hand) => {
    cel(ctx, [S, E, Hn], [13 * sc, 11 * sc, 9.5 * sc], back ? C.armB : C.arm, back ? C.armBS : C.armS, back ? null : rim, 3.2, back ? null : C.hi);
    const d = norm(sub(Hn, E)); const cu = mix(E, Hn, 0.84), nn = [-d[1], d[0]];
    if (isN) { ctx.strokeStyle = '#ff8a1c'; ctx.lineWidth = 7 * sc; ctx.lineCap = 'butt'; ctx.beginPath(); ctx.moveTo(...add(cu, mul(nn, 10 * sc))); ctx.lineTo(...sub(cu, mul(nn, 10 * sc))); ctx.stroke(); ctx.lineCap = 'round'; }
    const hp = add(Hn, mul(d, 6 * sc));
    if (hand === 'sign') signHand(ctx, hp, d, 12 * sc, C, fc); else if (hand === 'palm') openHand(ctx, hp, d, 12 * sc, C); else fist(ctx, hp, d, 12.5 * sc, C, back);
  };
  const leg = (Hp, K, F, back) => {
    cel(ctx, [Hp, K, F], [17 * sc, 14.5 * sc, 11.5 * sc], back ? C.legB : C.leg, back ? C.legBS : C.legS, back ? null : rim, 3.2, back ? null : C.hi);
    const d = norm(sub(F, K)), nn = [-d[1], d[0]];
    if (isN) { const cu = mix(K, F, 0.7); ctx.strokeStyle = back ? '#cfcfcf' : '#f4f4f4'; ctx.lineWidth = 8 * sc; ctx.lineCap = 'butt'; ctx.beginPath(); ctx.moveTo(...add(cu, mul(nn, 13 * sc))); ctx.lineTo(...sub(cu, mul(nn, 13 * sc))); ctx.stroke(); ctx.lineCap = 'round'; }
    // shoe: perpendicular to shin, pointing forward
    let fw = [-d[1], d[0]]; if (fw[0] * fc < 0) fw = [d[1], -d[0]];
    const a = Math.atan2(fw[1], fw[0]); ctx.save(); ctx.translate(F[0], F[1]); ctx.rotate(a);
    ctx.beginPath(); ctx.ellipse(8 * sc, 2 * sc, 25 * sc + 3, 11 * sc + 3, 0, 0, TAU); ctx.fillStyle = INK; ctx.fill();
    ctx.beginPath(); ctx.ellipse(8 * sc, 2 * sc, 25 * sc, 11 * sc, 0, 0, TAU); ctx.fillStyle = back ? C.shoeS : C.shoe; ctx.fill();
    if (isN) { ctx.fillStyle = back ? C.skinS : C.skin; ctx.beginPath(); ctx.ellipse(20 * sc, -2 * sc, 10 * sc, 6 * sc, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke(); }
    else { ctx.fillStyle = 'rgba(120,140,200,.35)'; ctx.beginPath(); ctx.ellipse(14 * sc, -4 * sc, 12 * sc, 3 * sc, 0, 0, TAU); ctx.fill(); }
    ctx.restore();
  };
  // coat tails
  const flap = (root, L, wv, ph) => {
    const vx = clamp(-vel[0] * 0.06, -60, 60), vy = clamp(-vel[1] * 0.04, -50, 50);
    const sway = Math.sin(t * 6 + ph) * 5 + noise1(t * 2 + ph) * 6;
    const tip = [root[0] + vx + sway - fc * 10 * sc, root[1] + L * sc + vy];
    const mid = [lerp(root[0], tip[0], 0.45) + sway * 0.4, lerp(root[1], tip[1], 0.5)];
    cel(ctx, [root, mid, tip], [wv * sc, wv * 0.92 * sc, wv * 0.6 * sc], isN ? '#d9600a' : '#141932', isN ? '#9a3c00' : '#05070f', null, 3);
  };
  const H = J.H, S = J.Sh, up = J.up, side = [-up[1], up[0]];
  if (!isN) { flap(add(H, mul(side, -6 * sc)), 70, 16, 0); flap(add(H, mul(side, 10 * sc)), 60, 14, 2); } else flap(add(H, mul(side, -4 * sc)), 34, 12, 1);
  arm(S, J.eB, J.hB, true, st.handB || 'fist');
  leg(H, J.kB, J.fB, true);
  // torso
  const tp = [add(H, mul(up, -10 * sc)), mix(H, S, 0.5), add(S, mul(up, 6 * sc))];
  cel(ctx, tp, [25 * sc, 27 * sc, 30 * sc], C.coat, C.coatS, rim, 3.4);
  ctx.save(); taperPath(ctx, tp, [25 * sc, 27 * sc, 30 * sc]); ctx.clip();
  if (isN) {
    const u0 = mix(H, S, 0.6); pl(ctx, [u0, add(S, mul(up, 30 * sc))], 70 * sc, '#191a24'); pl(ctx, offLine([u0, add(S, mul(up, 30 * sc))], 22 * sc), 24 * sc, '#07070c');
    pl(ctx, [mix(H, S, 0.0), mix(H, S, 1)], 3 * sc, '#f2f2f2');
    ctx.strokeStyle = INK; ctx.lineWidth = 1.2; for (let k = 0; k < 14; k++) { const p = mix(H, S, k / 14), n2 = mul(side, 4 * sc); ctx.beginPath(); ctx.moveTo(...add(p, n2)); ctx.lineTo(...sub(p, n2)); ctx.stroke(); }
    const em = add(mix(H, S, 0.8), mul(side, fc * -12 * sc)); ctx.strokeStyle = '#d0261d'; ctx.lineWidth = 2.5; ctx.beginPath(); for (let q = 0; q < 12; q += 0.25) { const r = q * 0.85 * sc; ctx.lineTo(em[0] + Math.cos(q) * r, em[1] + Math.sin(q) * r); } ctx.stroke();
    ctx.strokeStyle = 'rgba(120,40,0,.5)'; ctx.lineWidth = 2.5; for (const k of [0.2, 0.38]) { const p = mix(H, S, k); ctx.beginPath(); ctx.moveTo(...add(p, mul(side, 18 * sc))); ctx.quadraticCurveTo(...add(add(p, mul(up, 8 * sc)), mul(side, 8 * sc)), ...add(p, mul(side, 2 * sc))); ctx.stroke(); }
  } else {
    pl(ctx, [mix(H, S, -0.1), mix(H, S, 1.05)], 2.5 * sc, '#2c3550');
    ctx.strokeStyle = 'rgba(0,0,0,.6)'; ctx.lineWidth = 3; for (const k of [0.25, 0.55]) { const p = mix(H, S, k); ctx.beginPath(); ctx.moveTo(...add(p, mul(side, -20 * sc))); ctx.quadraticCurveTo(...add(add(p, mul(up, 10 * sc)), mul(side, -8 * sc)), ...add(p, mul(side, -2 * sc))); ctx.stroke(); }
  }
  ctx.restore();
  if (!isN) { // high collar + gold button
    const c0 = add(S, mul(up, -8 * sc)), c1 = add(S, mul(up, 28 * sc));
    cel(ctx, [c0, c1], [27 * sc, 25 * sc], '#232a42', '#0c0f19', rim, 3.4);
    const b = add(mix(H, S, 0.82), mul(side, -fc * 8 * sc)); ctx.fillStyle = rg(ctx, b[0] - 2, b[1] - 2, 0, 8 * sc, [[0, '#fff3b0'], [0.5, '#e2b23c'], [1, '#8a6210']]); ctx.beginPath(); ctx.arc(b[0], b[1], 7 * sc, 0, TAU); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
    ctx.strokeStyle = '#5a3d05'; ctx.lineWidth = 1.4; ctx.beginPath(); for (let q = 0; q < 12; q += 0.25) { const r = q * 0.45 * sc; ctx.lineTo(b[0] + Math.cos(q) * r, b[1] + Math.sin(q) * r); } ctx.stroke();
  } else { const cc = add(S, mul(up, 10 * sc)); ctx.lineCap = 'round'; pl(ctx, [add(cc, mul(side, 22 * sc)), sub(cc, mul(side, 22 * sc))], 14 * sc, INK); pl(ctx, [add(cc, mul(side, 22 * sc)), sub(cc, mul(side, 22 * sc))], 9 * sc, '#ff9a2a'); }
  // belt
  { const b = mix(H, S, 0.06); ctx.lineCap = 'butt'; pl(ctx, [add(b, mul(side, 25 * sc)), sub(b, mul(side, 25 * sc))], 5 * sc, isN ? '#3a1a08' : '#07080f'); ctx.lineCap = 'round'; }
  leg(H, J.kF, J.fF, false);
  // head
  ctx.save(); const hs = SK.HR * sc / 118; ctx.translate(J.Hd[0], J.Hd[1]); ctx.rotate(J.ha); ctx.scale(fc * hs, hs);
  st.wind = clamp(vel[0] * fc * 0.0015, -1, 2.5) + Math.sin(t * 3.1) * 0.15;
  if (isN) narutoHead(ctx, st, t); else gojoHead(ctx, st, t);
  ctx.restore();
  arm(S, J.eF, J.hF, false, st.hand || 'fist');
  ctx.restore();
}
export function drawGhost(ctx, J, rgb, a) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; const c = `rgba(${rgb},${a})`, w = 26 * J.sc;
  pl(ctx, [J.Sh, J.eB, J.hB], w, c); pl(ctx, [J.H, J.kB, J.fB], w, c); pl(ctx, [J.H, J.Sh], w * 2, c); pl(ctx, [J.H, J.kF, J.fF], w, c); pl(ctx, [J.Sh, J.eF, J.hF], w, c);
  ctx.beginPath(); ctx.arc(J.Hd[0], J.Hd[1], SK.HR * J.sc * 1.1, 0, TAU); ctx.fillStyle = c; ctx.fill(); ctx.restore();
}
