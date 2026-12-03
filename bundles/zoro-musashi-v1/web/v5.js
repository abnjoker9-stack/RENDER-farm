// ===== HITSTOP v5 character renderer: volumetric cel bodies, dual rim light =====
import { TAU, clamp, lerp, sub, add, mul, norm, mix, len, rg, lg, glow, rng } from './core.js';
import { gojoHead } from './char.js';
export const INK = '#06070d';

// ---------- polygon helpers ----------
export function taperPoly(pts, ws, capN = 8) {
  const n = pts.length, A = [], B = [];
  for (let i = 0; i < n; i++) {
    let d; if (i === 0) d = norm(sub(pts[1], pts[0])); else if (i === n - 1) d = norm(sub(pts[i], pts[i - 1]));
    else { const a = norm(sub(pts[i], pts[i - 1])), b = norm(sub(pts[i + 1], pts[i])); const s = add(a, b); d = len(s) < 0.2 ? a : norm(s); }
    const nn = [-d[1], d[0]]; A.push(add(pts[i], mul(nn, ws[i]))); B.push(sub(pts[i], mul(nn, ws[i])));
  }
  const out = [...A];
  const de = norm(sub(pts[n - 1], pts[n - 2])), ae = Math.atan2(de[1], de[0]);
  for (let k = 1; k < capN; k++) { const a = ae + Math.PI / 2 - Math.PI * k / capN; out.push([pts[n - 1][0] + Math.cos(a) * ws[n - 1], pts[n - 1][1] + Math.sin(a) * ws[n - 1]]); }
  for (let i = n - 1; i >= 0; i--) out.push(B[i]);
  const ds = norm(sub(pts[1], pts[0])), as = Math.atan2(ds[1], ds[0]);
  for (let k = 1; k < capN; k++) { const a = as - Math.PI / 2 - Math.PI * k / capN; out.push([pts[0][0] + Math.cos(a) * ws[0], pts[0][1] + Math.sin(a) * ws[0]]); }
  return out;
}
export function ellPoly(cx, cy, rx, ry, rot = 0, n = 48) { const o = []; for (let i = 0; i < n; i++) { const a = i / n * TAU, x = Math.cos(a) * rx, y = Math.sin(a) * ry; o.push([cx + x * Math.cos(rot) - y * Math.sin(rot), cy + x * Math.sin(rot) + y * Math.cos(rot)]); } return o; }
export function path(ctx, P, dx = 0, dy = 0) { ctx.beginPath(); ctx.moveTo(P[0][0] + dx, P[0][1] + dy); for (let i = 1; i < P.length; i++) ctx.lineTo(P[i][0] + dx, P[i][1] + dy); ctx.closePath(); }
// bezier sampler -> polyline
export function bez(p0, p1, p2, p3, n = 16) { const o = []; for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t; o.push([u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0], u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1]]); } return o; }

// ---------- the core shading pass ----------
// L: {key:[x,y] unit dir TOWARD key light, keyC, rimB:[dir], rimBC, shadeK, amb}
export function shade(ctx, P, o, L) {
  const s = o.size || 30;
  ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  if (!o.noInk) { path(ctx, P); ctx.strokeStyle = INK; ctx.lineWidth = (o.ink ?? 3.4) * 2; ctx.stroke(); }
  path(ctx, P);
  if (o.grad) { const [x0, y0, x1, y1] = o.grad; ctx.fillStyle = lg(ctx, x0, y0, x1, y1, [[0, o.base], [1, o.baseD || o.base]]); } else ctx.fillStyle = o.base;
  ctx.fill();
  ctx.save(); path(ctx, P); ctx.clip();
  // core shadow: everything not covered by the shape shifted toward the key light
  if (o.shade) {
    ctx.fillStyle = o.shade; ctx.fill();
    const k = s * (L.shadeK ?? 0.55);
    path(ctx, P, L.key[0] * k, L.key[1] * k);
    ctx.fillStyle = o.grad ? lg(ctx, o.grad[0], o.grad[1], o.grad[2], o.grad[3], [[0, o.base], [1, o.baseD || o.base]]) : o.base; ctx.fill();
    // soft terminator
    ctx.globalAlpha = 0.35; path(ctx, P, L.key[0] * k * 0.55, L.key[1] * k * 0.55); ctx.fillStyle = o.mid || o.shade; ctx.fill(); ctx.globalAlpha = 1;
    path(ctx, P, L.key[0] * k * 1.25, L.key[1] * k * 1.25); ctx.fillStyle = o.grad ? lg(ctx, o.grad[0], o.grad[1], o.grad[2], o.grad[3], [[0, o.base], [1, o.baseD || o.base]]) : o.base; ctx.fill();
  }
  if (o.hi) { // specular band
    ctx.globalAlpha = o.hiA ?? 0.5; path(ctx, P, -L.key[0] * s * 0.18, -L.key[1] * s * 0.18); ctx.lineWidth = s * 0.16; ctx.strokeStyle = o.hi; ctx.stroke(); ctx.globalAlpha = 1;
  }
  if (o.detail) o.detail(ctx);
  // rims: stroke outline shifted AWAY from the light, clipped inside => crescent on lit edge
  ctx.restore();
  const rimW = o.rimW ?? Math.max(2, s * 0.075);
  if (L.keyC && o.rim !== false) rimPass(ctx, [P], L.key, rimW, L.keyC);
  if (L.rimBC && o.rim !== false) rimPass(ctx, [P], L.rimB, rimW * 0.8, L.rimBC);
  if (o.after) o.after(ctx);
  ctx.restore();
}


let _rc = null;
function rimPass(ctx, polys, dir, w, col) {
  if (!_rc) { _rc = document.createElement('canvas'); _rc.width = 1080; _rc.height = 1920; }
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  const T = ctx.getTransform();
  const tp = polys.map(P => P.map(p => [T.a * p[0] + T.c * p[1] + T.e, T.b * p[0] + T.d * p[1] + T.f]));
  for (const P of tp) for (const p of P) { x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]); }
  x0 = Math.max(0, Math.floor(x0 - w - 2)); y0 = Math.max(0, Math.floor(y0 - w - 2)); x1 = Math.min(1080, Math.ceil(x1 + w + 2)); y1 = Math.min(1920, Math.ceil(y1 + w + 2));
  if (x1 <= x0 || y1 <= y0) return;
  const c = _rc.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(x0, y0, x1 - x0, y1 - y0);
  const sd = [T.a * dir[0] + T.c * dir[1], T.b * dir[0] + T.d * dir[1]]; const sl = Math.hypot(sd[0], sd[1]) || 1; sd[0] /= sl; sd[1] /= sl;
  const tpo = orient(tp); const mp = (dx, dy) => { c.beginPath(); for (const P of tpo) { c.moveTo(P[0][0] + dx, P[0][1] + dy); for (let i = 1; i < P.length; i++) c.lineTo(P[i][0] + dx, P[i][1] + dy); c.closePath(); } };
  c.globalCompositeOperation = 'source-over'; c.fillStyle = col; mp(0, 0); c.fill();
  c.globalCompositeOperation = 'destination-out'; c.fillStyle = '#000'; mp(-sd[0] * w, -sd[1] * w); c.fill();
  c.globalCompositeOperation = 'source-over';
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(_rc, x0, y0, x1 - x0, y1 - y0, x0, y0, x1 - x0, y1 - y0); ctx.restore();
}
// muscle limb: two segments a-b-c, profile [w0,w1,bulge] each
export function limbPts(a, b, c, p1, p2, n = 9) {
  const pts = [], ws = [];
  for (let i = 0; i <= n; i++) { const t = i / n; pts.push(mix(a, b, t)); ws.push(lerp(p1[0], p1[1], t) + p1[2] * Math.pow(Math.sin(Math.PI * clamp(t * 1.15 - 0.05, 0, 1)), 1.4)); }
  for (let i = 1; i <= n; i++) { const t = i / n; pts.push(mix(b, c, t)); ws.push(lerp(p2[0], p2[1], t) + p2[2] * Math.pow(Math.sin(Math.PI * clamp(t * 1.25 - 0.02, 0, 1)), 1.6)); }
  return [pts, ws];
}
function segPts(a, b, w0, w1, bulge = 0, n = 10) { const pts = [], ws = []; for (let i = 0; i <= n; i++) { const t = i / n; pts.push(mix(a, b, t)); ws.push(lerp(w0, w1, t) + bulge * Math.sin(Math.PI * t)); } return [pts, ws]; }
const perp = d => [-d[1], d[0]];
export function line(ctx, pts, w, col, a = 1) { ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); ctx.stroke(); ctx.restore(); }

