// pose (v4 POSES format) -> v5 joint set
import { D2R, add, sub, mul, norm, ik, lerp, mix, EASE, clamp } from './core.js';
import { POSES, poseOf, blendPose } from './char.js';
const SC = 2.0, UA = 158, FA = 146, TH = 205, SH = 200, TORSO = 264;
const LMAX = (205 + 200) * 0.996;
function reach(f) { if (f[1] >= 168) return Math.sqrt(Math.max(0, LMAX * LMAX - (f[0] * SC) * (f[0] * SC))) * 0.995; return Math.min(f[1] * 2.15, LMAX); }
export function groundHip(P) { return -Math.min(reach(P.fF), reach(P.fB)); }
// extra poses
Object.assign(POSES, {
  walkA: { lean: 4, hd: 2, hF: [-30, 112], hB: [40, 108], fF: [70, 178], fB: [-60, 182] },
  walkB: { lean: 4, hd: 2, hF: [30, 112], hB: [-30, 110], fF: [-10, 186], fB: [20, 150] },
  bagDown: { lean: 46, hd: -10, hF: [40, 120], hB: [-30, 160], fF: [70, 150], fB: [-60, 150] },
  look: { lean: 0, hd: 18, hF: [60, -60], hB: [-12, 120], fF: [40, 184], fB: [-40, 184] },
  swat: { lean: -10, hd: 6, hF: [-120, -40], hB: [20, 100], fF: [50, 184], fB: [-50, 184] },
  serious: { lean: 6, hd: -2, hF: [40, 70], hB: [-20, 90], fF: [70, 182], fB: [-70, 182] },
  sPunch: { lean: 26, hd: -6, hF: [158, -10], hB: [-40, 40], fF: [110, 160], fB: [-110, 150] },
  sWind: { lean: -8, hd: 4, hF: [-90, 10], hB: [80, -30], fF: [100, 164], fB: [-100, 160] },
  chop: { lean: 30, hd: -8, hF: [160, 10], hB: [-80, 60], fF: [120, 150], fB: [-130, 130] },
  chopEnd: { lean: 18, hd: -4, hF: [-150, -10], hB: [-60, 70], fF: [110, 156], fB: [-120, 140] },
  gFloat: { lean: -2, hd: -4, hF: [20, 118], hB: [-14, 120], fF: [10, 186], fB: [-24, 176] },
  gTwin: { lean: 0, hd: -6, hF: [120, -60], hB: [120, 40], fF: [50, 184], fB: [-50, 184] },
  gPoint: { lean: 2, hd: -2, hF: [150, -40], hB: [-14, 120], fF: [40, 184], fB: [-40, 184] },
  gHurt: { lean: -40, hd: 30, hF: [-70, -120], hB: [-100, -40], fF: [70, 170], fB: [-30, 182] },
  hurtAir2: { lean: -60, hd: 34, hF: [-100, -110], hB: [-120, -40], fF: [100, 100], fB: [20, 150] },
  idle: { lean: 2, hd: 2, hF: [30, 112], hB: [-20, 116], fF: [44, 184], fB: [-44, 184] },
});
export const k = (t, p, x, y = null, fc, e, arc) => { const o = { t, p, x, y }; if (fc != null) o.fc = fc; if (e) o.e = e; if (arc) o.arc = arc; return o; };
export function prep(keys) { let last = { x: 0, y: null, fc: 1, p: 'stance' }; return keys.map(q => { const o = Object.assign({}, last, q); o.P = poseOf(o.p); last = o; return o; }); }
export function sampleK(K, t) {
  if (t <= K[0].t) { const a = K[0]; return { x: a.x, y: a.y == null ? groundHip(a.P) : a.y, fc: a.fc, P: a.P, v: [0, 0], grounded: a.y == null }; }
  const L = K[K.length - 1]; if (t >= L.t) return { x: L.x, y: L.y == null ? groundHip(L.P) : L.y, fc: L.fc, P: L.P, v: [0, 0], grounded: L.y == null };
  let i = 0; while (K[i + 1].t <= t) i++;
  const a = K[i], b = K[i + 1]; const ef = EASE[b.e || 'io']; const r = (t - a.t) / (b.t - a.t); const u = ef(r);
  const P = blendPose(a.P, b.P, u);
  const ay = a.y == null ? groundHip(a.P) : a.y, by = b.y == null ? groundHip(b.P) : b.y;
  let y = lerp(ay, by, u); if (a.y == null && b.y == null) y = groundHip(P);
  if (b.arc) y -= Math.sin(u * Math.PI) * b.arc;
  const u2 = ef(Math.min(1, r + 0.02)); const dt = (b.t - a.t) * 0.02 || 1e-3;
  const v = [(b.x - a.x) * (u2 - u) / dt, (by - ay) * (u2 - u) / dt];
  return { x: lerp(a.x, b.x, u), y, fc: u < 0.5 ? a.fc : b.fc, P, v, grounded: a.y == null && b.y == null };
}
export function rig(S, extra = {}) {
  const P = S.P, fc = S.fc, l = P.lean * D2R;
  const H = [S.x, S.y];
  const up = [fc * Math.sin(l), -Math.cos(l)];
  const fwd = [fc * Math.cos(l), Math.sin(l)];
  const hl = (P.lean + P.hd) * D2R; const hup = [fc * Math.sin(hl), -Math.cos(hl)];
  const neck = add(H, mul(up, TORSO));
  const hr = extra.hr || 84;
  const head = add(neck, mul(hup, hr + 14));
  const T = v => [fc * v[0] * SC, v[1] * SC];
  const shN = add(add(neck, mul(up, -28)), mul(fwd, 16)), shF = add(add(neck, mul(up, -24)), mul(fwd, -20));
  const hipN = add(add(H, mul(up, -14)), mul(fwd, 17)), hipF = add(add(H, mul(up, -12)), mul(fwd, -17));
  const Sh = neck;
  const arm = (sh, rel) => { const tgt = add(Sh, T(rel)); const c1 = ik(sh, tgt, UA, FA, 1), c2 = ik(sh, tgt, UA, FA, -1);
    const s1 = c1[0][1] - fc * c1[0][0] * 0.3, s2 = c2[0][1] - fc * c2[0][0] * 0.3; return s1 > s2 ? c1 : c2; };
  const leg = (hp, rel) => { let tgt = add(H, T(rel)); if (S.grounded && rel[1] >= 120) tgt = [tgt[0], 0]; const c1 = ik(hp, tgt, TH, SH, 1), c2 = ik(hp, tgt, TH, SH, -1);
    return fc * c1[0][0] > fc * c2[0][0] ? c1 : c2; };
  const [elN, haN] = arm(shN, P.hF), [elF, haF] = arm(shF, P.hB), [knN, ftN] = leg(hipN, P.fF), [knF, ftF] = leg(hipF, P.fB);
  return { fc, hip: H, neck, head, hr, headTilt: (P.hd * 0.6 + P.lean * 0.25) * D2R, shN, elN, haN, shF, elF, haF, hipN, knN, ftN, hipF, knF, ftF, up, fwd, ...extra };
}
