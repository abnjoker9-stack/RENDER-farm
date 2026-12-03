// ===== HITSTOP v6: swordsmen — Zoro (santoryu) & Musashi, katana renderer =====
import { TAU, clamp, lerp, sub, add, mul, norm, mix, len, rg, lg, glow, D2R } from './core.js';
import { shade, shadeMulti, taperPoly, ellPoly, limbPts, bez, catmull, lock, line, dimL, INK } from './v5.js';
const perp = d => [-d[1], d[0]];
export const dirOf = (fc, deg) => [fc * Math.cos(deg * D2R), Math.sin(deg * D2R)];

// ---------- katana ----------
// h = grip point (hand), d = unit dir (toward tip), Lb = blade length
export function bladeLine(h, d, Lb) { return [add(h, mul(d, 34)), add(h, mul(d, 34 + Lb))]; }
export function katana(ctx, h, d, Lb, L, o = {}) {
  const n = perp(d), side = o.side ?? 1, nn = mul(n, side);
  const back = o.back ?? 58;
  // tsuka (handle) with diamond wrap
  const h0 = sub(h, mul(d, back)), h1 = add(h, mul(d, 24));
  shade(ctx, taperPoly([h0, h1], [7.5, 8], 4), { base: o.hilt || '#22222a', shade: '#000', size: 9, ink: 2.2,
    detail: c => { c.strokeStyle = o.wrap || 'rgba(235,235,245,.75)'; c.lineWidth = 2; for (let k = 0; k < 7; k++) { const p = mix(h0, h1, (k + 0.5) / 7); c.beginPath(); c.moveTo(...add(p, mul(n, 7))); c.lineTo(...add(add(p, mul(d, 7)), mul(n, -7))); c.moveTo(...add(p, mul(n, -7))); c.lineTo(...add(add(p, mul(d, 7)), mul(n, 7))); c.stroke(); } } }, L);
  // kashira cap
  shade(ctx, ellPoly(h0[0], h0[1], 7, 9, Math.atan2(d[1], d[0]), 14), { base: o.guard || '#c9a23c', shade: '#5a400a', size: 8, ink: 2 }, L);
  // blade
  const b0 = add(h, mul(d, 30)), N = 22, sori = o.sori ?? 0.045;
  const E = [], B = [];
  for (let i = 0; i <= N; i++) { const u = i / N; const c = add(add(b0, mul(d, Lb * u)), mul(nn, -Lb * sori * Math.sin(Math.PI * u * 0.85)));
    let w = lerp(9.5, 6.5, u); if (u > 0.9) w *= (1 - u) / 0.1 * 0.9 + 0.1;
    E.push(add(c, mul(nn, w * 0.55))); B.push(sub(c, mul(nn, w * 0.45))); }
  const tip = add(add(b0, mul(d, Lb * 1.035)), mul(nn, -Lb * sori * Math.sin(Math.PI * 0.85) * 0.9));
  const P = [...E, tip, ...B.reverse()];
  shade(ctx, P, { base: o.blade || '#e9eef6', baseD: o.bladeD || '#aeb8c8', grad: [b0[0] + n[0] * 8, b0[1] + n[1] * 8, b0[0] - n[0] * 8, b0[1] - n[1] * 8], shade: o.bladeS || '#7d8698', size: 8, ink: 2, rimW: 2.5,
    detail: c => { // hamon + edge light
      c.save(); c.globalAlpha = o.dark ? 0.55 : 0.85; c.strokeStyle = o.dark ? '#d04040' : '#ffffff'; c.lineWidth = 2.2; c.beginPath();
      for (let i = 0; i <= N; i++) { const p = mix(E[i], B[N - i], 0.28 + 0.08 * Math.sin(i * 1.9)); i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); } c.stroke();
      c.globalAlpha = 1; c.strokeStyle = o.dark ? 'rgba(255,120,120,.8)' : 'rgba(255,255,255,1)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(...E[0]); for (const p of E) c.lineTo(...p); c.lineTo(...tip); c.stroke(); c.restore(); } }, L);
  // tsuba
  const g = add(h, mul(d, 28));
  shade(ctx, ellPoly(g[0], g[1], 6, 19, Math.atan2(d[1], d[0]), 20), { base: o.guard || '#c9a23c', shade: '#4a3408', size: 10, ink: 2.2, hi: '#fff2b0', hiA: 0.7 }, L);
  if (o.glint > 0) { const p = mix(b0, tip, o.glintU ?? 0.7); ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(ctx, p[0], p[1], 70 * o.glint, '255,255,255', o.glint);
    ctx.strokeStyle = `rgba(255,255,255,${o.glint})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(p[0] - 60 * o.glint, p[1]); ctx.lineTo(p[0] + 60 * o.glint, p[1]); ctx.moveTo(p[0], p[1] - 60 * o.glint); ctx.lineTo(p[0], p[1] + 60 * o.glint); ctx.stroke(); ctx.restore(); }
  return [b0, tip];
}
export function fistBare(ctx, p, d, r, L, col, colS) {
  const n = perp(d); const P = [];
  const corners = [[-0.7, -0.95], [0.85, -0.9], [1.05, 0], [0.85, 0.95], [-0.7, 1.0], [-0.9, 0]];
  for (let i = 0; i < corners.length; i++) { const a = corners[i], b = corners[(i + 1) % corners.length]; for (let k = 0; k < 5; k++) { const t = k / 5; P.push(add(add(p, mul(d, lerp(a[0], b[0], t) * r)), mul(n, lerp(a[1], b[1], t) * r))); } }
  shade(ctx, P, { base: col, shade: colS, size: r * 1.3, ink: 2.8, detail: c => { for (let k = -1; k <= 1; k++) { const q = add(add(p, mul(d, r * 0.5)), mul(n, k * r * 0.5)); line(c, [q, add(q, mul(d, r * 0.3))], 2, 'rgba(60,20,10,.55)'); } } }, L);
}

// ======================= ZORO =======================
const ZO = { hair: '#56b84f', hairS: '#1f5a24', hairM: '#3a8a3a', skin: '#e3ad82', skinS: '#a06a48', shirt: '#f1f0ea', shirtS: '#a2a3b4', hara: '#2f6b33', haraS: '#123a16', pants: '#1b1c22', pantsS: '#050507', boot: '#0c0c10', band: '#17181e', bandS: '#000' };
export const ZSW = { wado: { hilt: '#f2f2f4', wrap: 'rgba(40,40,60,.7)', guard: '#d9b54a' }, kitetsu: { hilt: '#8b1a1a', wrap: 'rgba(255,220,200,.6)', guard: '#d9b54a' }, shusui: { hilt: '#151518', wrap: 'rgba(200,40,40,.7)', guard: '#1a1a1a', blade: '#2a2b33', bladeD: '#111216', bladeS: '#050507', dark: true } };
export function zoroBlades(J) { const fc = J.fc; return { A: dirOf(fc, J.P.sa), B: dirOf(fc, J.P.sb) }; }
export function drawZoro6(ctx, J, L, t = 0) {
  const up = norm(sub(J.neck, J.hip)), side = perp(up), fc = J.fc, DL = dimL(L);
  const cl = (base, sh, far, extra = {}) => ({ base, shade: sh, size: 40, ink: 3.2, hi: 'rgba(255,255,255,.35)', hiA: far ? 0.1 : 0.2, ...extra });
  const { A, B } = zoroBlades(J);
  const out = {}; const kh = J.koh || 0, sh = J.sheathed;
  const KO = kh > 0.5 ? { hilt: '#151518', wrap: 'rgba(200,40,40,.8)', guard: '#2a0a0a', blade: '#2a1416', bladeD: '#0d0506', bladeS: '#000', dark: true } : null;
  // far arm + Shusui (black blade)
  { const [pts, ws] = limbPts(J.shF, J.elF, J.haF, [23, 18, 7], [18, 15, 4]); shade(ctx, taperPoly(pts, ws), cl(ZO.skin, ZO.skinS, true, { grad: [J.shF[0], J.shF[1], J.haF[0], J.haF[1]] }), DL);
    if (!sh) out.B = katana(ctx, J.haF, B, 300, DL, { ...ZSW.shusui, ...(KO || {}), side: -1 });
    fistBare(ctx, J.haF, norm(sub(J.haF, J.elF)), 17, DL, '#c99670', '#7a4c30'); }
  const leg = (Hp, K, F, far) => { const [pts, ws] = limbPts(Hp, K, F, [36, 28, 7], [28, 23, 3]); const LL = far ? DL : L;
    shade(ctx, taperPoly(pts, ws), cl(far ? '#141519' : ZO.pants, ZO.pantsS, far, { hi: 'rgba(160,170,200,.5)', detail: c => { const d = norm(sub(F, K)); for (const k of [0.35, 0.65]) { const q = mix(K, F, k); line(c, [add(q, mul(perp(d), -20)), add(add(q, mul(d, 10)), mul(perp(d), 8))], 2.4, 'rgba(0,0,0,.6)'); } } }), LL);
    const foot = [add(F, [-fc * 22, -30]), add(F, [fc * 22, -30]), add(F, [fc * 54, 2]), add(F, [fc * 52, 18]), add(F, [-fc * 26, 18]), add(F, [-fc * 28, -4])];
    shade(ctx, foot, { base: ZO.boot, shade: '#000', size: 22, ink: 3, hi: 'rgba(180,180,200,.6)', hiA: 0.4 }, LL); };
  leg(J.hipF, J.knF, J.ftF, true); leg(J.hipN, J.knN, J.ftN, false);
  // torso: open white shirt + green haramaki, muscular chest
  const tp = [add(J.hip, mul(up, -10)), mix(J.hip, J.neck, 0.3), mix(J.hip, J.neck, 0.6), mix(J.hip, J.neck, 0.88), add(J.neck, mul(up, -18))];
  shade(ctx, taperPoly(tp, [50, 50, 58, 70, 64], 3), cl(ZO.shirt, ZO.shirtS, false, { size: 60, detail: c => {
    const a = add(J.neck, mul(up, -22)), b = mix(J.hip, J.neck, 0.5);
    c.fillStyle = ZO.skin; c.beginPath(); c.moveTo(...add(a, mul(side, -fc * 22))); c.lineTo(...b); c.lineTo(...add(a, mul(side, fc * 26))); c.closePath(); c.fill();
    c.fillStyle = 'rgba(120,60,30,.35)'; c.beginPath(); c.moveTo(...add(a, mul(side, -fc * 22))); c.lineTo(...b); c.lineTo(...add(b, mul(side, -fc * 8))); c.closePath(); c.fill();
    line(c, [add(a, mul(side, -fc * 22)), b, add(a, mul(side, fc * 26))], 3, 'rgba(40,40,60,.8)');
    line(c, [add(mix(J.hip, J.neck, 0.86), mul(side, -fc * 14)), add(mix(J.hip, J.neck, 0.56), mul(side, fc * 16))], 3, 'rgba(150,60,50,.85)');
    for (const k of [0.62, 0.74]) { const q = mix(J.hip, J.neck, k); line(c, [add(q, mul(side, -fc * 30)), add(q, mul(side, -fc * 6))], 2.2, 'rgba(60,40,40,.35)'); } } }), L);
  const h0 = add(J.hip, mul(up, -6)), h1 = mix(J.hip, J.neck, 0.3);
  shade(ctx, taperPoly([h0, h1], [55, 53], 3), cl(ZO.hara, ZO.haraS, false, { size: 40, hi: 'rgba(170,255,170,.4)', detail: c => { for (const k of [0.3, 0.65]) { const q = mix(h0, h1, k); line(c, [add(q, mul(side, -48)), add(q, mul(side, 48))], 2, 'rgba(0,0,0,.35)'); } } }), L);
  for (const [S, far] of [[J.shF, true], [J.shN, false]]) shade(ctx, ellPoly(S[0], S[1] + 8, 25, 23, 0, 24), cl(ZO.shirt, ZO.shirtS, far, { size: 26, ink: 0.01 }), far ? DL : L);
  shade(ctx, taperPoly([J.neck, add(J.neck, mul(up, 40))], [17, 16]), { base: ZO.skin, shade: ZO.skinS, size: 20 }, L);
  // empty scabbards on the hip
  const hipS = add(add(J.hip, mul(up, 16)), mul(side, fc * 26)); const sd = norm(add(mul(up, -0.4), mul(side, -fc * 0.92)));
  [['#8b1a1a', -10], ['#1a1a1e', 4], ['#f4f2ee', 16]].forEach(([c, o]) => { const a = add(hipS, mul(up, o * 0.6)); shade(ctx, taperPoly([a, add(a, mul(sd, 220 + o))], [7, 6], 4), { base: c, shade: '#000', size: 10, ink: 2.4, hi: 'rgba(255,255,255,.6)', hiA: 0.4 }, L); });
  if (sh) { [0, 1, 2].forEach(i => { const a = add(hipS, mul(up, (i - 1) * 8)); const hd = norm(add(mul(sd, -1), mul(up, 0.15))); shade(ctx, taperPoly([a, add(a, mul(hd, 60))], [7, 7], 4), { base: ['#8b1a1a', '#151518', '#f2f2f4'][i], shade: '#000', size: 8, ink: 2.2 }, L); }); }
  out.M = zoroHead6(ctx, J, L, t, KO);
  // near arm + Sandai Kitetsu
  if (J.armOff) { ctx.save(); const o = J.armOff; ctx.translate(J.shN[0] + o.d[0], J.shN[1] + o.d[1]); ctx.rotate(o.a); ctx.translate(-J.shN[0], -J.shN[1]); }
  { const [pts, ws] = limbPts(J.shN, J.elN, J.haN, [24, 19, 7], [19, 16, 4]); shade(ctx, taperPoly(pts, ws), cl(ZO.skin, ZO.skinS, false, { grad: [J.shN[0], J.shN[1], J.haN[0], J.haN[1]], size: 30,
      detail: c => { const d = norm(sub(J.elN, J.shN)); line(c, [add(mix(J.shN, J.elN, 0.35), mul(perp(d), 8)), add(mix(J.shN, J.elN, 0.75), mul(perp(d), 10))], 2, 'rgba(90,40,20,.4)'); } }), L);
    if (!sh) out.A = katana(ctx, J.haN, A, 300, L, { ...ZSW.kitetsu, ...(KO || {}), side: 1, glint: J.glintA || 0 });
    fistBare(ctx, J.haN, norm(sub(J.haN, J.elN)), 18, L, ZO.skin, ZO.skinS); }
  if (J.armOff) { const S = J.shN; ctx.restore(); ctx.save(); ctx.globalCompositeOperation = 'source-over'; shade(ctx, ellPoly(S[0], S[1] + 6, 22, 22, 0, 20), { base: '#f0d8cc', shade: '#b07a5a', size: 18, ink: 2.4 }, L); ctx.restore(); }
  if (kh > 0 && !sh) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (const b of [out.A, out.B, out.M]) { if (!b) continue; ctx.strokeStyle = `rgba(255,40,30,${0.35 * kh})`; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(...b[0]); ctx.lineTo(...b[1]); ctx.stroke(); ctx.strokeStyle = `rgba(255,170,140,${0.5 * kh})`; ctx.lineWidth = 2.5; ctx.stroke(); } ctx.restore(); }
  return out;
}
function zoroHead6(ctx, J, L, t, KO) {
  const r = J.hr * 0.95, fc = J.fc;
  ctx.save(); ctx.translate(J.head[0], J.head[1]); ctx.rotate((J.headTilt || 0) * fc); ctx.scale(fc, 1);
  const LL = { ...L, key: [L.key[0] * fc, L.key[1]], rimB: [L.rimB[0] * fc, L.rimB[1]] };
  // bandana tails (behind)
  const wv = J.wave ?? 1, sp = clamp(Math.abs(J.vx || 0) / 1500, 0, 1.4);
  for (const [o, ph] of [[0, 0], [0.18, 1.7]]) {
    const r0 = [-r * 0.72, -r * (0.45 - o)]; const Lt = r * (1.25 + sp * 0.4);
    const pts = []; const ws = []; for (let i = 0; i <= 10; i++) { const u = i / 10; pts.push([r0[0] - Lt * u, r0[1] + u * r * (0.35 - sp * 0.3) + Math.sin(t * 13 * wv + u * 4 + ph) * r * 0.12 * u]); ws.push(lerp(r * 0.11, r * 0.05, u)); }
    shade(ctx, taperPoly(pts, ws, 4), { base: ZO.band, shade: ZO.bandS, size: r * 0.12, ink: 2.4, hi: 'rgba(160,160,190,.6)', hiA: 0.5 }, LL);
  }
  const sk = catmull([[-0.82, -0.1], [-0.78, -0.58], [-0.4, -0.92], [0.15, -0.96], [0.6, -0.72], [0.82, -0.28], [0.85, 0.12], [0.78, 0.48], [0.56, 0.8], [0.3, 0.98], [0.0, 0.96], [-0.3, 0.74], [-0.6, 0.48], [-0.8, 0.2]].map(([x, y]) => [x * r, y * r]), 6);
  shade(ctx, sk, { base: ZO.skin, shade: ZO.skinS, size: r * 0.7, ink: 3.6, detail: c => { c.fillStyle = 'rgba(80,30,20,.18)'; c.beginPath(); c.ellipse(r * 0.3, -r * 0.12, r * 0.6, r * 0.18, 0, 0, TAU); c.fill(); } }, LL);
  shade(ctx, ellPoly(-r * 0.58, r * 0.14, r * 0.13, r * 0.2, 0.2, 20), { base: ZO.skin, shade: ZO.skinS, size: r * 0.18, ink: 2.6 }, LL);
  for (let i = 0; i < 3; i++) { ctx.strokeStyle = '#e7c34a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-r * 0.6 - 2, r * 0.3 + i * 7); ctx.lineTo(-r * 0.6 - 2, r * 0.3 + i * 7 + 16); ctx.stroke(); }
  // short spiky hair, then the black bandana over it
  const Hh = []; for (let i = 0; i < 11; i++) { const a = -Math.PI * 0.98 + i / 10 * Math.PI * 0.95; Hh.push([Math.cos(a) * r * 0.86, Math.sin(a) * r * 0.86 - r * 0.06], [Math.cos(a) * r * 1.1 + Math.cos(a + 1.4) * r * 0.06, Math.sin(a) * r * 1.08 - r * 0.1 + Math.sin(a + 1.4) * r * 0.06]); }
  shade(ctx, [[-r * 0.86, r * 0.05], ...Hh, [r * 0.8, -r * 0.3], [r * 0.6, -r * 0.42], [r * 0.2, -r * 0.5], [-r * 0.2, -r * 0.44], [-r * 0.5, -r * 0.22], [-r * 0.62, r * 0.05]], { base: ZO.hair, shade: ZO.hairS, mid: ZO.hairM, size: r * 0.4, ink: 3.2, hi: '#a8f0a0', hiA: 0.6 }, LL);
  const band = catmull([[-0.9, -0.12], [-0.88, -0.62], [-0.5, -1.02], [0.1, -1.1], [0.62, -0.88], [0.9, -0.48], [0.86, -0.3], [0.5, -0.4], [0.1, -0.44], [-0.4, -0.36], [-0.72, -0.12]].map(([x, y]) => [x * r, y * r]), 5);
  shade(ctx, band, { base: ZO.band, shade: ZO.bandS, mid: '#0b0b10', size: r * 0.4, ink: 3.2, hi: 'rgba(150,160,200,.7)', hiA: 0.55, detail: c => { c.strokeStyle = 'rgba(120,120,150,.45)'; c.lineWidth = 2; for (const [a, b] of [[-0.6, -0.5], [-0.1, -0.6], [0.4, -0.55]]) { c.beginPath(); c.moveTo(a * r, b * r); c.quadraticCurveTo((a + 0.15) * r, (b - 0.3) * r, (a + 0.3) * r, (b - 0.4) * r); c.stroke(); } } }, LL);
  // knot at the back
  shade(ctx, ellPoly(-r * 0.78, -r * 0.4, r * 0.13, r * 0.1, 0.3, 16), { base: ZO.band, shade: '#000', size: r * 0.1, ink: 2.4 }, LL);
  const ink = (w, c = INK) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; };
  // shadow of the bandana over the eyes
  ctx.fillStyle = 'rgba(40,10,10,.32)'; ctx.beginPath(); ctx.ellipse(r * 0.25, -r * 0.2, r * 0.75, r * 0.16, 0, 0, TAU); ctx.fill();
  // scarred left eye (closed) + fierce open eye
  ink(3.6); ctx.beginPath(); ctx.moveTo(-r * 0.16, r * 0.0); ctx.quadraticCurveTo(r * 0.02, r * 0.05, r * 0.18, r * 0.0); ctx.stroke();
  ink(3.4, 'rgba(150,50,40,.95)'); ctx.beginPath(); ctx.moveTo(r * 0.08, -r * 0.32); ctx.lineTo(-r * 0.04, r * 0.36); ctx.stroke();
  const ex = r * 0.53, ey = -r * 0.01, open = J.eyeOpen ?? 1;
  ctx.beginPath(); ctx.moveTo(ex - r * 0.17, ey + r * 0.02); ctx.lineTo(ex + r * 0.04, ey - r * 0.09 * open); ctx.lineTo(ex + r * 0.2, ey - r * 0.04 * open); ctx.lineTo(ex + r * 0.02, ey + r * 0.06 * open); ctx.closePath(); ctx.fillStyle = '#fbf7ee'; ctx.fill();
  ctx.save(); ctx.clip(); ctx.fillStyle = '#1a2a10'; ctx.beginPath(); ctx.arc(ex + r * 0.03, ey - r * 0.01, r * 0.055, 0, TAU); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ex + r * 0.015, ey - r * 0.03, r * 0.015, 0, TAU); ctx.fill(); ctx.restore();
  ink(4.4); ctx.beginPath(); ctx.moveTo(ex - r * 0.2, ey + r * 0.03); ctx.lineTo(ex + r * 0.04, ey - r * 0.1 * open); ctx.lineTo(ex + r * 0.22, ey - r * 0.05 * open); ctx.stroke();
  if (J.eyeGlint) glow(ctx, ex + r * 0.03, ey, r * 0.5 * J.eyeGlint, '255,60,40', 0.9 * J.eyeGlint);
  // brows, sharp and angry
  ink(5.5); ctx.beginPath(); ctx.moveTo(-r * 0.24, -r * 0.2); ctx.lineTo(r * 0.22, -r * 0.1); ctx.moveTo(r * 0.36, -r * 0.13); ctx.lineTo(r * 0.74, -r * 0.24); ctx.stroke();
  ink(2.6); ctx.beginPath(); ctx.moveTo(r * 0.4, r * 0.16); ctx.lineTo(r * 0.47, r * 0.32); ctx.lineTo(r * 0.38, r * 0.34); ctx.stroke();
  ink(2, 'rgba(90,40,20,.6)'); ctx.beginPath(); ctx.moveTo(r * 0.12, r * 0.38); ctx.quadraticCurveTo(r * 0.18, r * 0.5, r * 0.14, r * 0.6); ctx.stroke();
  // Wado Ichimonji bitten in the mouth
  const mh = [r * 0.36, r * 0.6]; const md = [Math.cos(0.1), Math.sin(0.1)];
  const blade = (J.sheathed || J.noMouth) ? null : katana(ctx, mh, md, 290, LL, { ...ZSW.wado, ...(KO || {}), side: 1, back: 42, glint: J.glintM || 0 });
  if (!blade) { ctx.fillStyle = '#3a0e10'; ctx.beginPath(); ctx.moveTo(r * 0.16, r * 0.6); ctx.quadraticCurveTo(r * 0.34, r * (J.expr === 'shock' ? 0.8 : 0.66), r * 0.5, r * 0.58); ctx.quadraticCurveTo(r * 0.34, r * 0.6, r * 0.16, r * 0.6); ctx.fill(); ink(3.4); ctx.beginPath(); ctx.moveTo(r * 0.14, r * 0.6); ctx.quadraticCurveTo(r * 0.34, r * 0.56, r * 0.52, r * 0.57); ctx.stroke(); ctx.restore(); return null; }
  // lips + gritted teeth over the handle
  ctx.fillStyle = '#3a0e10'; ctx.beginPath(); ctx.moveTo(r * 0.14, r * 0.55); ctx.lineTo(r * 0.5, r * 0.53); ctx.lineTo(r * 0.5, r * 0.68); ctx.lineTo(r * 0.16, r * 0.68); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fbfaf4'; ctx.fillRect(r * 0.18, r * 0.545, r * 0.3, r * 0.045); ctx.fillRect(r * 0.18, r * 0.635, r * 0.3, r * 0.04);
  ink(1.6, 'rgba(60,60,70,.8)'); for (let i = 1; i < 5; i++) { ctx.beginPath(); ctx.moveTo(r * (0.18 + i * 0.06), r * 0.545); ctx.lineTo(r * (0.18 + i * 0.06), r * 0.59); ctx.moveTo(r * (0.18 + i * 0.06), r * 0.635); ctx.lineTo(r * (0.18 + i * 0.06), r * 0.675); ctx.stroke(); }
  // re-draw the handle segment in front of the lower teeth row
  ink(3.4); ctx.beginPath(); ctx.moveTo(r * 0.12, r * 0.54); ctx.quadraticCurveTo(r * 0.3, r * 0.5, r * 0.52, r * 0.52); ctx.moveTo(r * 0.14, r * 0.69); ctx.quadraticCurveTo(r * 0.32, r * 0.72, r * 0.52, r * 0.68); ctx.stroke();
  ctx.restore();
  // blade line in world coordinates (for trails / clashes)
  const T = (p) => { const x = p[0] * fc, y = p[1]; const a = (J.headTilt || 0) * fc, c = Math.cos(a), s = Math.sin(a); return [J.head[0] + x * c - y * s, J.head[1] + x * s + y * c]; };
  return [T(blade[0]), T(blade[1])];
}

// ======================= MUSASHI =======================
const MU = { skin: '#d49a70', skinS: '#8c5636', skinM: '#b47a54', kim: '#55473f', kimD: '#3e332d', kimS: '#1c1512', kimM: '#2f2621', obi: '#151110', hak: '#2b2a33', hakD: '#1d1c24', hakS: '#08080c', hair: '#141218', hairS: '#000000', hairM: '#0a090c' };
export function musashiBlade(J) { return dirOf(J.fc, J.P.sa); }
export function drawMusashi(ctx, J, L, t = 0) {
  const up = norm(sub(J.neck, J.hip)), side = perp(up), fc = J.fc, DL = dimL(L);
  const sp = clamp((J.vx || 0) * -fc / 1500, -1, 1.4);
  const sleeve = (S, E, Hn, far) => { // wide kimono sleeve hanging from the upper arm
    const d = norm(sub(E, S)); const hang = [lerp(-fc * 40, -fc * 140, clamp(sp, 0, 1)) + Math.sin(t * 7 + (far ? 1 : 0)) * 10, 120];
    const a = mix(S, E, 0.1), b = add(E, mul(norm(sub(Hn, E)), 26));
    const P = [...bez(add(a, mul(perp(d), 26)), add(mix(a, b, 0.5), mul(perp(d), 34)), add(b, mul(perp(d), 30)), add(b, mul(perp(d), 18)), 8),
      ...bez(add(b, mul(perp(d), -20)), add(add(b, hang), [0, -20]), add(add(b, hang), [fc * 30, 10]), add(add(mix(a, b, 0.55), hang), [0, -10]), 8),
      ...bez(add(mix(a, b, 0.4), mul(perp(d), -30)), add(a, mul(perp(d), -30)), add(a, mul(perp(d), -10)), add(a, mul(perp(d), 20)), 6)];
    shade(ctx, P, { base: far ? MU.kimD : MU.kim, shade: MU.kimS, mid: MU.kimM, size: 46, ink: 3.2, hi: 'rgba(255,220,190,.35)', hiA: far ? 0.08 : 0.18,
      detail: c => { for (const k of [0.35, 0.6]) { const q = mix(a, b, k); line(c, [q, add(q, mul(hang, 0.7))], 3, 'rgba(0,0,0,.45)'); } } }, far ? DL : L);
  };
  const arm = (S, E, Hn, far) => { const [pts, ws] = limbPts(S, E, Hn, [27, 22, 8], [22, 18, 5]); shade(ctx, taperPoly(pts, ws), { base: far ? '#b98159' : MU.skin, shade: MU.skinS, mid: MU.skinM, size: 34, ink: 3.2 }, far ? DL : L); };
  const blade = musashiBlade(J);
  // far arm (behind)
  arm(J.shF, J.elF, J.haF, true); let b2 = null;
  if (J.two) { b2 = katana(ctx, J.haF, dirOf(fc, J.P.sb), 300 * (J.blen || 1), DL, { hilt: '#1d1a18', wrap: 'rgba(210,190,150,.7)', guard: '#2a2622', side: -1, sori: 0.05 }); fistBare(ctx, J.haF, norm(sub(J.haF, J.elF)), 19, DL, '#b98159', MU.skinS); }
  sleeve(J.shF, J.elF, J.haF, true);
  // legs in wide hakama
  const leg = (Hp, K, F, far) => { const [pts, ws] = limbPts(Hp, K, F, [44, 40, 8], [40, 48, 4]); const LL = far ? DL : L;
    shade(ctx, taperPoly(pts, ws), { base: far ? MU.hakD : MU.hak, shade: MU.hakS, size: 50, ink: 3.2, hi: 'rgba(180,180,220,.4)', hiA: 0.15,
      detail: c => { for (const k of [0.25, 0.55, 0.8]) { const q = mix(Hp, F, k); line(c, [q, add(q, [fc * 6, 90])], 3, 'rgba(0,0,0,.5)'); } } }, LL);
    const foot = [add(F, [-fc * 20, -14]), add(F, [fc * 30, -12]), add(F, [fc * 52, 6]), add(F, [fc * 48, 16]), add(F, [-fc * 24, 16])];
    shade(ctx, foot, { base: far ? '#a5714d' : MU.skin, shade: MU.skinS, size: 18, ink: 2.8 }, LL);
    line(ctx, [add(F, [-fc * 24, 18]), add(F, [fc * 50, 18])], 6, '#3d2a18'); line(ctx, [add(F, [fc * 10, -10]), add(F, [fc * 24, 12])], 4, '#c8b48a'); };
  leg(J.hipF, J.knF, J.ftF, true); leg(J.hipN, J.knN, J.ftN, false);
  // hakama flare connecting the legs
  { const kM = mix(J.knN, J.knF, 0.5); const P = [...bez(add(J.hip, mul(side, -52)), add(J.hipF, [0, 60]), add(J.knF, [0, 10]), add(J.knF, [-fc * 10, 60]), 8), add(kM, [0, 80]), ...bez(add(J.knN, [fc * 10, 60]), add(J.knN, [0, 10]), add(J.hipN, [0, 60]), add(J.hip, mul(side, 52)), 8)];
    shade(ctx, P, { base: MU.hak, shade: MU.hakS, size: 54, ink: 3.2, detail: c => { line(c, [J.hip, add(kM, [0, 70])], 3, 'rgba(0,0,0,.5)'); } }, L); }
  // torso: kimono, V collar with bare chest
  const tp = [add(J.hip, mul(up, -14)), mix(J.hip, J.neck, 0.3), mix(J.hip, J.neck, 0.6), mix(J.hip, J.neck, 0.88), add(J.neck, mul(up, -22))];
  shade(ctx, taperPoly(tp, [60, 60, 68, 80, 74], 3), { base: MU.kim, baseD: MU.kimD, grad: [J.neck[0], J.neck[1], J.hip[0], J.hip[1]], shade: MU.kimS, mid: MU.kimM, size: 66, ink: 3.4, hi: 'rgba(255,220,190,.35)', hiA: 0.2,
    detail: c => {
      const a = add(J.neck, mul(up, -26)), b = mix(J.hip, J.neck, 0.45);
      c.fillStyle = MU.skin; c.beginPath(); c.moveTo(...add(a, mul(side, -fc * 34))); c.lineTo(...b); c.lineTo(...add(a, mul(side, fc * 36))); c.closePath(); c.fill();
      c.fillStyle = 'rgba(90,40,20,.35)'; c.beginPath(); c.moveTo(...add(a, mul(side, -fc * 34))); c.lineTo(...b); c.lineTo(...add(b, mul(side, -fc * 10))); c.closePath(); c.fill();
      line(c, [mix(a, b, 0.25), mix(a, b, 0.6)], 2.4, 'rgba(90,40,20,.6)');
      for (const s of [-1, 1]) line(c, [add(a, mul(side, s * fc * 36)), add(b, mul(side, s * fc * 2))], 9, '#2a211c');
      for (const k of [0.2, 0.7]) { const q = mix(J.hip, J.neck, k); line(c, [add(q, mul(side, -50)), add(add(q, mul(up, 20)), mul(side, 30))], 2.6, 'rgba(0,0,0,.45)'); } } }, L);
  { const o0 = add(J.hip, mul(up, 6)), o1 = add(J.hip, mul(up, 46)); shade(ctx, taperPoly([o0, o1], [64, 62], 3), { base: MU.obi, shade: '#000', size: 26, ink: 3, hi: 'rgba(200,180,150,.5)', hiA: 0.25 }, L); }
  for (const [S, far] of [[J.shF, true], [J.shN, false]]) shade(ctx, ellPoly(S[0], S[1] + 10, 32, 28, 0, 24), { base: far ? MU.kimD : MU.kim, shade: MU.kimS, size: 30, ink: 0.01 }, far ? DL : L);
  shade(ctx, taperPoly([J.neck, add(J.neck, mul(up, 44))], [24, 23]), { base: MU.skin, shade: MU.skinS, size: 26, ink: 3 }, L);
  musashiHead(ctx, J, L, t, sp);
  // near arm + katana (two-handed when the hands are close)
  arm(J.shN, J.elN, J.haN, false);
  const bl = J.noSword ? null : katana(ctx, J.haN, blade, 330 * (J.blen || 1), L, { hilt: '#1d1a18', wrap: 'rgba(210,190,150,.7)', guard: '#2a2622', side: 1, sori: 0.05, glint: J.glintA || 0 });
  const d = norm(sub(J.haN, J.elN)); fistBare(ctx, J.haN, d, 20, L, MU.skin, MU.skinS);
  if (!J.two && !J.noSword && len(sub(J.haF, J.haN)) < 120) fistBare(ctx, sub(J.haN, mul(blade, 40)), d, 19, L, '#c88c64', MU.skinS);
  sleeve(J.shN, J.elN, J.haN, false);
  return { A: bl, B: b2 };
}
function musashiHead(ctx, J, L, t, sp) {
  const r = J.hr * 1.02, fc = J.fc;
  ctx.save(); ctx.translate(J.head[0], J.head[1]); ctx.rotate((J.headTilt || 0) * fc); ctx.scale(fc, 1);
  const LL = { ...L, key: [L.key[0] * fc, L.key[1]], rimB: [L.rimB[0] * fc, L.rimB[1]] };
  const hairO = { base: MU.hair, shade: MU.hairS, mid: MU.hairM, size: r * 0.35, ink: 3.2, hi: '#7a7a9c', hiA: 0.55 };
  const w = (k) => Math.sin(t * 6 + k * 1.3) * 0.05 + sp * 0.12;
  // ---- wild mane swept back + thick tied tail (behind skull)
  const back = [[-0.55, -0.85, 3.05, 1.05, 0.3, -0.3], [-0.2, -1.0, 3.3, 1.0, 0.3, -0.22], [0.15, -1.02, 3.5, 0.85, 0.28, -0.15], [-0.8, -0.5, 2.85, 0.95, 0.3, -0.28],
    [-0.88, -0.1, 2.6, 0.8, 0.28, -0.22], [-0.82, 0.25, 2.35, 0.6, 0.22, -0.2], [0.45, -0.9, 3.7, 0.65, 0.24, -0.1], [-0.4, -0.95, 2.6, 0.7, 0.2, 0.3]];
  const tail = lock([-r * 0.95, -r * 0.5], Math.PI * 0.92 + w(9), r * (1.45 + sp * 0.35), r * 0.26, -0.28 + Math.sin(t * 5) * 0.07);
  const tail2 = lock([-r * 1.0, -r * 0.45], Math.PI * 0.8 + w(11), r * (1.1 + sp * 0.3), r * 0.18, 0.2 + Math.sin(t * 6 + 1) * 0.07);
  const backP = [tail, tail2, ...back.map(([x, y, a, Ln, ww, b], k) => lock([x * r, y * r], a + w(k), Ln * r, ww * r, b))];
  shadeMulti(ctx, backP, hairO, LL);
  // ---- angular, weathered skull: high cheekbone, square jaw, strong chin (3/4 to the right)
  const sk = catmull([[-0.84, -0.12], [-0.78, -0.62], [-0.4, -0.96], [0.15, -1.0], [0.58, -0.8], [0.8, -0.42], [0.86, -0.12], [0.98, 0.08], [0.88, 0.22], [0.86, 0.42], [0.8, 0.66], [0.62, 0.9], [0.4, 1.02], [0.12, 1.0], [-0.14, 0.86], [-0.42, 0.62], [-0.66, 0.36], [-0.82, 0.12]].map(([x, y]) => [x * r, y * r]), 6);
  shade(ctx, sk, { base: MU.skin, baseD: '#c28a62', grad: [0, -r, 0, r], shade: MU.skinS, mid: MU.skinM, size: r * 0.75, ink: 3.8, detail: c => {
    // planes: temple, cheek hollow under the cheekbone, jaw shadow
    c.fillStyle = 'rgba(100,45,25,.28)';
    c.beginPath(); c.moveTo(r * 0.2, r * 0.3); c.quadraticCurveTo(r * 0.45, r * 0.42, r * 0.66, r * 0.3); c.quadraticCurveTo(r * 0.55, r * 0.55, r * 0.3, r * 0.55); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(-r * 0.55, r * 0.2); c.quadraticCurveTo(-r * 0.1, r * 0.7, r * 0.35, r * 1.0); c.lineTo(r * 0.1, r * 1.0); c.quadraticCurveTo(-r * 0.3, r * 0.75, -r * 0.6, r * 0.35); c.closePath(); c.fill();
    // stubble field on the jaw
    c.fillStyle = 'rgba(30,20,20,.3)'; for (let i = 0; i < 160; i++) { const x = r * (-0.15 + 0.95 * ((Math.sin(i * 12.9898) * 43758.5453) % 1 + 1) % 1), y = r * (0.5 + 0.5 * ((Math.sin(i * 78.233) * 12345.678) % 1 + 1) % 1);
      const inJaw = y > r * 0.48 && (y < r * 0.98 - Math.max(0, x - r * 0.5) * 0.8) && !(x > r * 0.15 && x < r * 0.8 && y > r * 0.55 && y < r * 0.75); if (inJaw) { c.beginPath(); c.arc(x, y, 1.3 + (i % 3) * 0.4, 0, TAU); c.fill(); } }
    // eye sockets: deep shadow band under the heavy brow
    c.fillStyle = 'rgba(60,20,10,.34)'; c.beginPath(); c.ellipse(r * 0.08, -r * 0.04, r * 0.26, r * 0.13, -0.05, 0, TAU); c.fill(); c.beginPath(); c.ellipse(r * 0.62, -r * 0.05, r * 0.17, r * 0.11, 0.05, 0, TAU); c.fill();
    // old scars (Baki-style)
    c.strokeStyle = 'rgba(140,70,50,.75)'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(-r * 0.35, -r * 0.5); c.lineTo(-r * 0.12, r * 0.15); c.moveTo(r * 0.55, r * 0.5); c.lineTo(r * 0.74, r * 0.7); c.stroke();
  } }, LL);
  // ear: smaller, set back
  shade(ctx, ellPoly(-r * 0.55, r * 0.1, r * 0.1, r * 0.17, 0.25, 20), { base: MU.skin, shade: MU.skinS, size: r * 0.14, ink: 2.6, detail: c => { c.strokeStyle = 'rgba(110,50,30,.75)'; c.lineWidth = 2; c.beginPath(); c.arc(-r * 0.55, r * 0.1, r * 0.055, -1.3, 1.5); c.stroke(); } }, LL);
  // ---- front hair: spiky fringe and loose strands over the forehead
  const cap = catmull([[-0.9, -0.2], [-0.85, -0.72], [-0.42, -1.08], [0.2, -1.1], [0.66, -0.88], [0.9, -0.55], [0.7, -0.5], [0.52, -0.6], [0.36, -0.46], [0.18, -0.58], [0.0, -0.44], [-0.2, -0.56], [-0.42, -0.36], [-0.66, -0.22]].map(([x, y]) => [x * r, y * r]), 5);
  const strands = [[0.62, -0.6, 1.45, 0.5, 0.06, 0.35], [0.3, -0.58, 1.7, 0.48, 0.06, 0.3], [0.05, -0.55, 1.95, 0.4, 0.05, -0.2], [0.8, -0.55, 1.1, 0.35, 0.05, 0.4]].map(([x, y, a, Ln, ww, b], k) => lock([x * r, y * r], a + w(3 + k), Ln * r, ww * r, b));
  shadeMulti(ctx, [cap, ...strands], { ...hairO, detail: c => { c.strokeStyle = 'rgba(120,120,160,.45)'; c.lineWidth = 2; for (const [a, b, d] of [[-0.5, -0.5, -0.9], [-0.1, -0.55, -1.0], [0.35, -0.6, -0.9]]) { c.beginPath(); c.moveTo(a * r, b * r); c.quadraticCurveTo((a + 0.1) * r, (b - 0.25) * r, (a + 0.25) * r, d * r); c.stroke(); } } }, LL);
  const ink = (wd, c = INK) => { ctx.strokeStyle = c; ctx.lineWidth = wd; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; };
  // ---- eyes: narrow, sharp almond with tiny pupils (predator look)
  const eye = (ex, ey, s) => {
    const W2 = r * 0.17 * s, Hh = r * 0.065;
    ctx.save(); ctx.beginPath(); ctx.moveTo(ex - W2, ey + Hh * 0.3); ctx.quadraticCurveTo(ex - W2 * 0.2, ey - Hh * 1.3, ex + W2, ey - Hh * 0.6); ctx.quadraticCurveTo(ex + W2 * 0.2, ey + Hh * 1.1, ex - W2, ey + Hh * 0.3); ctx.closePath();
    ctx.fillStyle = '#f7f1e2'; ctx.fill(); ctx.clip();
    ctx.fillStyle = '#3a2412'; ctx.beginPath(); ctx.arc(ex + W2 * 0.15, ey - Hh * 0.1, Hh * 1.05, 0, TAU); ctx.fill();
    ctx.fillStyle = '#080402'; ctx.beginPath(); ctx.arc(ex + W2 * 0.15, ey - Hh * 0.1, Hh * 0.45, 0, TAU); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ex + W2 * 0.02, ey - Hh * 0.45, Hh * 0.28, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(40,10,0,.4)'; ctx.fillRect(ex - W2, ey - Hh * 1.6, W2 * 2, Hh * 0.9); ctx.restore();
    ink(4.6 * s); ctx.beginPath(); ctx.moveTo(ex - W2 * 1.1, ey + Hh * 0.4); ctx.quadraticCurveTo(ex - W2 * 0.2, ey - Hh * 1.45, ex + W2 * 1.15, ey - Hh * 0.7); ctx.stroke();
    ink(1.8, 'rgba(70,30,15,.8)'); ctx.beginPath(); ctx.moveTo(ex - W2 * 0.7, ey + Hh * 0.9); ctx.quadraticCurveTo(ex + W2 * 0.1, ey + Hh * 1.3, ex + W2 * 0.8, ey + Hh * 0.2); ctx.stroke();
    // crow's feet
    ink(1.6, 'rgba(90,40,20,.6)'); ctx.beginPath(); ctx.moveTo(ex + W2 * 1.2, ey - Hh * 0.2); ctx.lineTo(ex + W2 * 1.55, ey - Hh * 0.6); ctx.moveTo(ex + W2 * 1.2, ey + Hh * 0.1); ctx.lineTo(ex + W2 * 1.55, ey + Hh * 0.4); ctx.stroke();
  };
  eye(r * 0.1, -r * 0.03, 1); eye(r * 0.63, -r * 0.04, 0.7);
  // heavy angled brows, knitted
  ctx.fillStyle = INK; for (const [x0, x1, y0, y1, th] of [[-r * 0.14, r * 0.34, -r * 0.13, -r * 0.2, r * 0.07], [r * 0.48, r * 0.8, -r * 0.2, -r * 0.16, r * 0.055]]) {
    ctx.beginPath(); ctx.moveTo(x0, y0 + th * 0.3); ctx.quadraticCurveTo((x0 + x1) / 2, y0 - th * 0.8, x1, y1 - th * 0.4); ctx.lineTo(x1, y1 + th * 0.2); ctx.quadraticCurveTo((x0 + x1) / 2, y0 + th * 0.2, x0, y0 + th); ctx.closePath(); ctx.fill(); }
  if (J.eyeGlint) { glow(ctx, r * 0.12, -r * 0.04, r * 0.55 * J.eyeGlint, '255,200,120', 0.95 * J.eyeGlint); }
  // nose: strong bridge, hooked tip, nostril
  ink(3.2); ctx.beginPath(); ctx.moveTo(r * 0.38, -r * 0.06); ctx.quadraticCurveTo(r * 0.5, r * 0.12, r * 0.6, r * 0.3); ctx.quadraticCurveTo(r * 0.52, r * 0.37, r * 0.42, r * 0.34); ctx.stroke();
  ink(2.2, 'rgba(60,20,10,.75)'); ctx.beginPath(); ctx.arc(r * 0.46, r * 0.32, r * 0.035, 0, TAU); ctx.stroke();
  // nasolabial folds
  ink(2.2, 'rgba(90,40,20,.65)'); ctx.beginPath(); ctx.moveTo(r * 0.36, r * 0.4); ctx.quadraticCurveTo(r * 0.22, r * 0.55, r * 0.26, r * 0.72); ctx.moveTo(r * 0.7, r * 0.4); ctx.quadraticCurveTo(r * 0.8, r * 0.55, r * 0.74, r * 0.68); ctx.stroke();
  const ex = J.expr || 'calm';
  if (ex === 'grin' || ex === 'hurt') {
    // wide feral grin, teeth bared
    ctx.fillStyle = '#2a0907'; ctx.beginPath(); ctx.moveTo(r * 0.18, r * 0.6); ctx.quadraticCurveTo(r * 0.48, r * 0.68, r * 0.8, r * 0.5); ctx.quadraticCurveTo(r * 0.52, r * (ex === 'hurt' ? 0.9 : 0.84), r * 0.2, r * 0.66); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f6efdc'; ctx.beginPath(); ctx.moveTo(r * 0.2, r * 0.61); ctx.quadraticCurveTo(r * 0.48, r * 0.69, r * 0.78, r * 0.52); ctx.lineTo(r * 0.74, r * 0.59); ctx.quadraticCurveTo(r * 0.47, r * 0.73, r * 0.23, r * 0.65); ctx.closePath(); ctx.fill();
    ink(1.4, 'rgba(80,60,50,.8)'); for (let i = 1; i < 7; i++) { const u = i / 7; const x = lerp(r * 0.22, r * 0.76, u), y = lerp(r * 0.63, r * 0.55, u) + Math.sin(u * Math.PI) * r * 0.05; ctx.beginPath(); ctx.moveTo(x, y - r * 0.03); ctx.lineTo(x, y + r * 0.04); ctx.stroke(); }
    ctx.fillStyle = '#f6efdc'; ctx.beginPath(); ctx.moveTo(r * 0.3, r * 0.79); ctx.quadraticCurveTo(r * 0.5, r * 0.84, r * 0.7, r * 0.66); ctx.lineTo(r * 0.66, r * 0.63); ctx.quadraticCurveTo(r * 0.5, r * 0.76, r * 0.32, r * 0.75); ctx.closePath(); ctx.fill();
    ink(3.6); ctx.beginPath(); ctx.moveTo(r * 0.16, r * 0.6); ctx.quadraticCurveTo(r * 0.48, r * 0.68, r * 0.82, r * 0.48); ctx.stroke();
    ink(2.4, 'rgba(90,40,20,.7)'); ctx.beginPath(); ctx.moveTo(r * 0.82, r * 0.48); ctx.lineTo(r * 0.86, r * 0.42); ctx.stroke();
  } else { ink(4.2); ctx.beginPath(); ctx.moveTo(r * 0.2, r * 0.64); ctx.quadraticCurveTo(r * 0.45, r * 0.62, r * 0.74, r * 0.57); ctx.stroke(); ink(2, 'rgba(90,40,20,.6)'); ctx.beginPath(); ctx.moveTo(r * 0.34, r * 0.76); ctx.quadraticCurveTo(r * 0.46, r * 0.79, r * 0.6, r * 0.74); ctx.stroke(); }
  if (ex === 'hurt') { ctx.fillStyle = 'rgba(160,20,20,.85)'; ctx.beginPath(); ctx.moveTo(r * 0.2, r * 0.66); ctx.quadraticCurveTo(r * 0.16, r * 0.8, r * 0.2, r * 0.95); ctx.lineTo(r * 0.23, r * 0.95); ctx.quadraticCurveTo(r * 0.21, r * 0.8, r * 0.24, r * 0.67); ctx.fill(); }
  ctx.restore();
}