// contact shadow on the ground
export function contact(ctx, x, y, rx, a = 0.75) {
  ctx.save(); ctx.translate(x, y); ctx.scale(1, 0.16);
  ctx.fillStyle = rg(ctx, 0, 0, 0, rx, [[0, `rgba(0,0,0,${a})`], [0.55, `rgba(0,0,0,${a * 0.5})`], [1, 'rgba(0,0,0,0)']]);
  ctx.beginPath(); ctx.arc(0, 0, rx, 0, TAU); ctx.fill(); ctx.restore();
}

// ---------- hands ----------
export function gloveFist(ctx, p, d, r, L, cols) {
  const n = perp(d);
  // cuff
  const c0 = sub(p, mul(d, r * 1.9)), c1 = sub(p, mul(d, r * 0.7));
  shade(ctx, taperPoly([c0, c1], [r * 0.95, r * 1.12]), { base: cols.g, shade: cols.gS, size: r * 1.2, hi: 'rgba(255,200,200,.6)', hiA: 0.35 }, L);
  // fist block
  const P = [];
  const corners = [[-0.55, -0.95], [0.95, -0.9], [1.1, 0.0], [0.95, 0.95], [-0.55, 1.0], [-0.75, 0]];
  for (let i = 0; i < corners.length; i++) {
    const a = corners[i], b = corners[(i + 1) % corners.length];
    for (let k = 0; k < 6; k++) { const t = k / 6; const q = [lerp(a[0], b[0], t), lerp(a[1], b[1], t)]; const rr = 1 + 0.08 * Math.sin(t * Math.PI); P.push(add(add(p, mul(d, q[0] * r * rr)), mul(n, q[1] * r * rr))); }
  }
  shade(ctx, P, { base: cols.g, shade: cols.gS, size: r * 1.4, hi: 'rgba(255,220,220,.7)', hiA: 0.4,
    detail: c => { // knuckle lines
      for (let k = -1; k <= 1; k++) { const q = add(add(p, mul(d, r * 0.55)), mul(n, k * r * 0.55)); line(c, [add(q, mul(d, -r * 0.05)), add(q, mul(d, r * 0.35))], 2.2, 'rgba(60,0,0,.55)'); }
      line(c, [add(add(p, mul(d, -r * 0.2)), mul(n, -r * 0.85)), add(add(p, mul(d, r * 0.6)), mul(n, -r * 0.4))], 3, 'rgba(70,0,0,.6)');
    } }, L);
}
function signHand(ctx, p, d, r, L, cols, up) {
  // palm block toward camera, two fingers up (index+middle), others curled
  const n = perp(d);
  const fing = (base, dir, Lf, w) => shade(ctx, taperPoly([base, add(base, mul(dir, Lf * 0.55)), add(base, mul(dir, Lf))], [w, w * 0.95, w * 0.82]), { base: cols.s, shade: cols.sS, size: w * 2, ink: 2.6 }, L);
  const pu = norm(up);
  fing(add(p, mul(n, r * 0.1)), norm(add(pu, mul(n, 0.08))), r * 2.6, r * 0.32);
  fing(add(p, mul(n, -r * 0.42)), norm(add(pu, mul(n, -0.05))), r * 2.8, r * 0.33);
  const palm = ellPoly(p[0], p[1], r * 0.95, r * 1.05, Math.atan2(d[1], d[0]), 28);
  shade(ctx, palm, { base: cols.s, shade: cols.sS, size: r * 1.6, ink: 3 }, L);
  // curled knuckles
  for (const k of [0.45, 0.9]) { const q = add(add(p, mul(pu, r * 0.25)), mul(n, -r * k + r * 0.3)); line(ctx, [q, add(q, mul(pu, -r * 0.5))], 2, 'rgba(60,60,90,.6)'); }
  fing(add(p, mul(n, r * 0.7)), norm(add(mul(pu, 0.4), mul(n, -0.9))), r * 1.2, r * 0.3); // thumb across
}

// ======================= SAITAMA =======================
const SA = { suit: '#f4c21b', suitD: '#d79a0c', suitS: '#8f5a12', suitM: '#b97a10', glove: '#d8231c', gloveS: '#7d0c10', cape: '#f4f2ee', capeS: '#b9b6c4', capeD: '#8d8aa0', skin: '#f6dcc4', skinS: '#cf9f86', belt: '#15161d' };
export function drawSaitama(ctx, J, L, t = 0) {
  const cols = { g: SA.glove, gS: SA.gloveS, s: SA.skin, sS: SA.skinS };
  const up = norm(sub(J.neck, J.hip)), side = perp(up); const fc = J.fc;
  // ---- CAPE (behind) ----
  const cl = add(J.neck, mul(side, -fc * 34)), cr = add(J.neck, mul(side, fc * 30));
  const wind = J.wind ?? [-1, -0.05];
  const capePts = [];
  const Lc = J.capeLen ?? 640;
  // top edge across shoulders, then outer edge sweeping back with waves, bottom ragged edge, inner edge back to near shoulder
  capePts.push(...bez(cr, add(cr, [0, 40]), add(J.hip, [fc * -10, -20]), add(J.hip, [fc * -30 + wind[0] * 60, 140]), 14));
  const bot = add(J.hip, [wind[0] * 120 - fc * 10, 260]);
  const tipFar = add(J.neck, [wind[0] * Lc * 0.62, Lc * 0.62]);
  // bottom wavy edge from near-bottom to far tip
  const b0 = capePts[capePts.length - 1];
  for (let i = 1; i <= 24; i++) { const u = i / 24; const p = mix(b0, tipFar, u); const w = Math.sin(u * TAU * 2.2 + t * 6) * 26 * (0.4 + u) + (J.capeTorn ? ((i * 7) % 5 - 2) * 22 * J.capeTorn : 0); capePts.push(add(p, [w * 0.3, w])); }
  // outer edge back up to far shoulder (billowing)
  capePts.push(...bez(tipFar, add(tipFar, [wind[0] * 40, -170]), add(cl, [wind[0] * 260, 90]), cl, 18).slice(1));
  shade(ctx, capePts, { base: SA.cape, baseD: SA.capeS, grad: [cl[0], cl[1], tipFar[0], tipFar[1]], shade: SA.capeD, mid: SA.capeS, size: 70, ink: 3.6,
    detail: c => { // folds
      for (let k = 0; k < 5; k++) { const u = 0.18 + k * 0.17; const top = mix(cl, cr, 0.3 + k * 0.08); const btm = mix(b0, tipFar, u);
        const ctl = mix(top, btm, 0.5); ctl[0] += wind[0] * 40 * Math.sin(k * 1.7 + 1);
        c.save(); c.globalAlpha = 0.28; c.strokeStyle = '#6c6880'; c.lineWidth = 10 + k * 2; c.lineCap = 'round'; c.beginPath(); c.moveTo(top[0], top[1] + 30); c.quadraticCurveTo(ctl[0], ctl[1], btm[0], btm[1] - 20); c.stroke();
        c.globalAlpha = 0.35; c.strokeStyle = '#ffffff'; c.lineWidth = 3; c.beginPath(); c.moveTo(top[0] + 12, top[1] + 40); c.quadraticCurveTo(ctl[0] + 12, ctl[1], btm[0] + 10, btm[1] - 30); c.stroke(); c.restore(); }
    } }, L);
  // ---- far arm, far leg ----
  if (J.bag === 1) drawBag(ctx, add(J.haF, [0, 20]), L, t);
  arm(ctx, J.shF, J.elF, J.haF, L, true);
  leg(ctx, J.hipF, J.knF, J.ftF, L, true);
  // ---- torso ----
  const chest = add(mix(J.hip, J.neck, 0.72), mul(side, fc * 6));
  const tp = [add(J.hip, mul(up, -14)), mix(J.hip, J.neck, 0.3), mix(J.hip, J.neck, 0.55), chest, add(J.neck, mul(up, -10))];
  const tw = [44, 40, 46, 56, 52];
  shade(ctx, taperPoly(tp, tw), { base: SA.suit, baseD: SA.suitD, grad: [J.neck[0], J.neck[1], J.hip[0], J.hip[1]], shade: SA.suitS, mid: SA.suitM, size: 60,
    detail: c => {
      // zipper & pecs/abs folds
      const z0 = add(J.neck, mul(up, -6)), z1 = add(J.hip, mul(up, 10)); const zo = mul(side, fc * 14);
      line(c, [add(z0, zo), add(mix(z0, z1, 0.5), mul(side, fc * 18)), add(z1, zo)], 3, 'rgba(120,70,0,.7)');
      line(c, [add(add(z0, zo), [1.5, 0]), add(add(z1, zo), [1.5, 0])], 1.2, 'rgba(255,240,180,.7)');
      const pc = add(mix(J.hip, J.neck, 0.78), mul(side, fc * 4)); c.save(); c.globalAlpha = .5; c.strokeStyle = '#9a6008'; c.lineWidth = 3;
      c.beginPath(); c.moveTo(...add(pc, mul(side, -fc * 30))); c.quadraticCurveTo(...add(add(pc, mul(up, -22)), mul(side, fc * 4)), ...add(pc, mul(side, fc * 38))); c.stroke();
      for (const k of [0.38, 0.5]) { const q = mix(J.hip, J.neck, k); c.beginPath(); c.moveTo(...add(q, mul(side, -fc * 18))); c.quadraticCurveTo(...add(add(q, mul(up, -6)), mul(side, fc * 10)), ...add(q, mul(side, fc * 30))); c.stroke(); }
      c.restore();
    } }, L);
  // belt
  const bc = add(J.hip, mul(up, 18));
  shade(ctx, taperPoly([add(bc, mul(side, -44)), add(bc, mul(side, 44))], [10, 10], 4), { base: SA.belt, shade: '#000', size: 18, ink: 2.5, rimW: 2.5 }, L);
  // collar ring + gold clasps
  const nk = add(J.neck, mul(up, -4));
  shade(ctx, taperPoly([add(nk, mul(side, -40)), add(add(nk, mul(up, 10)), mul(side, 0)), add(nk, mul(side, 40))], [9, 11, 9], 6), { base: SA.suit, shade: SA.suitS, size: 20, ink: 2.6 }, L);
  for (const s of [-1, 1]) { const q = add(add(nk, mul(side, s * 34)), mul(up, -8)); shade(ctx, ellPoly(q[0], q[1], 11, 11, 0, 20), { base: '#ffd447', shade: '#a26c08', size: 12, ink: 2.6, hi: '#fff6c8', hiA: 0.9 }, L); }
  // ---- near leg ----
  leg(ctx, J.hipN, J.knN, J.ftN, L, false);
  // ---- head ----
  saitamaHead(ctx, J, L, up);
  // ---- near arm ----
  if (J.bag === 2) drawBag(ctx, add(J.haN, [0, 20]), L, t);
  arm(ctx, J.shN, J.elN, J.haN, L, false);

  function arm(ctx, S, E, Hn, L, far) {
    const [pts, ws] = limbPts(S, E, Hn, [22, 18, 6], [18, 15, 4.5]);
    const dk = far ? 0.72 : 1;
    shade(ctx, taperPoly(pts, ws), { base: far ? SA.suitD : SA.suit, shade: SA.suitS, mid: SA.suitM, size: 36, rim: true,
      detail: c => { // sleeve folds at elbow
        const d = norm(sub(Hn, E)), n = perp(d); for (const k of [-1, 1]) line(c, [add(add(E, mul(n, k * 10)), mul(d, -14)), add(add(E, mul(n, k * 4)), mul(d, 6))], 2.5, 'rgba(110,60,0,.55)');
      } }, far ? dimL(L) : L);
    const d = norm(sub(Hn, E)); gloveFist(ctx, add(Hn, mul(d, 10)), d, 19, far ? dimL(L) : L, far ? { g: '#a8141a', gS: '#5a060a' } : cols);
  }
  function leg(ctx, Hp, K, F, L, far) {
    const [pts, ws] = limbPts(Hp, K, F, [30, 22, 6], [22, 16, 6]);
    const LL = far ? dimL(L) : L;
    shade(ctx, taperPoly(pts, ws), { base: far ? SA.suitD : SA.suit, shade: SA.suitS, mid: SA.suitM, size: 44 }, LL);
    // red boot: lower 45% of shin
    const d = norm(sub(F, K)), bt = mix(K, F, 0.5);
    shade(ctx, taperPoly([sub(bt, mul(d, 6)), mix(bt, F, 0.5), F], [24, 20, 19]), { base: far ? '#a8141a' : SA.glove, shade: SA.gloveS, size: 30, hi: 'rgba(255,190,190,.7)', hiA: 0.35 }, LL);
    // foot
    const fwd = [fc, 0];
    const foot = [add(F, [-fc * 18, -14]), add(F, [fc * 26, -16]), add(F, [fc * 52, 2]), add(F, [fc * 50, 16]), add(F, [-fc * 22, 16]), add(F, [-fc * 26, 0])];
    shade(ctx, foot, { base: far ? '#a8141a' : SA.glove, shade: SA.gloveS, size: 22, ink: 3 }, LL);
    line(ctx, [add(F, [-fc * 22, 14]), add(F, [fc * 50, 14])], 4, 'rgba(40,0,0,.8)');
  }
}
export function dimL(L) { return { ...L, keyC: L.keyC ? L.keyC.replace(/[\d.]+\)$/, m => (parseFloat(m) * 0.45).toFixed(2) + ')') : null, rimBC: L.rimBC ? L.rimBC.replace(/[\d.]+\)$/, m => (parseFloat(m) * 0.45).toFixed(2) + ')') : null }; }

function saitamaHead(ctx, J, L, up) {
  const c = J.head, r = J.hr, fc = J.fc;
  // neck
  shade(ctx, taperPoly([J.neck, add(J.neck, mul(up, 36))], [22, 21]), { base: SA.skin, shade: SA.skinS, size: 30 }, L);
  ctx.save(); ctx.translate(c[0], c[1]); ctx.rotate((J.headTilt || 0) * fc); ctx.scale(fc, 1);
  const LL = { ...L, key: [L.key[0] * fc, L.key[1]], rimB: [L.rimB[0] * fc, L.rimB[1]] };
  // ear (far side of face = left in local)
  const ear = ellPoly(-r * 0.62, r * 0.12, r * 0.15, r * 0.22, 0.15, 24);
  // skull: egg
  const sk = []; for (let i = 0; i < 64; i++) { const a = i / 64 * TAU; const ry = r * (Math.sin(a) < 0 ? 1.06 : 0.98); const rx = r * (Math.sin(a) > 0 ? 0.9 - 0.06 * Math.sin(a) : 0.96); sk.push([Math.cos(a) * rx, Math.sin(a) * ry]); }
  shade(ctx, sk, { base: SA.skin, baseD: '#eac4a8', grad: [0, -r, 0, r], shade: SA.skinS, mid: '#e0b498', size: r * 0.8, ink: 4,
    detail: cx => {
      // cheek blush / jaw shadow
      cx.fillStyle = 'rgba(200,110,90,.18)'; cx.beginPath(); cx.ellipse(r * 0.38, r * 0.42, r * 0.16, r * 0.08, 0, 0, TAU); cx.fill();
      // iconic head shine
      cx.save(); cx.globalAlpha = 0.85; cx.fillStyle = rg(cx, -r * 0.28, -r * 0.62, 0, r * 0.4, [[0, 'rgba(255,255,255,.95)'], [0.4, 'rgba(255,255,255,.5)'], [1, 'rgba(255,255,255,0)']]);
      cx.beginPath(); cx.ellipse(-r * 0.28, -r * 0.6, r * 0.36, r * 0.16, -0.5, 0, TAU); cx.fill(); cx.globalAlpha = 1;
      cx.fillStyle = '#fff'; cx.beginPath(); cx.ellipse(-r * 0.36, -r * 0.62, r * 0.12, r * 0.045, -0.55, 0, TAU); cx.fill(); cx.restore();
    } }, LL);
  shade(ctx, ear, { base: SA.skin, shade: SA.skinS, size: r * 0.2, ink: 3, detail: cx => { cx.strokeStyle = 'rgba(150,80,60,.7)'; cx.lineWidth = 2.5; cx.beginPath(); cx.arc(-r * 0.62, r * 0.12, r * 0.08, -1.2, 1.6); cx.stroke(); } }, LL);
  // ---- serious face, 3/4 to the right ----
  const ink = (w) => { ctx.strokeStyle = INK; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; };
  const eye = (ex, ey, s) => {
    // white
    ctx.beginPath(); ctx.moveTo(ex - 30 * s, ey); ctx.quadraticCurveTo(ex, ey - 13 * s, ex + 30 * s, ey - 4 * s); ctx.quadraticCurveTo(ex + 4 * s, ey + 12 * s, ex - 30 * s, ey); ctx.closePath();
    ctx.fillStyle = '#fbf8f2'; ctx.fill();
    ctx.save(); ctx.clip(); ctx.fillStyle = '#1a1210'; ctx.beginPath(); ctx.ellipse(ex + 6 * s, ey - 1 * s, 9 * s, 10 * s, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#4a2e22'; ctx.beginPath(); ctx.ellipse(ex + 6 * s, ey + 3 * s, 6 * s, 5 * s, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ex + 3 * s, ey - 4 * s, 2.6 * s, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.fillRect(ex - 40 * s, ey - 20 * s, 80 * s, 10 * s); ctx.restore();
    ink(5.5 * s); ctx.beginPath(); ctx.moveTo(ex - 33 * s, ey + 1); ctx.quadraticCurveTo(ex, ey - 15 * s, ex + 33 * s, ey - 5 * s); ctx.stroke();
    ink(2.2 * s); ctx.beginPath(); ctx.moveTo(ex - 20 * s, ey + 9 * s); ctx.quadraticCurveTo(ex + 2 * s, ey + 12 * s, ex + 22 * s, ey + 5 * s); ctx.stroke();
    // brow: thin, low, serious
    ink(4.5 * s); ctx.beginPath(); ctx.moveTo(ex - 28 * s, ey - 22 * s); ctx.quadraticCurveTo(ex + 2 * s, ey - 28 * s, ex + 30 * s, ey - 22 * s); ctx.stroke();
    // eye bag line (serious mode)
    ctx.strokeStyle = 'rgba(120,60,40,.55)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(ex - 12 * s, ey + 18 * s); ctx.quadraticCurveTo(ex + 4 * s, ey + 21 * s, ex + 18 * s, ey + 15 * s); ctx.stroke();
  };
  const ex = J.expr || 'serious';
  if (ex === 'casual' || ex === 'ok') {
    // the famous blank face: simple ovals, dot pupils, tiny mouth
    for (const [x, y, sc] of [[r * 0.42, -r * 0.02, 1], [-r * 0.1, -r * 0.03, 0.8]]) {
      ctx.fillStyle = '#fffdf8'; ctx.beginPath(); ctx.ellipse(x, y, 17 * sc, 12, 0, 0, TAU); ctx.fill(); ink(3.2); ctx.stroke();
      ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(x + 4 * sc, y + 1, 3.2, 0, TAU); ctx.fill();
    }
    ink(2.6); ctx.beginPath(); ctx.moveTo(r * 0.24, r * 0.2); ctx.lineTo(r * 0.27, r * 0.3); ctx.stroke();
    ink(3.2); ctx.beginPath(); ctx.moveTo(r * 0.14, r * 0.55); ctx.lineTo(r * 0.3, r * 0.55); ctx.stroke();
    if (ex === 'ok') { ink(2.2); ctx.beginPath(); ctx.moveTo(r * 0.12, r * 0.5); ctx.lineTo(r * 0.16, r * 0.54); ctx.stroke(); }
  } else {
    // serious: shadow drops over the eyes
    ctx.save(); ctx.fillStyle = 'rgba(60,20,30,.28)'; ctx.beginPath(); ctx.ellipse(r * 0.15, -r * 0.16, r * 0.8, r * 0.22, 0, 0, TAU); ctx.fill(); ctx.restore();
    eye(r * 0.42, -r * 0.02, 1.0);
    eye(-r * 0.12, -r * 0.03, 0.82);
    ink(3); ctx.beginPath(); ctx.moveTo(r * 0.2, r * 0.12); ctx.lineTo(r * 0.27, r * 0.3); ctx.lineTo(r * 0.17, r * 0.32); ctx.stroke();
    if (ex === 'shout') {
      ctx.fillStyle = '#3a0c10'; ctx.beginPath(); ctx.moveTo(r * 0.0, r * 0.5); ctx.quadraticCurveTo(r * 0.2, r * 0.44, r * 0.42, r * 0.5); ctx.quadraticCurveTo(r * 0.24, r * 0.86, r * 0.04, r * 0.56); ctx.closePath(); ctx.fill(); ink(3.6); ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.fillRect(r * 0.06, r * 0.5, r * 0.32, r * 0.05);
    } else {
      ink(4.2); ctx.beginPath(); ctx.moveTo(r * 0.02, r * 0.55); ctx.quadraticCurveTo(r * 0.2, r * 0.53, r * 0.38, r * 0.56); ctx.stroke();
      ctx.strokeStyle = 'rgba(120,60,40,.5)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(r * 0.12, r * 0.66); ctx.quadraticCurveTo(r * 0.2, r * 0.69, r * 0.3, r * 0.66); ctx.stroke();
    }
    if (J.eyeGlint) { glow(ctx, r * 0.42, -r * 0.02, r * 0.5 * J.eyeGlint, '255,240,200', 0.9 * J.eyeGlint); }
  }
  ctx.restore();
}

// ======================= GOJO v5.1 =======================
export function catmull(P, n = 6, closed = true) {
  const o = [], m = P.length;
  for (let i = 0; i < (closed ? m : m - 1); i++) {
    const p0 = P[(i - 1 + m) % m], p1 = P[i], p2 = P[(i + 1) % m], p3 = P[(i + 2) % m];
    for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t;
      o.push([0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
              0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)]); }
  }
  return o;
}
// curved hair lock: root center, direction angle, length, width, bend
export function lock(root, ang, Ln, w, bend) {
  const d = [Math.cos(ang), Math.sin(ang)], n = [-d[1], d[0]];
  const tip = add(add(root, mul(d, Ln)), mul(n, bend * Ln));
  const mA = add(add(root, mul(d, Ln * 0.5)), mul(n, bend * Ln * 0.55 + w * 0.55));
  const mB = add(add(root, mul(d, Ln * 0.5)), mul(n, bend * Ln * 0.55 - w * 0.55));
  const a = add(root, mul(n, w)), b = sub(root, mul(n, w));
  return [...bez(a, mA, add(mA, mul(d, Ln * 0.15)), tip, 10), ...bez(tip, add(mB, mul(d, Ln * 0.15)), mB, b, 10).slice(1)];
}
const GO = { cloth: '#1e2440', clothD: '#11152a', clothS: '#05060d', clothM: '#0b0e1d', skin: '#fbf3ee', skinS: '#d2c2c6', skinM: '#e8d9da', hair: '#f6f8fd', hairS: '#9aa6c9', hairM: '#cdd5ea', shoe: '#0b0c12' };
const HL = (L, s) => ({ ...L, key: [L.key[0] * s, L.key[1]], rimB: [L.rimB[0] * s, L.rimB[1]] });
function gojoHead5(ctx, J, L, t) {
  const r = J.hr, fc = J.fc; const LL = HL(L, fc);
  ctx.save(); ctx.translate(J.head[0], J.head[1]); ctx.rotate((J.headTilt || 0) * fc); ctx.scale(fc, 1);
  const hairO = { base: GO.hair, baseD: '#e3e8f5', grad: [0, -r * 1.6, 0, r * 0.4], shade: GO.hairS, mid: GO.hairM, size: r * 0.45, ink: 3.2, hi: '#ffffff', hiA: 0.7 };
  const wob = (k) => Math.sin(t * 5 + k * 1.7) * 0.04;
  // --- back hair mass (behind skull)
  const back = [[-0.85, -0.25, -2.75, 0.75, 0.38, 0.25], [-0.8, -0.55, -2.45, 0.85, 0.4, 0.28], [-0.6, -0.8, -2.2, 0.9, 0.4, 0.26], [-0.35, -0.92, -1.98, 0.95, 0.4, 0.24], [-0.05, -0.98, -1.78, 0.95, 0.38, 0.22], [0.25, -0.95, -1.55, 0.88, 0.36, 0.2], [0.52, -0.82, -1.3, 0.78, 0.34, 0.18], [0.72, -0.62, -1.0, 0.62, 0.3, 0.2], [-0.9, 0.05, -3.0, 0.55, 0.3, 0.2]];
  const backP = back.map(([x, y, a, Ln, w, b], k) => lock([x * r, y * r], a + wob(k), Ln * r, w * r, b));
  shadeMulti(ctx, backP, { ...hairO, base: '#e9edf8', baseD: '#c9d1e8', size: r * 0.35 }, LL);
  // --- skull with anime jaw (facing +x)
  const sk = catmull([[-0.86, -0.05], [-0.82, -0.55], [-0.45, -0.93], [0.12, -0.98], [0.58, -0.76], [0.8, -0.32], [0.84, 0.08], [0.78, 0.42], [0.58, 0.74], [0.34, 0.95], [0.16, 0.99], [-0.18, 0.78], [-0.52, 0.5], [-0.78, 0.26]].map(p => [p[0] * r, p[1] * r]), 6);
  shade(ctx, sk, { base: GO.skin, baseD: '#f0e4e2', grad: [0, -r, 0, r], shade: GO.skinS, mid: GO.skinM, size: r * 0.7, ink: 3.6,
    detail: c => { c.fillStyle = 'rgba(240,140,150,.22)'; c.beginPath(); c.ellipse(r * 0.12, r * 0.42, r * 0.18, r * 0.08, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(r * 0.7, r * 0.4, r * 0.08, r * 0.06, 0, 0, TAU); c.fill(); } }, LL);
  // ear
  shade(ctx, ellPoly(-r * 0.6, r * 0.16, r * 0.13, r * 0.2, 0.2, 24), { base: GO.skin, shade: GO.skinS, size: r * 0.18, ink: 2.8, detail: c => { c.strokeStyle = 'rgba(170,120,130,.8)'; c.lineWidth = 2.2; c.beginPath(); c.arc(-r * 0.6, r * 0.16, r * 0.07, -1.3, 1.5); c.stroke(); } }, LL);
  // --- face (3/4 right): near eye at x≈0.02, far eye at x≈0.56
  const ink = (w, c = INK) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; };
  const eye = (ex, ey, sx, sy) => {
    const W2 = r * 0.3 * sx, Hh = r * 0.19 * sy;
    glow(ctx, ex, ey, r * 0.38 * sx, '90,190,255', 0.32);
    ctx.save();
    ctx.beginPath(); ctx.moveTo(ex - W2, ey + Hh * 0.05); ctx.bezierCurveTo(ex - W2 * 0.5, ey - Hh * 1.15, ex + W2 * 0.55, ey - Hh * 1.15, ex + W2, ey - Hh * 0.15); ctx.bezierCurveTo(ex + W2 * 0.6, ey + Hh * 0.95, ex - W2 * 0.5, ey + Hh * 0.95, ex - W2, ey + Hh * 0.05); ctx.closePath();
    ctx.fillStyle = '#fbfdff'; ctx.fill(); ctx.clip();
    const ix = ex + W2 * 0.1, iy = ey + Hh * 0.05, ir = Hh * 1.05;
    ctx.fillStyle = rg(ctx, ix, iy - ir * 0.3, 0, ir * 1.1, [[0, '#e8fbff'], [0.35, '#6fd6ff'], [0.7, '#1f8fe8'], [1, '#0a3f9e']]); ctx.beginPath(); ctx.ellipse(ix, iy, ir * 0.82, ir, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(200,245,255,.8)'; ctx.lineWidth = 1.4; for (let k = 0; k < 12; k++) { const a = k / 12 * TAU; ctx.beginPath(); ctx.moveTo(ix + Math.cos(a) * ir * 0.25, iy + Math.sin(a) * ir * 0.3); ctx.lineTo(ix + Math.cos(a) * ir * 0.7, iy + Math.sin(a) * ir * 0.85); ctx.stroke(); }
    ctx.fillStyle = '#071a4a'; ctx.beginPath(); ctx.ellipse(ix, iy, ir * 0.22, ir * 0.3, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(0,20,60,.45)'; ctx.fillRect(ex - W2, ey - Hh * 1.3, W2 * 2, Hh * 0.6);
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(ix - ir * 0.32, iy - ir * 0.38, ir * 0.24, ir * 0.17, -0.4, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.arc(ix + ir * 0.3, iy + ir * 0.35, ir * 0.09, 0, TAU); ctx.fill();
    ctx.restore();
    // upper lid + white lashes (Gojo's signature)
    ink(r * 0.05 * sy); ctx.beginPath(); ctx.moveTo(ex - W2 * 1.05, ey + Hh * 0.1); ctx.bezierCurveTo(ex - W2 * 0.5, ey - Hh * 1.2, ex + W2 * 0.55, ey - Hh * 1.2, ex + W2 * 1.08, ey - Hh * 0.2); ctx.stroke();
    ink(r * 0.022, '#ffffff');
    for (let k = 0; k < 5; k++) { const u = 0.45 + k * 0.13; const px = ex - W2 + u * W2 * 2.05, py = ey - Hh * (1.05 - Math.pow(u - 0.5, 2) * 2.4); ctx.beginPath(); ctx.moveTo(px, py); ctx.quadraticCurveTo(px + r * 0.06, py - r * 0.05, px + r * 0.1 * (0.6 + u * 0.5), py - r * 0.02 - k * r * 0.008); ctx.stroke(); }
    ink(r * 0.012, 'rgba(10,10,20,.8)'); ctx.beginPath(); ctx.moveTo(ex - W2 * 0.6, ey + Hh * 0.85); ctx.quadraticCurveTo(ex, ey + Hh * 1.05, ex + W2 * 0.6, ey + Hh * 0.6); ctx.stroke();
    // brow (white, thin, relaxed)
    ink(r * 0.035, '#ffffff'); ctx.beginPath(); ctx.moveTo(ex - W2 * 0.9, ey - Hh * 2.0); ctx.quadraticCurveTo(ex + W2 * 0.1, ey - Hh * 2.55, ex + W2 * 1.0, ey - Hh * 2.05); ctx.stroke();
    ink(r * 0.012, 'rgba(90,100,140,.8)'); ctx.stroke();
  };
  const gx = J.expr || 'smirk';
  const es = gx === 'shock' ? 1.18 : gx === 'serious' ? 0.82 : gx === 'hurt' ? 0.6 : gx === 'bored' ? 0.42 : 1;
  eye(r * 0.02, r * 0.1, 1.0, es);
  eye(r * 0.6, r * 0.08, 0.6, gx === 'hurt' ? 0.35 : es * 0.95);
  if (gx === 'serious' || gx === 'hurt') { ink(r * 0.04); ctx.beginPath(); ctx.moveTo(-r * 0.22, -r * 0.16); ctx.lineTo(r * 0.24, -r * 0.08); ctx.stroke(); ctx.beginPath(); ctx.moveTo(r * 0.46, -r * 0.09); ctx.lineTo(r * 0.78, -r * 0.14); ctx.stroke(); }
  ink(r * 0.022, 'rgba(120,90,100,.9)'); ctx.beginPath(); ctx.moveTo(r * 0.44, r * 0.08); ctx.quadraticCurveTo(r * 0.56, r * 0.26, r * 0.52, r * 0.33); ctx.stroke();
  ctx.fillStyle = 'rgba(190,140,150,.6)'; ctx.beginPath(); ctx.ellipse(r * 0.5, r * 0.34, r * 0.04, r * 0.02, 0, 0, TAU); ctx.fill();
  if (gx === 'smirk' || gx === 'grin') {
    ink(r * 0.03); ctx.beginPath(); ctx.moveTo(r * 0.24, r * 0.6); ctx.bezierCurveTo(r * 0.34, r * (gx === 'grin' ? 0.7 : 0.64), r * 0.48, r * 0.6, r * 0.58, r * 0.5); ctx.stroke();
    if (gx === 'grin') { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(r * 0.27, r * 0.61); ctx.bezierCurveTo(r * 0.36, r * 0.67, r * 0.48, r * 0.6, r * 0.56, r * 0.52); ctx.lineTo(r * 0.5, r * 0.56); ctx.quadraticCurveTo(r * 0.4, r * 0.62, r * 0.3, r * 0.6); ctx.fill(); }
    ink(r * 0.015, 'rgba(150,100,110,.8)'); ctx.beginPath(); ctx.moveTo(r * 0.55, r * 0.47); ctx.lineTo(r * 0.6, r * 0.53); ctx.stroke();
  } else if (gx === 'shock') {
    ctx.fillStyle = '#2a0c18'; ctx.beginPath(); ctx.ellipse(r * 0.4, r * 0.6, r * 0.07, r * 0.09, 0, 0, TAU); ctx.fill(); ink(r * 0.025); ctx.stroke();
  } else if (gx === 'hurt') {
    ctx.fillStyle = '#2a0c18'; ctx.beginPath(); ctx.moveTo(r * 0.22, r * 0.58); ctx.lineTo(r * 0.58, r * 0.52); ctx.lineTo(r * 0.52, r * 0.66); ctx.lineTo(r * 0.26, r * 0.68); ctx.closePath(); ctx.fill(); ink(r * 0.025); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.fillRect(r * 0.26, r * 0.585, r * 0.28, r * 0.03);
    // light cracks on the cheek (no blood)
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ink(r * 0.02, 'rgba(140,210,255,.9)'); ctx.beginPath(); ctx.moveTo(-r * 0.3, r * 0.2); ctx.lineTo(-r * 0.12, r * 0.32); ctx.lineTo(-r * 0.18, r * 0.5); ctx.moveTo(-r * 0.12, r * 0.32); ctx.lineTo(r * 0.02, r * 0.38); ctx.stroke(); ctx.restore();
  } else { ink(r * 0.03); ctx.beginPath(); ctx.moveTo(r * 0.28, r * 0.6); ctx.lineTo(r * 0.54, r * 0.57); ctx.stroke(); }
  if (J.squash) { /* handled by caller transform */ }
  // --- front hair: cap + bangs falling over forehead
  const cap = catmull([[-0.95, -0.05], [-0.9, -0.7], [-0.4, -1.1], [0.25, -1.12], [0.78, -0.85], [0.98, -0.45], [0.8, -0.38], [0.45, -0.45], [0.05, -0.42], [-0.3, -0.35], [-0.6, -0.1]].map(p => [p[0] * r, p[1] * r]), 6);
  const front = [[0.45, -0.78, -0.95, 0.75, 0.34, 0.24], [0.1, -0.92, -1.35, 0.85, 0.36, 0.24], [-0.25, -0.98, -1.7, 0.8, 0.34, 0.24], [0.75, -0.6, -0.6, 0.6, 0.28, 0.22],
    [0.9, -0.45, 1.2, 0.55, 0.12, 0.2], [0.36, -0.5, 1.5, 0.68, 0.14, 0.18], [0.66, -0.5, 1.62, 0.5, 0.12, 0.25], [-0.15, -0.45, 1.95, 0.55, 0.13, 0.2]];
  const frontP = [cap, ...front.map(([x, y, a, Ln, w, b], k) => lock([x * r, y * r], a + wob(k + 9), Ln * r, w * r, b))];
  shadeMulti(ctx, frontP, { ...hairO, size: r * 0.3, detail: c => {
    c.save(); c.globalAlpha = 0.5; c.strokeStyle = '#8f9cc4'; c.lineWidth = 2; c.lineCap = 'round';
    for (const [x, y, a, Ln, w, b] of [...front.slice(0, 4), [-0.55, -0.6, -2.1, 0.8, 0, 0], [0.6, -0.65, -1.2, 0.6, 0, 0]]) { const d = [Math.cos(a), Math.sin(a)]; c.beginPath(); c.moveTo(x * r, y * r); c.quadraticCurveTo((x + d[0] * Ln * 0.3) * r + 6, (y + d[1] * Ln * 0.3) * r, (x + d[0] * Ln * 0.6) * r, (y + d[1] * Ln * 0.6) * r); c.stroke(); }
    c.restore();
  } }, LL);
  rimPass(ctx, [...frontP, ...backP], LL.rimB, 5, 'rgba(120,200,255,.6)'); rimPass(ctx, [...frontP, ...backP], LL.key, 3, 'rgba(255,170,110,.35)');
  // strand lines on cap
  ink(r * 0.014, 'rgba(110,125,170,.75)'); for (const [x0, y0, x1, y1] of [[-0.3, -0.5, -0.1, -1.0], [0.1, -0.52, 0.35, -0.95], [0.45, -0.5, 0.7, -0.8], [-0.6, -0.3, -0.55, -0.85]]) { ctx.beginPath(); ctx.moveTo(x0 * r, y0 * r); ctx.quadraticCurveTo((x0 + x1) / 2 * r + r * 0.08, (y0 + y1) / 2 * r, x1 * r, y1 * r); ctx.stroke(); }
  ctx.restore();
}
export function drawGojo(ctx, J, L, t = 0) {
  const up = norm(sub(J.neck, J.hip)), side = perp(up), fc = J.fc;
  const cols = { s: GO.skin, sS: GO.skinS };
  const cloth = (far, extra = {}) => ({ base: far ? GO.clothD : GO.cloth, baseD: GO.clothD, shade: GO.clothS, mid: GO.clothM, size: 40, hi: 'rgba(150,170,240,.55)', hiA: far ? 0.12 : 0.22, ...extra });
  // far arm (hand in pocket)
  { const [pts, ws] = limbPts(J.shF, J.elF, J.haF, [27, 22, 6], [22, 19, 3]); shade(ctx, taperPoly(pts, ws), cloth(true), dimL(L)); }
  legG(J.hipF, J.knF, J.ftF, true);
  legG(J.hipN, J.knN, J.ftN, false);
  // torso: V-shape, broad chest
  const sh = add(J.neck, mul(up, -26));
  const tp = [add(J.hip, mul(up, -26)), mix(J.hip, J.neck, 0.28), mix(J.hip, J.neck, 0.55), mix(J.hip, J.neck, 0.82), sh];
  shade(ctx, taperPoly(tp, [54, 50, 60, 72, 66], 3), cloth(false, { grad: [J.neck[0], J.neck[1], J.hip[0], J.hip[1]], size: 64,
    detail: c => {
      const z0 = add(J.neck, mul(side, fc * 14)), z1 = add(J.hip, mul(side, fc * 10)); line(c, [z0, mix(z0, z1, 0.5), z1], 3, '#39436a');
      const pc = mix(J.hip, J.neck, 0.74); c.save(); c.globalAlpha = .7; c.strokeStyle = '#03040a'; c.lineWidth = 3.5;
      c.beginPath(); c.moveTo(...add(pc, mul(side, -fc * 50))); c.quadraticCurveTo(...add(add(pc, mul(up, -14)), mul(side, -fc * 4)), ...add(pc, mul(side, fc * 40))); c.stroke();
      for (const k of [0.3, 0.48]) { const q = mix(J.hip, J.neck, k); c.beginPath(); c.moveTo(...add(q, mul(side, -fc * 40))); c.quadraticCurveTo(...add(add(q, mul(up, 10)), mul(side, -fc * 10)), ...add(q, mul(side, fc * 10))); c.stroke(); }
      c.restore();
    } }), L);
  // shoulders (deltoids) for width
  for (const [S, far] of [[J.shF, true], [J.shN, false]]) shade(ctx, ellPoly(S[0], S[1] + 10, 28, 26, 0, 30), cloth(far, { size: 30, ink: 0.01 }), far ? dimL(L) : L);
  // neck + high collar
  shade(ctx, taperPoly([J.neck, add(J.neck, mul(up, 40))], [17, 16]), { base: GO.skin, shade: GO.skinS, size: 22 }, L);
  const c0 = add(J.neck, mul(up, -22)), c1 = add(J.neck, mul(up, 46));
  shade(ctx, taperPoly([c0, mix(c0, c1, 0.5), c1], [40, 38, 33], 6), cloth(false, { base: '#272f50', size: 36, hiA: 0.35,
    detail: c => { line(c, [add(mix(c0, c1, 0.15), mul(side, -36)), add(mix(c0, c1, 0.25), mul(side, 36))], 3, 'rgba(0,0,0,.6)'); } }), L);
  const b = add(add(J.neck, mul(up, -6)), mul(side, fc * 18));
  shade(ctx, ellPoly(b[0], b[1], 10, 10, 0, 20), { base: '#e8b83c', shade: '#7a5410', size: 10, ink: 2.4, hi: '#fff3b8', hiA: 0.9,
    detail: c => { c.strokeStyle = '#5a3d05'; c.lineWidth = 1.4; c.beginPath(); for (let q = 0; q < 12; q += 0.3) { const rr = q * 0.6; c.lineTo(b[0] + Math.cos(q) * rr, b[1] + Math.sin(q) * rr); } c.stroke(); } }, L);
  gojoHead5(ctx, J, L, t);
  // near arm + sign
  { const [pts, ws] = limbPts(J.shN, J.elN, J.haN, [27, 22, 6], [22, 18, 4]);
    shade(ctx, taperPoly(pts, ws), cloth(false, { grad: [J.shN[0], J.shN[1], J.haN[0], J.haN[1]],
      detail: c => { const d = norm(sub(J.haN, J.elN)), n = perp(d); const cu = mix(J.elN, J.haN, 0.86); line(c, [add(cu, mul(n, 20)), sub(cu, mul(n, 20))], 3, 'rgba(0,0,0,.6)');
        line(c, [add(add(J.elN, mul(n, -12)), mul(d, -14)), add(add(J.elN, mul(n, -2)), mul(d, 4))], 2.5, 'rgba(0,0,0,.5)'); } }), L);
    const d = norm(sub(J.haN, J.elN));
    signHand(ctx, add(J.haN, mul(d, 12)), d, 17, L, cols, J.signUp || [0, -1]); }
  function legG(Hp, K, F, far) {
    const [pts, ws] = limbPts(Hp, K, F, [36, 28, 6], [28, 23, 3]);
    const LL = far ? dimL(L) : L;
    shade(ctx, taperPoly(pts, ws), cloth(far, { size: 46, detail: c => { const d = norm(sub(F, K)); for (const k of [0.3, 0.6]) { const q = mix(K, F, k); line(c, [add(q, mul(perp(d), -22)), add(add(q, mul(d, 12)), mul(perp(d), 8))], 2.5, 'rgba(0,0,0,.55)'); }
      const d2 = norm(sub(K, Hp)); line(c, [add(K, mul(perp(d2), -14)), add(add(K, mul(d2, -10)), mul(perp(d2), 14))], 2.5, 'rgba(0,0,0,.55)'); } }), LL);
    const f = fc;
    const foot = [add(F, [-f * 20, -16]), add(F, [f * 24, -16]), add(F, [f * 54, 2]), add(F, [f * 52, 18]), add(F, [-f * 24, 18]), add(F, [-f * 28, 0])];
    shade(ctx, foot, { base: GO.shoe, shade: '#000', size: 22, ink: 3, hi: 'rgba(150,170,240,.8)', hiA: 0.5 }, LL);
  }
}
// union shading for hair masses: one silhouette, no inner outlines
const _area = P => { let a = 0; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length]; a += p[0] * q[1] - q[0] * p[1]; } return a; };
function orient(polys) { return polys.map(P => _area(P) < 0 ? [...P].reverse() : P); }
function multiPath(ctx, polys, dx = 0, dy = 0) { polys = orient(polys); ctx.beginPath(); for (const P of polys) { ctx.moveTo(P[0][0] + dx, P[0][1] + dy); for (let i = 1; i < P.length; i++) ctx.lineTo(P[i][0] + dx, P[i][1] + dy); ctx.closePath(); } }
export function shadeMulti(ctx, polys, o, L) {
  const s = o.size;
  ctx.save(); ctx.lineJoin = 'round';
  multiPath(ctx, polys); ctx.strokeStyle = INK; ctx.lineWidth = (o.ink ?? 3) * 2; ctx.stroke();
  ctx.fillStyle = o.shade; ctx.fill();
  ctx.save(); multiPath(ctx, polys); ctx.clip();
  const k = s * (L.shadeK ?? 0.55);
  ctx.globalAlpha = 0.6; multiPath(ctx, polys, L.key[0] * k * 0.5, L.key[1] * k * 0.5); ctx.fillStyle = o.mid; ctx.fill();
  ctx.globalAlpha = 1; multiPath(ctx, polys, L.key[0] * k, L.key[1] * k); ctx.fillStyle = o.grad ? lg(ctx, ...o.grad, [[0, o.base], [1, o.baseD]]) : o.base; ctx.fill();
  if (o.detail) o.detail(ctx);
  ctx.restore();
  ctx.restore();
}

export function drawBag(ctx, p, L, t = 0) {
  // supermarket bag with a leek sticking out
  const [x, y] = p;
  shade(ctx, taperPoly([[x + 6, y - 10], [x + 26, y - 120]], [7, 6]), { base: '#7fbf4a', shade: '#3e6e22', size: 10, ink: 2.4 }, L);
  shade(ctx, taperPoly([[x + 26, y - 118], [x + 40, y - 168]], [9, 4]), { base: '#3f9a2e', shade: '#1f5a16', size: 10, ink: 2.4 }, L);
  const P = [[x - 14, y - 6], [x + 14, y - 6], [x + 48, y + 30], [x + 52, y + 96], [x + 30, y + 112], [x - 30, y + 112], [x - 52, y + 96], [x - 48, y + 30]];
  shade(ctx, P, { base: '#f2f3f6', shade: '#b8bccb', size: 40, ink: 3, detail: c => { c.strokeStyle = 'rgba(120,125,150,.6)'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(x - 30, y + 40); c.quadraticCurveTo(x - 10, y + 80, x - 26, y + 104); c.moveTo(x + 20, y + 30); c.quadraticCurveTo(x + 30, y + 70, x + 18, y + 106); c.stroke();
    c.fillStyle = 'rgba(220,60,40,.8)'; c.fillRect(x - 18, y + 54, 36, 16); } }, L);
  // handles
  ctx.save(); ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(x - 14, y - 4); ctx.quadraticCurveTo(x, y - 34, x + 14, y - 4); ctx.stroke(); ctx.strokeStyle = '#f2f3f6'; ctx.lineWidth = 3.5; ctx.stroke(); ctx.restore();
}

// ================= ZORO (cameo, lost) =================
const ZO = { hair: '#4fae4a', hairS: '#1f5a24', hairM: '#3a8a3a', skin: '#e9b98f', skinS: '#a8724f', shirt: '#f2f1ea', shirtS: '#a9aab8', hara: '#2f6b33', haraS: '#123a16', pants: '#1b1c22', pantsS: '#050507', boot: '#0c0c10', sw1: '#f4f2ee', sw2: '#1a1a1e', sw3: '#8b1a1a', hilt: '#d9b54a' };
function zSword(ctx, a, b, col, L) {
  // scabbard a->b with hilt at a
  const d = norm(sub(b, a)), n = perp(d);
  shade(ctx, taperPoly([a, b], [7, 6], 4), { base: col, shade: '#000', size: 10, ink: 2.4, hi: 'rgba(255,255,255,.6)', hiA: 0.5 }, L);
  const g = add(a, mul(d, -4)); shade(ctx, ellPoly(g[0], g[1], 12, 6, Math.atan2(d[1], d[0]) + Math.PI / 2, 16), { base: ZO.hilt, shade: '#6a4c08', size: 8, ink: 2 }, L);
  const h0 = add(a, mul(d, -8)), h1 = add(a, mul(d, -62));
  shade(ctx, taperPoly([h0, h1], [6, 6], 4), { base: '#2a2a30', shade: '#000', size: 8, ink: 2.2, detail: c => { c.strokeStyle = 'rgba(230,230,240,.7)'; c.lineWidth = 2; for (let k = 0; k < 6; k++) { const p = mix(h0, h1, (k + 0.5) / 6); c.beginPath(); c.moveTo(...add(p, mul(n, 6))); c.lineTo(...add(add(p, mul(d, -6)), mul(n, -6))); c.stroke(); } } }, L);
}
export function drawZoro(ctx, J, L, t = 0) {
  const up = norm(sub(J.neck, J.hip)), side = perp(up), fc = J.fc;
  const cl = (base, sh, far, extra = {}) => ({ base, shade: sh, size: 40, ink: 3.2, hi: 'rgba(255,255,255,.35)', hiA: far ? 0.1 : 0.2, ...extra });
  const DL = dimL(L);
  // far arm
  { const [pts, ws] = limbPts(J.shF, J.elF, J.haF, [22, 18, 6], [18, 15, 3]); shade(ctx, taperPoly(pts, ws), cl(ZO.skin, ZO.skinS, true), DL); shade(ctx, ellPoly(J.haF[0], J.haF[1], 15, 15, 0, 16), cl(ZO.skin, ZO.skinS, true, { size: 14 }), DL); }
  const leg = (Hp, K, F, far) => { const [pts, ws] = limbPts(Hp, K, F, [34, 27, 6], [27, 22, 3]); const LL = far ? DL : L;
    shade(ctx, taperPoly(pts, ws), cl(ZO.pants, ZO.pantsS, far, { hi: 'rgba(160,170,200,.5)' }), LL);
    const foot = [add(F, [-fc * 22, -26]), add(F, [fc * 22, -26]), add(F, [fc * 52, 4]), add(F, [fc * 50, 18]), add(F, [-fc * 26, 18]), add(F, [-fc * 28, -4])];
    shade(ctx, foot, { base: ZO.boot, shade: '#000', size: 22, ink: 3, hi: 'rgba(180,180,200,.6)', hiA: 0.4 }, LL); };
  leg(J.hipF, J.knF, J.ftF, true); leg(J.hipN, J.knN, J.ftN, false);
  // torso: white open shirt + green haramaki
  const tp = [add(J.hip, mul(up, -10)), mix(J.hip, J.neck, 0.3), mix(J.hip, J.neck, 0.6), mix(J.hip, J.neck, 0.88), add(J.neck, mul(up, -18))];
  shade(ctx, taperPoly(tp, [50, 50, 56, 66, 60], 3), cl(ZO.shirt, ZO.shirtS, false, { size: 60, detail: c => {
    const a = add(J.neck, mul(up, -22)), b = mix(J.hip, J.neck, 0.55); line(c, [add(a, mul(side, -fc * 18)), b, add(a, mul(side, fc * 22))], 3, 'rgba(60,60,80,.7)');
    c.fillStyle = ZO.skin; c.beginPath(); c.moveTo(...add(a, mul(side, -fc * 16))); c.lineTo(...b); c.lineTo(...add(a, mul(side, fc * 20))); c.closePath(); c.fill();
    // chest scar
    line(c, [add(mix(J.hip, J.neck, 0.82), mul(side, -fc * 8)), add(mix(J.hip, J.neck, 0.6), mul(side, fc * 12))], 2.5, 'rgba(150,60,50,.8)'); } }), L);
  const h0 = add(J.hip, mul(up, -6)), h1 = mix(J.hip, J.neck, 0.3);
  shade(ctx, taperPoly([h0, h1], [54, 52], 3), cl(ZO.hara, ZO.haraS, false, { size: 40, detail: c => { for (const k of [0.3, 0.65]) { const q = mix(h0, h1, k); line(c, [add(q, mul(side, -48)), add(q, mul(side, 48))], 2, 'rgba(0,0,0,.35)'); } } }), L);
  for (const [S, far] of [[J.shF, true], [J.shN, false]]) shade(ctx, ellPoly(S[0], S[1] + 8, 24, 22, 0, 24), cl(ZO.shirt, ZO.shirtS, far, { size: 26, ink: 0.01 }), far ? DL : L);
  shade(ctx, taperPoly([J.neck, add(J.neck, mul(up, 40))], [16, 15]), { base: ZO.skin, shade: ZO.skinS, size: 20 }, L);
  // swords on the far hip (behind body)
  const hipS = add(add(J.hip, mul(side, fc * 6)), mul(up, 10));
  const sd = norm(add(mul(up, -0.45), mul(side, -fc * 0.9)));
  [[ZO.sw3, -14], [ZO.sw2, 0], [ZO.sw1, 14]].forEach(([c, o]) => { const a = add(add(hipS, mul(up, o * 0.6 + 26)), mul(side, fc * 26)); zSword(ctx, a, add(a, mul(sd, 230 + o)), c, L); });
  zoroHead(ctx, J, L, t);
  // near arm, hand resting on the hilts
  { const [pts, ws] = limbPts(J.shN, J.elN, J.haN, [23, 19, 6], [19, 16, 4]); shade(ctx, taperPoly(pts, ws), cl(ZO.skin, ZO.skinS, false, { grad: [J.shN[0], J.shN[1], J.haN[0], J.haN[1]], size: 30 }), L);
    shade(ctx, ellPoly(J.haN[0], J.haN[1], 16, 16, 0, 18), cl(ZO.skin, ZO.skinS, false, { size: 16 }), L); }
}
function zoroHead(ctx, J, L, t) {
  const r = J.hr * 0.95, fc = J.fc;
  ctx.save(); ctx.translate(J.head[0], J.head[1]); ctx.rotate((J.headTilt || 0) * fc); ctx.scale(fc * (J.lookBack ? -1 : 1), 1);
  const sk = catmull([[-0.82, -0.1], [-0.78, -0.58], [-0.4, -0.92], [0.15, -0.96], [0.6, -0.72], [0.82, -0.28], [0.84, 0.12], [0.76, 0.46], [0.54, 0.78], [0.3, 0.97], [0.0, 0.96], [-0.3, 0.74], [-0.6, 0.48], [-0.8, 0.2]].map(([x, y]) => [x * r, y * r]), 6);
  shade(ctx, sk, { base: ZO.skin, shade: ZO.skinS, size: r * 0.7, ink: 3.6 }, L);
  shade(ctx, ellPoly(-r * 0.58, r * 0.14, r * 0.13, r * 0.2, 0.2, 20), { base: ZO.skin, shade: ZO.skinS, size: r * 0.18, ink: 2.6 }, L);
  // three gold earrings
  for (let i = 0; i < 3; i++) { ctx.strokeStyle = '#e7c34a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-r * 0.6 - 2, r * 0.3 + i * 7); ctx.lineTo(-r * 0.6 - 2, r * 0.3 + i * 7 + 16); ctx.stroke(); }
  // short spiky green hair
  const H = [];
  for (let i = 0; i < 11; i++) { const a = -Math.PI * 0.98 + i / 10 * Math.PI * 0.95; const bx = Math.cos(a) * r * 0.86, by = Math.sin(a) * r * 0.86 - r * 0.06; const tx = Math.cos(a) * r * 1.14, ty = Math.sin(a) * r * 1.12 - r * 0.1;
    H.push([bx, by], [tx + Math.cos(a + 1.4) * r * 0.06, ty + Math.sin(a + 1.4) * r * 0.06]); }
  const cap = [[-r * 0.86, r * 0.05], ...H, [r * 0.8, -r * 0.3], [r * 0.6, -r * 0.42], [r * 0.2, -r * 0.5], [-r * 0.2, -r * 0.44], [-r * 0.5, -r * 0.22], [-r * 0.62, r * 0.05]];
  shade(ctx, cap, { base: ZO.hair, shade: ZO.hairS, mid: ZO.hairM, size: r * 0.4, ink: 3.2, hi: '#a8f0a0', hiA: 0.6 }, L);
  const ink = (w, c = INK) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; };
  // scarred closed far... near eye (left) + open eye
  ink(3.4); ctx.beginPath(); ctx.moveTo(-r * 0.12, r * 0.02); ctx.lineTo(r * 0.18, r * 0.04); ctx.stroke();
  ink(3, 'rgba(140,50,40,.9)'); ctx.beginPath(); ctx.moveTo(r * 0.06, -r * 0.3); ctx.lineTo(-r * 0.02, r * 0.38); ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(r * 0.52, r * 0.02, r * 0.14, r * 0.11, 0, 0, TAU); ctx.fill(); ink(2.8); ctx.stroke();
  ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(r * 0.55 + (J.look || 0) * r * 0.05, r * 0.03, r * 0.05, 0, TAU); ctx.fill();
  ink(4); ctx.beginPath(); ctx.moveTo(-r * 0.2, -r * 0.16); ctx.lineTo(r * 0.24, -r * 0.1); ctx.moveTo(r * 0.38, -r * 0.18); ctx.lineTo(r * 0.7, -r * 0.24); ctx.stroke();
  ink(2.6); ctx.beginPath(); ctx.moveTo(r * 0.36, r * 0.18); ctx.lineTo(r * 0.42, r * 0.32); ctx.lineTo(r * 0.34, r * 0.34); ctx.stroke();
  // confused wavy mouth
  ink(3.4); ctx.beginPath(); ctx.moveTo(r * 0.16, r * 0.56); ctx.quadraticCurveTo(r * 0.26, r * 0.5, r * 0.34, r * 0.57); ctx.quadraticCurveTo(r * 0.42, r * 0.63, r * 0.5, r * 0.55); ctx.stroke();
  // sweat drop
  ctx.fillStyle = '#9fd8ff'; ctx.beginPath(); ctx.moveTo(r * 0.82, -r * 0.5); ctx.quadraticCurveTo(r * 0.98, -r * 0.24, r * 0.84, -r * 0.18); ctx.quadraticCurveTo(r * 0.7, -r * 0.26, r * 0.82, -r * 0.5); ctx.fill(); ink(2.4); ctx.stroke();
  ctx.restore();
}
