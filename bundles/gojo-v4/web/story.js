import { W, H, TAU, clamp, lerp, sstep, hash, rng, EASE, track, step, rg, lg, glow, INK, add, mix, sub, norm, mul, noise1, win, rot, len } from './core.js';
import { prep, sampleK, solve, drawFighter, drawGhost, gojoHead, narutoHead, SK, PAL, cel, signHand, fist } from './char.js';
import { initBG, drawCity, drawVoid, drawSpace, drawEarth, AX, AY, visibleBuildings } from './bg.js';
import * as F from './fx.js';
import { sOf, lastHold, segAt, HOLDS } from './timemap.js';

const k = (t, p, x, y = null, fc, e, arc) => { const o = { t, p, x, y }; if (fc != null) o.fc = fc; if (e) o.e = e; if (arc) o.arc = arc; return o; };
// ================= CHARACTER TRACKS =================
const G = prep([
  k(0, 'pockets', -260, null, 1), k(6.7, 'pockets', -260), k(6.95, 'lean', -262, null, 1, 'o'), k(7.15, 'punch', -248, null, 1, 'oo'), k(7.4, 'stance', -258),
  k(7.65, 'block', -260, null, 1, 'o'), k(7.95, 'kickHi', -255, null, 1, 'oo'), k(8.2, 'stance', -260), k(8.4, 'duck', -262, null, 1, 'oo'), k(8.75, 'duck', -262),
  k(9.0, 'stance', -260), k(9.3, 'pockets', -250),
  k(9.6, 'stance', -230), k(9.95, 'block', -236, null, 1, 'o'), k(10.15, ['block', { hF: [50, -40], hB: [62, -62] }], -242, null, 1, 'o'), k(10.35, ['block', { fF: [72, 110] }], -244, null, 1, 'o'),
  k(10.6, 'punch', -205, null, 1, 'oo'), k(10.8, 'hook', -195, null, 1, 'oo'), k(11.0, 'lean', -212, null, 1, 'o'), k(11.2, 'kickMid', -200, null, 1, 'oo'), k(11.42, 'stance', -210),
  k(11.55, 'crouch', -210), k(11.75, 'tuck', -150, -360, 1, 'o'), k(11.95, 'airKick', -125, -250, 1, 'io'), k(12.1, 'airKick', -108, -215, 1, 'o'), k(12.3, 'land', -70, null, 1, 'i'), k(12.5, 'pockets', -120),
  k(12.75, 'pockets', -120), k(13.62, 'pockets', -120), k(13.8, ['palm', { hF: [-40, 40], lean: -12 }], -128, null, 1, 'o'), k(13.9, 'palm', -112, null, 1, 'oo'), k(14.4, 'pockets', -120),
  k(16.4, 'pockets', -120), k(16.65, 'palm', -118, null, 1, 'o'), k(16.95, 'palm', -118), k(17.08, 'knee', -100, null, 1, 'oo'), k(17.4, 'stance', -110), k(18.4, 'pockets', -120),
  k(21.5, 'pockets', -125), k(21.65, 'stance', -140, null, 1, 'o'), k(21.8, 'block', -150, null, 1, 'o'), k(22.0, ['block', { hF: [50, -40], hB: [62, -62] }], -152, null, 1, 'o'), k(22.15, 'block', -154, null, 1, 'o'),
  k(22.3, ['block', { hF: [50, -40], hB: [62, -62] }], -156, null, 1, 'o'), k(22.5, 'hook', -112, null, 1, 'oo'), k(22.7, 'duck', -120, null, 1, 'oo'), k(22.9, 'upper', -96, null, 1, 'oo'), k(23.1, 'stance', -100),
  k(23.24, 'stance', -100), k(23.26, 'tuck', -120, -860, 1, 's'), k(23.5, 'airKick', -30, -670, 1, 'o'), k(23.62, 'airKick', -10, -640, 1, 'o'), k(23.95, 'land', -40, null, 1, 'i'),
  k(24.15, 'crouch', -20), k(24.27, 'airWind', -30, -200, 1, 'o'), k(24.36, ['punch', { fF: [70, 120], fB: [-80, 150] }], 5, -280, 1, 'o'), k(24.45, ['punch', { fF: [70, 120], fB: [-80, 150] }], -12, -290, 1, 'o'), k(24.75, 'land', -80, null, 1, 'i'),
  k(25.0, 'stance', -80), k(25.2, 'stance2', -90, null, 1, 'o'), k(25.4, 'windup', -112, null, 1, 'o'), k(25.48, 'punch', 165, null, 1, 'oo'), k(25.85, 'punch', 172), k(26.2, 'stance', 170),
  k(26.5, 'pockets', 200), k(27.6, 'stance', 200), k(28.0, ['palm', { hF: [140, -30] }], 200, null, 1, 'o'), k(28.6, ['palm', { hF: [150, -30] }], 198, null, 1, 'oo'), k(29.4, 'palm', 195), k(29.9, 'pockets', 200),
  k(31.9, 'sign', 100, null, 1), k(37.7, 'sign', 100), k(37.72, 'crouch', 360, null, 1, 's'), k(37.97, 'windup', 360, null, 1, 'o'), k(38.2, 'windup', 360),
]);
const SPACE_G = prep([
  k(38.2, 'float', 0, -320, 1), k(38.9, 'float', 0, -330), k(39.3, 'twin', 0, -330, 1, 'o'), k(41.0, 'twin', 0, -330), k(41.8, ['twin', { hF: [100, 10], hB: [100, 20] }], 0, -330, 1, 'io'),
  k(42.4, ['palm', { hF: [120, 40], hB: [-10, 110] }], 0, -330, 1, 'o'), k(43.4, ['palm', { hF: [120, 40], hB: [-10, 110] }], 0, -330), k(43.6, ['palm', { hF: [80, 150], hB: [-10, 110] }], 0, -330, 1, 'oo'),
  k(45, 'float', 0, -330), k(60, 'float', 0, -330),
]);
const N = prep([
  k(0, 'jump', 300, -1500, -1), k(2.5, 'jump', 300, -1500, -1), k(2.9, 'land', 260, null, -1, 'i'), k(3.3, 'stance', 260), k(3.55, 'point', 260, null, -1, 'o'), k(4.5, 'point', 260), k(4.8, 'stance', 260),
  k(5.0, 'signN', 260, null, -1, 'o'), k(6.3, 'signN', 260), k(6.6, 'stance', 320), k(9.4, 'stance', 320),
  k(9.6, 'dash', 200, null, -1, 'i'), k(9.9, 'punch', -40, null, -1, 'oo'), k(10.1, 'cross', -45, null, -1, 'oo'), k(10.3, 'kickMid', -40, null, -1, 'oo'), k(10.55, 'block', -40, null, -1, 'o'),
  k(10.75, 'duck', -30, null, -1, 'oo'), k(10.95, 'upper', -42, null, -1, 'oo'), k(11.2, 'hurt', 50, null, -1, 'oo'), k(11.45, 'skid', 140, null, -1, 'o'), k(11.6, 'sweep', 70, null, -1, 'oo'),
  k(11.9, 'stance', 70), k(12.05, 'block', 74, null, -1, 'o'), k(12.3, 'skid', 260, null, -1, 'o'), k(12.45, 'stance', 300), k(12.55, 'dash', 160, null, -1, 'i'), k(12.75, 'punch', 64, null, -1, 'oo'),
  k(13.8, 'punch', 66), k(14.0, 'hurtAir', 300, -260, -1, 'oo'), k(14.25, 'hurtAir', 520, -120, -1, 'l'), k(14.4, 'skid', 600, null, -1, 'i'), k(14.6, 'stance', 600),
  k(14.75, 'orb', 600, null, -1, 'o'), k(15.3, 'orb', 600), k(15.45, 'orbRun', 470, null, -1, 'i'), k(15.85, 'orbRun', 75, null, -1, 'l'), k(16.75, 'orbRun', 70),
  k(16.95, ['orbRun', { lean: 30 }], 10, null, -1, 'i'), k(17.08, 'hurtAir', 20, -120, -1, 'oo'), k(17.5, 'hurtAir', 330, -420, -1, 'o'), k(17.95, 'skid', 560, null, -1, 'i'), k(18.3, 'crouch', 560),
  k(18.9, 'power', 560), k(19.05, 'roar', 560, null, -1, 'o'), k(21.3, 'roar', 560), k(21.5, 'stance2', 560),
  k(21.6, 'dash', 320, null, -1, 'i'), k(21.8, 'punch', 22, null, -1, 'oo'), k(22.0, 'cross', 22, null, -1, 'oo'), k(22.15, 'punch', 22, null, -1, 'oo'), k(22.3, 'cross', 22, null, -1, 'oo'),
  k(22.5, 'block', 32, null, -1, 'o'), k(22.7, 'kickHi', 30, null, -1, 'oo'), k(22.9, 'hurtAir', 70, -280, -1, 'oo'), k(23.25, 'hurtAir', 160, -560, -1, 'o'), k(23.6, 'hurtAir', 200, -470, -1, 'l'),
  k(23.85, 'land', 210, null, -1, 'i'), k(24.05, 'crouch', 210), k(24.27, 'airWind', 430, -200, -1, 'o'), k(24.36, ['punch', { fF: [70, 120], fB: [-80, 150] }], 395, -280, -1, 'o'), k(24.45, ['punch', { fF: [70, 120], fB: [-80, 150] }], 412, -290, -1, 'o'),
  k(24.75, 'land', 410, null, -1, 'i'), k(25.0, 'stance2', 400), k(25.45, 'stance2', 400), k(25.52, 'hurt', 395, null, -1, 'oo'), k(25.6, 'hurtAir', 520, -180, -1, 'oo'), k(26.0, 'skid', 760, null, -1, 'i'),
  k(26.3, 'crouch', 760), k(26.6, 'orbUp', 760, null, -1, 'o'), k(27.95, 'orbUp', 760), k(28.1, 'throw', 760, null, -1, 'oo'), k(28.7, 'throw', 760), k(28.95, 'hurt', 800, null, -1, 'oo'), k(29.5, 'crouch', 820, null, -1, 'o'),
  k(31.9, 'stance2', 600, null, -1), k(33.3, 'stance2', 600), k(33.6, 'frozen', 600, null, -1, 'o'), k(38.2, 'frozen', 600),
]);
function shiftX(K, a, b, dx) { for (const q of K) if (q.t >= a && q.t <= b) q.x += dx; }
shiftX(N, 9.85, 11.1, 110); shiftX(N, 12.7, 13.85, 90); shiftX(N, 15.8, 16.96, 115); shiftX(N, 21.75, 22.75, 110); shiftX(N, 11.55, 11.65, 40);
const SPACE_N = prep([k(38.2, ['frozen', { lean: -10 }], 40, 600, -1), k(43.0, ['frozen', { lean: -20, hd: -24 }], 30, 620), k(60, 'frozen', 30, 620)]);
const CL = [
  { ap: 5.95, poof: 7.25, K: prep([k(0, 'stance', 120, null, -1), k(6.6, 'stance', 120), k(6.8, 'dash', 0, null, -1, 'i'), k(6.97, 'punch', -60, null, -1, 'oo'), k(7.15, 'hurt', -40, null, -1, 'oo')]) },
  { ap: 5.95, poof: 8.05, K: prep([k(0, 'stance', 430, null, -1), k(7.3, 'crouch', 430), k(7.5, 'jump', 230, -480, -1, 'o'), k(7.72, 'airKick', -20, -330, -1, 'io'), k(7.95, 'hurtAir', -40, -380, -1, 'oo')]) },
  { ap: 5.95, poof: 8.6, K: prep([k(0, 'stance', 560, null, -1), k(8.05, 'stance', 560), k(8.2, 'dash', 200, null, -1, 'i'), k(8.45, 'punch', -110, null, -1, 'oo'), k(8.6, 'hurt', -100, null, -1, 'o')]) },
  { ap: 5.95, poof: 8.6, K: prep([k(0, 'stance', 700, null, -1), k(7.85, 'crouch', 700), k(8.2, 'tuck', -560, -200, 1, 'io', 300), k(8.3, 'land', -560, null, 1, 'i'), k(8.45, 'punch', -410, null, 1, 'oo'), k(8.6, 'hurt', -420, null, 1, 'o')]) },
];
// expression / state tracks
const GX = { expr: [[0, 'smirk'], [12.75, 'grin'], [14.0, 'smirk'], [20.0, 'serious'], [23.0, 'smirk'], [25.2, 'shout'], [25.9, 'smirk'], [28.0, 'serious'], [29.6, 'smirk'], [31.8, 'serious'], [33.0, 'smirk'], [36.7, 'grin'], [37.5, 'serious'], [38.2, 'smirk'], [41.8, 'shout'], [43.0, 'serious'], [45, 'smirk'], [55.4, 'grin']],
  blind: [[0, 'full'], [31.5, 'off']], glow: [[0, 0], [12.7, 0.3], [14.2, 0], [16.5, 0.6], [17.5, 0], [25.0, 0.8], [26.0, 0], [27.8, 0.7], [29.6, 0], [31.5, 1]],
  hand: [[0, 'fist'], [13.85, 'palm'], [14.4, 'fist'], [16.6, 'palm'], [17.0, 'fist'], [28.0, 'palm'], [29.9, 'fist'], [31.9, 'sign'], [37.7, 'fist'], [42.4, 'palm'], [45, 'fist']] };
const NX = { expr: [[0, 'yell'], [2.9, 'angry'], [3.5, 'grin'], [4.7, 'angry'], [5.0, 'yell'], [6.2, 'angry'], [8.6, 'shock'], [9.2, 'angry'], [9.6, 'yell'], [11.2, 'pain'], [11.5, 'angry'], [12.75, 'yell'], [13.1, 'shock'], [13.9, 'pain'], [14.6, 'angry'], [15.25, 'yell'], [16.1, 'angry'], [16.8, 'shock'], [17.08, 'pain'], [18.6, 'angry'], [19.05, 'yell'], [21.4, 'angry'], [21.8, 'yell'], [22.9, 'pain'], [24.1, 'yell'], [24.6, 'angry'], [25.5, 'pain'], [26.4, 'angry'], [27.0, 'yell'], [28.9, 'pain'], [31.9, 'angry'], [33.6, 'shock']],
  kurama: [[0, 0], [19.6, 1]], hand: [[0, 'fist'], [14.75, 'palm'], [17.0, 'fist'], [26.6, 'palm'], [28.7, 'fist']] };


// ================= CAMERA (auto-framing shots, v3 time) =================
const CL0 = () => CL[0].K, CL1 = () => CL[1].K;
// shot: {t, m:'two'|'fix', who:[tracks], z, z1, part:'upper', dx, dy, x,y,x1,y1, e}
const S = (t, o) => Object.assign({ t }, o);
const TWO = (t, z, o = {}) => S(t, Object.assign({ m: 'two', who: ['G', 'N'], z }, o));
const FIX = (t, x, y, z, o = {}) => S(t, Object.assign({ m: 'fix', x, y, z }, o));
const SHOTS_A = [
  FIX(2.4, 120, -600, 0.62, { x1: 230, y1: -380, z1: 0.9, e: 'o' }),
  TWO(2.95, 1.9, { who: ['N'], z1: 2.1 }), TWO(4.45, 2.2, { who: ['G'], part: 'upper', z1: 2.4 }),
  TWO(4.95, 2.4, { who: ['N'], part: 'upper', z1: 2.7 }),
  FIX(5.9, 200, -330, 0.88, { x1: 180, y1: -330, z1: 0.98 }),
  TWO(6.6, 1.9, { who: ['G', 'C0'] }), TWO(7.3, 1.6, { who: ['G', 'C1'] }), TWO(8.1, 1.25, { who: ['G', 'C2', 'C3'] }),
  TWO(8.7, 2.1, { who: ['G'], z1: 2.3 }),
  TWO(9.5, 1.8), TWO(11.55, 1.6),
  TWO(12.72, 2.3, { part: 'upper', z1: 2.6 }),
  TWO(13.85, 1.7), TWO(14.08, 1.9, { who: ['N'] }), TWO(14.7, 2.4, { who: ['N'], part: 'upper', z1: 2.6 }),
  TWO(15.45, 1.7), TWO(16.6, 1.9, { part: 'upper' }), TWO(17.06, 1.5),
  TWO(17.9, 1.9, { who: ['N'] }), TWO(18.85, 2.6, { who: ['N'], part: 'upper', z1: 2.9 }),
  FIX(19.55, 560, -330, 1.0, { x1: 560, y1: -330, z1: 1.2, e: 'o' }), TWO(20.6, 2.0, { who: ['N'], z1: 2.2 }),
  TWO(21.5, 1.85), TWO(23.2, 1.5), TWO(24.0, 1.8),
  TWO(25.05, 2.7, { who: ['G'], part: 'upper', z1: 3.0 }), TWO(25.41, 1.6),
  TWO(26.3, 1.9, { who: ['N'], part: 'upper', z1: 2.1 }), FIX(26.95, 760, -520, 1.15, { x1: 760, y1: -520, z1: 1.3 }),
  TWO(27.55, 2.3, { who: ['G'], part: 'upper', z1: 2.5 }), FIX(28.15, 470, -380, 1.0, { x1: 470, y1: -400, z1: 0.92 }),
  FIX(28.8, 470, -420, 0.72, { x1: 470, y1: -420, z1: 0.62, e: 'o' }),
  FIX(30.0, 470, -420, 0.62),
];
const SHOTS_D = [ // v3 time 31.9..38.2 (only used for world shots)
  TWO(33.0, 1.25, { z1: 1.4 }), TWO(33.65, 1.55, { z1: 1.75 }), TWO(37.5, 1.9, { z1: 2.1 }), TWO(38.2, 1.9),
];
const SHOTS_SP = [
  TWO(38.2, 1.2, { who: ['SG', 'SN'], z1: 1.3 }), TWO(39.25, 2.3, { who: ['SG'], part: 'upper', z1: 2.6 }),
  FIX(41.6, 60, -420, 1.3, { x1: 60, y1: -430, z1: 1.45 }),
  FIX(43.5, 0, -100, 0.95, { x1: 0, y1: 800, z1: 0.42, e: 'i' }), FIX(44.3, 0, 1350, 0.42, { x1: 0, y1: 1700, z1: 0.3, e: 'o' }),
  FIX(46.0, 0, 2050, 0.24, { x1: 0, y1: 2100, z1: 0.2, e: 'o' }), FIX(47.3, 0, 2100, 0.2),
];
function bboxJ(J, part) {
  const pts = part === 'upper' ? [J.H, J.Sh, J.Hd, J.hF, J.hB, J.eF, J.eB] : [J.H, J.Sh, J.Hd, J.hF, J.hB, J.fF, J.fB, J.kF, J.kB];
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const p of pts) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
  const hr = SK.HR * J.sc; x0 = Math.min(x0, J.Hd[0] - hr * 1.5); x1 = Math.max(x1, J.Hd[0] + hr * 1.5); y0 = Math.min(y0, J.Hd[1] - hr * 2.2); y1 = Math.max(y1, J.Hd[1] + hr);
  x0 -= 20; x1 += 20; y1 += part === 'upper' ? 30 : 20; return [x0, y0, x1, y1];
}
const TRK = () => ({ G, N, SG: SPACE_G, SN: SPACE_N, C0: CL[0].K, C1: CL[1].K, C2: CL[2].K, C3: CL[3].K, GB, NB, CB, GL, NL });
function shotCam(SH, v) {
  let i = 0; while (i + 1 < SH.length && SH[i + 1].t <= v) i++; const sh = SH[i], nx = SH[i + 1]; const T1 = nx ? nx.t : sh.t + 1;
  const u = EASE[sh.e || 'io'](clamp((v - sh.t) / (T1 - sh.t), 0, 1));
  if (sh.m === 'fix') return { x: lerp(sh.x, sh.x1 ?? sh.x, u), y: lerp(sh.y, sh.y1 ?? sh.y, u), z: lerp(sh.z, sh.z1 ?? sh.z, u) };
  const tr = TRK(); let ax = 0, ay = 0, aw = 0, ah = 0, ws = 0;
  for (let q = 0; q < 6; q++) { const tt = Math.max(sh.t, v - q * 0.02), w = 1 - q * 0.12; let bb = null;
    for (const nm of sh.who) { const K = tr[nm]; if (/^C\d$/.test(nm)) { const c = CL[+nm[1]]; if (tt < c.ap || tt > c.poof + 0.1) continue; } const b = bboxJ(solve(sampleK(K, tt)), sh.part); bb = bb ? [Math.min(bb[0], b[0]), Math.min(bb[1], b[1]), Math.max(bb[2], b[2]), Math.max(bb[3], b[3])] : b; }
    if (!bb) continue; ax += (bb[0] + bb[2]) / 2 * w; ay += (bb[1] + bb[3]) / 2 * w; aw += (bb[2] - bb[0]) * w; ah += (bb[3] - bb[1]) * w; ws += w; }
  ax /= ws; ay /= ws; aw /= ws; ah /= ws;
  const zmax = lerp(sh.z, sh.z1 ?? sh.z, u), z = Math.min(zmax, 980 / aw, 1080 / ah);
  return { x: ax + (sh.dx || 0), y: ay + (sh.part === 'upper' ? 120 : 200) / z + (sh.dy || 0), z };
}
function shakeOf(v, z) { let sx = 0, sy = 0; for (const [t0, a, d] of SHAKE) { if (v < t0 || v > t0 + d) continue; const u = (v - t0) / d, amp = a * (1 - u) * (1 - u); sx += noise1(v * 40 + t0) * amp; sy += noise1(v * 43 + t0 * 3) * amp; } return [sx / z, sy / z]; }
let PUNCH = 1, HOLDF = -1; // hit-stop zoom punch multiplier + frame index inside a hold, set per frame
function camFrom(SH, v) { const c = shotCam(SH, v); const [sx, sy] = shakeOf(v, c.z); return { x: c.x + sx, y: c.y + sy, z: c.z * PUNCH }; }
const SHAKE = [[2.9, 22, 0.4], [7.15, 6, 0.15], [7.95, 8, 0.2], [8.55, 8, 0.2], [9.95, 6, 0.12], [10.15, 6, 0.12], [11.2, 10, 0.2], [12.1, 14, 0.25], [12.75, 4, 1.0], [13.9, 18, 0.3], [14.35, 8, 0.2],
  [15.85, 6, 1.0], [17.08, 26, 0.35], [17.95, 18, 0.3], [19.6, 30, 1.6], [21.8, 14, 0.2], [22.0, 8, 0.12], [22.15, 8, 0.12], [22.3, 8, 0.12], [22.9, 18, 0.25], [23.6, 22, 0.3], [23.85, 26, 0.4],
  [24.4, 34, 0.45], [25.5, 40, 0.6], [26.0, 20, 0.3], [27.0, 4, 1.1], [28.8, 60, 1.4], [33.0, 14, 0.8], [43.6, 20, 0.6], [44.3, 30, 1.6], [46.0, 50, 2.0]];
const FLASH = [[2.9, 0.35, 0.2], [12.1, 0.15, 0.15], [13.9, 0.22, 0.2], [17.08, 0.28, 0.25], [19.6, 0.3, 0.3, '255,200,90'], [24.4, 0.3, 0.3, '255,230,170'], [25.5, 0.5, 0.3, '255,40,40'], [28.8, 0.35, 0.5, '255,200,150'], [33.0, 0.6, 0.4, '180,230,255'], [44.3, 0.6, 0.5, '220,160,255'], [46.0, 0.45, 0.35, '255,150,60']];
const DECALS = [{ t: 2.9, x: 260, s: 1, seed: 1 }, { t: 17.95, x: 560, s: 0.9, seed: 2 }, { t: 19.6, x: 560, s: 1.6, seed: 3 }, { t: 23.85, x: 210, s: 1.3, seed: 4 }, { t: 26.0, x: 760, s: 1.0, seed: 5 }, { t: 28.8, x: 470, s: 2.2, seed: 6 }];
const HITS = [[7.15, -110, -330, 0.8], [7.72, -230, -420, 0.8], [7.95, -110, -440, 0.9], [8.5, -260, -420, 0.9], [9.95, -135, -400, 0.7, '255,200,120'], [10.15, -135, -390, 0.7, '255,200,120'], [10.35, -115, -260, 0.7],
  [10.6, -25, -380, 0.7], [11.2, -5, -300, 1.0], [12.1, 70, -240, 1.1], [17.08, -20, -300, 1.2], [21.8, -95, -400, 1.0, '255,190,80'], [22.0, -95, -390, 0.8, '255,190,80'], [22.15, -95, -390, 0.8, '255,190,80'], [22.3, -95, -390, 0.8, '255,190,80'],
  [22.5, 25, -420, 0.8], [22.9, 35, -470, 1.2], [23.6, 170, -650, 1.3], [24.4, 200, -430, 2.0, '255,230,160']];
// city destruction: stage changes + collapsing buildings
const STAGES = [[19.6, 1], [24.4, 2], [28.8, 3]];
let COLL = [];
function cityEnv(v, extra = {}) {
  let stg = 0, st0 = -9; for (const [t0, s] of STAGES) if (v >= t0) { stg = s; st0 = t0; }
  return Object.assign({ decals: DECALS, stage: stg, stageA: clamp((v - st0) / 0.3, 0, 1), collapses: COLL.map(c => ({ k: c.k, i: c.i, age: v - c.t })), debris: v > 28.9 ? 0.8 : (v > 24.45 && v < 27 ? 0.6 : 0),
    dark: v > 19.0 && v < 21.6 ? 0.25 * Math.sin(clamp((v - 19) / 2.6, 0, 1) * Math.PI) : 0 }, extra);
}
function pickCollapses() { // choose buildings near screen centre at each big event
  const rem = []; const used = new Set();
  const ev = [[19.75, 2, 1, 1], [24.5, 2, 2, 1], [24.6, 1, 2, 1], [28.95, 2, 3, 2], [29.0, 1, 3, 2]];
  for (const [te, k, stg, n] of ev) { const cam = shotCam(SHOTS_A, te + 0.4); const vb = visibleBuildings(cam, k).filter(b => (b.x0 + b.x1) / 2 > 140 && (b.x0 + b.x1) / 2 < 940 && !used.has(k + ':' + b.i));
    vb.sort((a, b) => Math.abs((a.x0 + a.x1) / 2 - 540) - Math.abs((b.x0 + b.x1) / 2 - 540)); const pick = []; for (const b of vb) { if (pick.length >= n) break; if (pick.some(p => Math.abs(p.x0 - b.x0) < 160)) continue; pick.push(b); }
    for (const b of pick) { used.add(k + ':' + b.i); COLL.push({ t: te, k, i: b.i }); rem.push([k, stg, [b.i]]); } }
  return { remove: rem };
}

let SOFT = null;
function soft(ctx, cam, fn) {
  if (!SOFT) { SOFT = document.createElement('canvas'); SOFT.width = W / 4; SOFT.height = H / 4; }
  const o = SOFT.getContext('2d'); o.setTransform(1, 0, 0, 1, 0, 0); o.clearRect(0, 0, SOFT.width, SOFT.height);
  o.setTransform(0.25 * cam.z, 0, 0, 0.25 * cam.z, 0.25 * (AX - cam.x * cam.z), 0.25 * (AY - cam.y * cam.z)); fn(o);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'lighter'; ctx.imageSmoothingQuality = 'low'; ctx.drawImage(SOFT, 0, 0, W, H); ctx.restore(); }
export function init() { initBG(pickCollapses); }
const NSTATE = (t) => ({ who: 'N', expr: step(NX.expr, t, 'angry'), kurama: step(NX.kurama, t), hand: step(NX.hand, t, 'fist') });
const GSTATE = (t) => ({ who: 'G', expr: step(GX.expr, t, 'smirk'), blind: step(GX.blind, t, 'full'), eyeGlow: track(GX.glow, t), hand: step(GX.hand, t, 'fist') });
function fighterAt(K, t, sc = 1) { const S = sampleK(K, t); return { S, J: solve(S, sc) }; }
function vel(K, t) { const a = sampleK(K, t), b = sampleK(K, t - 1 / 60); return [(a.x - b.x) * 60, (a.y - b.y) * 60]; }
function handTrail(K, t, key, n = 6) { const out = []; for (let i = 0; i < n; i++) { const tt = t - i / 120; out.push(solve(sampleK(K, tt))[key]); } return out; }
function jitterJ(J, t, a) { const dx = noise1(t * 70) * a, dy = noise1(t * 73 + 5) * a; const o = {}; for (const key in J) { const v = J[key]; o[key] = Array.isArray(v) && v.length === 2 && typeof v[0] === 'number' && key !== 'up' && key !== 'hup' ? [v[0] + dx, v[1] + dy] : v; } return o; }
export function w2s(cam, p) { return [(p[0] - cam.x) * cam.z + AX, (p[1] - cam.y) * cam.z + AY]; }
// ---- Alan-Becker smear: stretched limb ribbons on the fastest frames ----
const LIMBS = [['Sh', 'eF', 'hF', 0], ['Sh', 'eB', 'hB', 0], ['H', 'kF', 'fF', 1], ['H', 'kB', 'fB', 1]];
function smear(ctx, K, t, who, thr = 1500) {
  const J0 = solve(sampleK(K, t)), J1 = solve(sampleK(K, t - 1 / 60)); const C = PAL[who];
  for (const [r, m, e, isLeg] of LIMBS) {
    const sp = len(sub(J0[e], J1[e])) * 60; if (sp < thr) continue; const k = clamp((sp - thr) / 2500, 0.25, 1);
    const pts = []; for (let i = 0; i <= 6; i++) pts.push(solve(sampleK(K, t - i / 60 * 1.6 / 6))[e]);
    const w = (isLeg ? 22 : 17) * J0.sc; ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    // ink ribbon then colour ribbon (tapering)
    for (let pass = 0; pass < 2; pass++) for (let i = 1; i < pts.length; i++) { const u = i / pts.length; ctx.strokeStyle = pass ? (isLeg ? C.leg : C.arm) : INK; ctx.globalAlpha = (1 - u) * 0.95 * k;
      ctx.lineWidth = w * (1 - u * 0.75) * 2 + (pass ? 0 : 6); ctx.beginPath(); ctx.moveTo(pts[i - 1][0], pts[i - 1][1]); ctx.lineTo(pts[i][0], pts[i][1]); ctx.stroke(); }
    // stretched limb copies (multi-limb smear)
    for (let i = 1; i <= 2; i++) { const Ji = solve(sampleK(K, t - i / 90)); ctx.globalAlpha = 0.45 * k / i; ctx.strokeStyle = isLeg ? C.leg : C.arm; ctx.lineWidth = w * 1.5; ctx.beginPath(); ctx.moveTo(...Ji[r]); ctx.lineTo(...Ji[m]); ctx.lineTo(...Ji[e]); ctx.stroke(); }
    ctx.restore(); }
}
const shadowF = (ctx, x, y) => { const h = clamp(-y / 600, 0, 1); ctx.fillStyle = `rgba(0,0,0,${0.45 * (1 - h)})`; ctx.beginPath(); ctx.ellipse(x, 8, 110 * (1 - h * 0.5), 16, 0, 0, TAU); ctx.fill(); };

// ================= CITY (v3 time) =================
function city(ctx, t, cam, flashes = true) {
  drawCity(ctx, cam, t, cityEnv(t));
  ctx.save(); ctx.translate(AX, AY); ctx.scale(cam.z, cam.z); ctx.translate(-cam.x, -cam.y);
  const g = fighterAt(G, t), n = fighterAt(N, t);
  shadowF(ctx, g.S.x, g.S.y); if (t >= 2.5) shadowF(ctx, n.S.x, n.S.y);
  if (t > 12.7) soft(ctx, cam, (o) => {
    if (t > 19.2) F.aura(o, n.J, t, clamp((t - 19.2) / 0.6, 0, 1), '255,170,40', 1.1);
    if (t > 12.7 && t < 14.0) F.aura(o, g.J, t, 0.35, '110,200,255');
    if (t > 27.6 && t < 29.6) F.aura(o, g.J, t, 0.5, '255,70,60'); });
  CL.forEach((c, i) => { if (t < c.ap || t > c.poof + 0.02) return; const s = fighterAt(c.K, t); shadowF(ctx, s.S.x, s.S.y); smear(ctx, c.K, t, 'N'); drawFighter(ctx, s.J, { ...NSTATE(t), expr: t > c.poof - 0.15 ? 'pain' : (i % 2 ? 'yell' : 'angry'), vel: vel(c.K, t), hand: 'fist' }, t + i); });
  const tw = [[9.8, 10.4, N, 'hF'], [9.95, 10.2, N, 'hB'], [21.7, 22.35, N, 'hF'], [21.9, 22.35, N, 'hB'], [24.25, 24.45, G, 'hF'], [24.25, 24.45, N, 'hF'], [25.3, 25.52, G, 'hF']];
  for (const [a, b, K, key] of tw) if (t >= a && t <= b) F.trail(ctx, handTrail(K, t, key, 7), 26, K === G ? '160,220,255' : '255,200,120');
  for (const [a, b, K, rgb] of [[9.6, 9.9, N, '255,170,60'], [15.45, 15.85, N, '120,190,255'], [21.55, 21.8, N, '255,180,60'], [25.3, 25.5, G, '255,40,40'], [23.24, 23.3, G, '140,210,255']]) if (t >= a && t <= b) for (let i = 1; i <= 4; i++) drawGhost(ctx, solve(sampleK(K, t - i * 0.03)), rgb, 0.09 * (1 - i / 5));
  smear(ctx, G, t, 'G'); if (t >= 2.5) smear(ctx, N, t, 'N');
  const gst = { ...GSTATE(t), vel: vel(G, t) };
  if (!(t > 23.24 && t < 23.27)) drawFighter(ctx, g.J, gst, t);
  if (t >= 2.5) { const nj = t > 12.75 && t < 13.8 ? jitterJ(n.J, t, 3) : (t > 15.85 && t < 16.95 ? jitterJ(n.J, t, 4) : n.J); drawFighter(ctx, nj, { ...NSTATE(t), vel: vel(N, t) }, t); }
  F.dust(ctx, 260, 0, t - 2.9, 1.3, 3); F.dust(ctx, 560, 0, t - 17.95, 1, 5); F.dust(ctx, 600, 0, t - 14.35, 0.7, 6); F.dust(ctx, 210, 0, t - 23.85, 1.4, 7); F.dust(ctx, 760, 0, t - 26.0, 1, 8); F.dust(ctx, -40, 0, t - 23.95, 0.6, 9);
  F.dust(ctx, 140, 0, t - 11.45, 0.5, 10); F.dust(ctx, 260, 0, t - 12.3, 0.6, 11); F.dust(ctx, -70, 0, t - 12.3, 0.5, 12); F.dust(ctx, -80, 0, t - 24.75, 0.6, 13); F.dust(ctx, 410, 0, t - 24.75, 0.6, 14); F.dust(ctx, -560, 0, t - 8.3, 0.4, 15);
  CL.forEach((c, i) => { const s = sampleK(c.K, c.poof); F.smoke(ctx, s.x, s.y - 160, t - c.poof, 1.3, i + 2); F.smoke(ctx, sampleK(c.K, c.ap).x, -200, t - (c.ap - 0.05), 1.4, i + 9); });
  HITS.forEach(([th, x, y, s, rgb], i) => { F.impact(ctx, x, y, t - th, s, rgb || '255,255,255', i + 1); F.sparks(ctx, x, y, t - th, 18, i + 3, rgb || '255,230,200', 900, 600, s); });
  if (t > 12.75 && t < 13.9) F.ripple(ctx, n.J.hF[0] - 22, n.J.hF[1], t - 12.75, 1.2);
  if (t > 14.75 && t < 16.95) { const r = 34 * EASE.o(clamp((t - 14.75) / 0.6, 0, 1)) * (t > 16.7 ? clamp((16.95 - t) / 0.25, 0, 1) : 1); const hp = n.J.hF; F.rasengan(ctx, hp[0] - 34, hp[1] - 4, r, t); if (t > 15.85) { F.ripple(ctx, hp[0] - 70, hp[1], t - 15.85, 1.6); F.sparks(ctx, hp[0] - 60, hp[1], (t - 15.85) % 0.5, 14, Math.floor((t - 15.85) * 2), '170,220,255', 700, 400); } }
  if (t > 16.6 && t < 17.15) { const hp = g.J.hF; F.blueOrb(ctx, hp[0] + 40, hp[1], 26 + 16 * Math.sin((t - 16.6) * 12), t, clamp((17.15 - t) / 0.1, 0, 1)); }
  if (t > 19.55 && t < 21.0) { const u = (t - 19.55) / 1.45; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(255,190,80,${1 - u})`; ctx.lineWidth = 30 * (1 - u); ctx.beginPath(); ctx.ellipse(560, -10, 100 + u * 1300, 30 + u * 260, 0, 0, TAU); ctx.stroke(); ctx.restore(); F.sparks(ctx, 560, -200, t - 19.6, 60, 44, '255,200,90', 1200, 300, 1.3); }
  if (t > 19.6) F.dust(ctx, 560, 0, t - 19.6, 2.0, 21);
  if (t > 25.2 && t < 25.5) { const hp = g.J.hF; for (let i = 0; i < 3; i++) F.bolt(ctx, hp[0], hp[1], hp[0] + (hash(i + Math.floor(t * 30)) - 0.5) * 120, hp[1] + (hash(i * 3 + Math.floor(t * 30)) - 0.5) * 120, i + Math.floor(t * 60), 4, '20,0,0', '255,40,40'); }
  F.blackFlash(ctx, 380, -400, t - 25.5, 1.4);
  if (t > 26.6 && t < 28.82) { const hp = n.J.hF; let x = hp[0], y = hp[1] - 150; const s = 0.95 * EASE.o(clamp((t - 26.6) / 1.0, 0, 1));
    if (t > 28.05) { const u = EASE.ii(clamp((t - 28.05) / 0.75, 0, 1)); x = lerp(760 - 90, 470, u); y = lerp(-500, -400, u); } F.rasenshuriken(ctx, x, y, s, t); }
  if (t > 27.6 && t < 28.82) { const hp = g.J.hF; let x = hp[0] + 40, y = hp[1]; if (t > 28.55) { const u = EASE.i(clamp((t - 28.55) / 0.27, 0, 1)); x = lerp(x, 470, u); y = lerp(y, -400, u); } F.redOrb(ctx, x, y, 22 + 10 * Math.sin(t * 20), t); }
  if (t > 28.8) explosionSmoke(ctx, t);
  ctx.restore();
  for (const [a, b, mode, kk, rgb] of [[9.6, 9.95, 'radial', 0.8, '255,255,255'], [12.75, 13.8, 'radial', 0.5, '160,220,255'], [15.45, 15.85, 'radial', 0.8, '170,220,255'], [19.6, 21.0, 'radial', 0.9, '255,200,100'], [21.55, 22.4, 'radial', 0.7, '255,220,150'], [25.48, 26.0, 'radial', 1, '255,80,80'], [28.8, 29.5, 'radial', 1, '255,255,255']])
    if (t >= a && t <= b) F.speedLines(ctx, t, mode, kk * (1 - (t - a) / (b - a) * 0.5), rgb);
  post(ctx, t, flashes ? FLASH : []);
  if (flashes) textsA(ctx, t);
}
function explosionSmoke(ctx, t) { // world coords; red/rasenshuriken collision, lingers into breakthrough
  const u = clamp((t - 28.8) / 2.2, 0, 1); if (t < 31.2) { glow(ctx, 470, -400, 900 * EASE.o(u) + 100, '255,170,120', (1 - u) * 0.9); ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 4; i++) { ctx.strokeStyle = `rgba(${i % 2 ? '255,120,100' : '160,220,255'},${(1 - u)})`; ctx.lineWidth = 20 * (1 - u); ctx.beginPath(); ctx.arc(470, -400, (200 + i * 160) * EASE.o(u) * 2.2, 0, TAU); ctx.stroke(); } ctx.restore();
    F.sparks(ctx, 470, -400, t - 28.8, 90, 71, '255,220,200', 1600, 500, 1.5); }
  const fade = clamp(1 - (t - 30.2) / 1.6, 0, 1); if (fade <= 0) return;
  for (let i = 0; i < 16; i++) { const a = hash(i) * TAU, d = (200 + hash(i + 1) * 900) * EASE.o(u), r = (110 + hash(i + 2) * 180) * (0.5 + u); const x = 470 + Math.cos(a) * d, y = -400 + Math.sin(a) * d * 0.6;
    ctx.fillStyle = rg(ctx, x, y, 0, r, [[0, `rgba(80,70,90,${0.75 * (1 - u * 0.6) * fade})`], [1, 'rgba(40,30,50,0)']]); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); }
}
function post(ctx, t, flashes = FLASH) {
  const hk = HOLDF >= 0 ? 0.4 : 1;
  for (const [t0, a, d, rgb] of flashes) { if (t < t0 || t > t0 + d) continue; const u = (t - t0) / d; ctx.fillStyle = `rgba(${rgb || '255,255,255'},${a * hk * (1 - u) * (1 - u)})`; ctx.fillRect(0, 0, W, H); }
  if (HOLDF === 0) { ctx.save(); ctx.globalCompositeOperation = 'difference'; ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.fillRect(0, 0, W, H); ctx.restore(); } // anime impact frame
  if (t > 25.5 && t < 25.56) { ctx.save(); ctx.globalCompositeOperation = 'difference'; ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H); ctx.restore(); ctx.fillStyle = 'rgba(255,0,0,.25)'; ctx.fillRect(0, 0, W, H); }
  vignette(ctx);
}
function vignette(ctx, a = 0.6) { ctx.fillStyle = rg(ctx, W / 2, H / 2, H * 0.35, H * 0.72, [[0, 'rgba(0,0,0,0)'], [1, `rgba(0,0,12,${a})`]]); ctx.fillRect(0, 0, W, H); }
function textsA(ctx, t) {
  const Y = 360;
  F.caption(ctx, 'DATTEBAYO!', 1500, t - 3.55, 1.1, '#ffb347');
  F.shout(ctx, '影分身の術', 'SHADOW CLONE JUTSU!', W / 2, Y, t - 5.05, 1.6, '#ffe2b0', 'rgba(255,150,40,1)', 130);
  F.shout(ctx, '無下限', 'INFINITY', W / 2, Y, t - 12.85, 1.0, '#eaf8ff', 'rgba(90,200,255,1)', 140);
  F.shout(ctx, '螺旋丸', 'RASENGAN!', W / 2, Y, t - 15.2, 1.0, '#d8f2ff', 'rgba(80,170,255,1)', 140);
  F.shout(ctx, '術式順転「蒼」', 'BLUE', W / 2, Y, t - 16.55, 0.9, '#cfe6ff', 'rgba(40,110,255,1)', 100);
  F.shout(ctx, '九喇嘛モード', 'KURAMA MODE', W / 2, Y, t - 19.7, 1.6, '#ffe08a', 'rgba(255,150,30,1)', 120);
  F.shout(ctx, '黒閃', 'BLACK FLASH', W / 2, Y, t - 25.5, 1.1, '#ff3030', 'rgba(0,0,0,1)', 170);
  F.shout(ctx, '螺旋手裏剣', 'RASENSHURIKEN!', W / 2, Y, t - 27.0, 1.1, '#d8f2ff', 'rgba(80,170,255,1)', 120);
  F.shout(ctx, '術式反転「赫」', 'REVERSAL: RED', W / 2, Y, t - 28.2, 0.9, '#ffd0c8', 'rgba(255,40,30,1)', 100);
}

// ================= B: NARUTO BREAKTHROUGH (local b 0..3.6) =================
const GB = prep([k(0, 'pockets', 200, null, 1), k(1.05, 'pockets', 198), k(1.14, 'snap', 140, null, 1, 'oo'), k(1.4, 'snap', 70, null, 1, 'o'), k(1.65, 'stance', 60, null, 1, 'io'), k(1.85, 'stance', 60),
  k(2.05, 'wipe', 60, null, 1, 'o'), k(2.35, ['wipe', { hF: [-20, -60] }], 60, null, 1, 'o'), k(2.6, 'pockets', 60, null, 1, 'io'), k(3.6, 'pockets', 60)]);
const NB = prep([k(0, 'crouch', 820, null, -1), k(0.55, 'crouch', 820), k(0.72, 'jump', 720, -520, -1, 'o'), k(0.9, 'airWind', 560, -430, -1, 'io'), k(0.98, 'airWind', 545, -415, -1, 'l'), k(1.05, 'lunge', 450, -262, -1, 'oo'),
  k(1.25, 'land', 520, null, -1, 'i'), k(1.5, 'stance2', 560, null, -1, 'io'), k(2.6, 'stance2', 560), k(3.0, 'point', 560, null, -1, 'o'), k(3.6, 'point', 560)]);
const CB = prep([k(0, 'stance', 900, null, -1), k(0.08, 'dash', 700, null, -1, 'i'), k(0.28, 'punch', 470, null, -1, 'oo'), k(0.75, 'punch', 472)]);
const SHOTS_B = [TWO(0, 1.8, { who: ['GB', 'CB'] }), TWO(0.5, 1.35, { who: ['GB', 'NB'] }), TWO(0.93, 2.2, { who: ['GB', 'NB'], part: 'upper' }), TWO(1.38, 2.5, { who: ['GB'], part: 'upper', z1: 2.8 }), TWO(2.9, 3.0, { who: ['GB'], part: 'upper', z1: 3.5 })];
const SHAKE_B = [[0.28, 6, 0.15], [1.05, 40, 0.6], [1.4, 10, 0.3]];
function breakthrough(ctx, b) {
  let cam = shotCam(SHOTS_B, b); for (const [t0, a, d] of SHAKE_B) if (b >= t0 && b < t0 + d) { const u = (b - t0) / d, am = a * (1 - u) * (1 - u); cam.x += noise1(b * 40 + t0) * am / cam.z; cam.y += noise1(b * 43 + t0 * 3) * am / cam.z; } cam.z *= PUNCH;
  drawCity(ctx, cam, 30 + b, cityEnv(30 + b));
  ctx.save(); ctx.translate(AX, AY); ctx.scale(cam.z, cam.z); ctx.translate(-cam.x, -cam.y);
  explosionSmoke(ctx, 30 + b);
  const g = fighterAt(GB, b), n = fighterAt(NB, b), c = fighterAt(CB, b);
  shadowF(ctx, g.S.x, g.S.y); shadowF(ctx, n.S.x, n.S.y);
  const hit = b >= 1.05;
  soft(ctx, cam, o => { F.aura(o, n.J, b, 1, '255,170,40', 1.1); if (b < 0.75) F.aura(o, c.J, b, 0.5, '255,170,40'); F.aura(o, g.J, b, b < 1.05 ? 0.3 : (b > 2.9 ? 0.9 : 0.15), '120,210,255', b > 2.9 ? 1.2 : 1); });
  if (b < 0.75) { shadowF(ctx, c.S.x, c.S.y); smear(ctx, CB, b, 'N'); drawFighter(ctx, b > 0.28 ? jitterJ(c.J, b, 3) : c.J, { who: 'N', expr: b > 0.6 ? 'shock' : 'yell', kurama: 1, vel: vel(CB, b), hand: 'fist' }, b); if (b > 0.28) F.ripple(ctx, c.J.hF[0] - 22, c.J.hF[1], b - 0.28, 1.2); }
  smear(ctx, GB, b, 'G', 1300);
  const gexpr = b < 1.05 ? 'smirk' : b < 1.9 ? 'shock' : b < 2.4 ? 'serious' : b < 2.95 ? 'grin' : 'serious';
  drawFighter(ctx, g.J, { who: 'G', expr: gexpr, blind: hit ? 'off' : 'full', eyeGlow: b > 2.9 ? 1 + 0.3 * Math.sin(b * 20) : 0.6, hand: 'fist', blood: hit ? clamp((b - 1.15) / 0.4, 0, 1) * (b > 2.3 ? 0.6 : 1) : 0, vel: vel(GB, b) }, b);
  if (b > 0.55) { smear(ctx, NB, b, 'N', 1300); if (b > 0.9 && b < 1.06) for (let i = 1; i <= 4; i++) drawGhost(ctx, solve(sampleK(NB, b - i * 0.025)), '255,170,60', 0.1 * (1 - i / 5));
    drawFighter(ctx, n.J, { who: 'N', expr: b < 1.05 ? 'yell' : b < 2.6 ? 'grin' : 'angry', kurama: 1, vel: vel(NB, b), hand: 'fist' }, b); }
  // charging kurama fist
  if (b > 0.7 && b < 1.25) { const hp = n.J.hF, a = clamp((b - 0.7) / 0.2, 0, 1) * (b > 1.1 ? clamp((1.25 - b) / 0.15, 0, 1) : 1); glow(ctx, hp[0], hp[1], 120 * a, '255,150,30', 0.9 * a); glow(ctx, hp[0], hp[1], 50 * a, '255,240,190', a);
    for (let i = 0; i < 8; i++) { const ph = (b * 4 + hash(i)) % 1; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(255,${150 + hash(i + 2) * 80 | 0},40,${(1 - ph) * a * 0.8})`; ctx.beginPath(); ctx.arc(hp[0] + (hash(i + 1) - 0.5) * 60 + ph * 60, hp[1] - ph * 90, 14 * (1 - ph) + 3, 0, TAU); ctx.fill(); ctx.restore(); } }
  F.smoke(ctx, 472 - 40, -230, b - 0.75, 1.4, 31); F.smoke(ctx, 820, -200, b - 0.6, 1.5, 32); F.smoke(ctx, 900, -200, b - 0.0, 1.2, 33);
  // infinity shatters at contact
  if (b >= 1.05 && b < 1.9) { const a = b - 1.05, cx = 212, cy = -372; F.impact(ctx, cx, cy, a, 1.3, '255,170,60', 61); F.sparks(ctx, cx, cy, a, 50, 62, '255,210,140', 1300, 700, 1.4);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; const R = rng(9); for (let i = 0; i < 14; i++) { let an = R() * TAU, px = cx, py = cy; ctx.strokeStyle = `rgba(190,235,255,${clamp(1 - a * 1.6, 0, 1)})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(px, py); const L = 60 + R() * 160; for (let q = 0; q < 4; q++) { an += (R() - 0.5) * 0.8; px += Math.cos(an) * L / 4; py += Math.sin(an) * L / 4; ctx.lineTo(px, py); } ctx.stroke(); }
    for (let i = 0; i < 26; i++) { const an = hash(i + 70) * TAU, sp = 300 + hash(i + 71) * 900, x = cx + Math.cos(an) * sp * a, y = cy + Math.sin(an) * sp * a + 900 * a * a, s = 10 + hash(i + 72) * 22; ctx.fillStyle = `rgba(170,225,255,${clamp(0.9 - a, 0, 1) * 0.8})`;
      ctx.save(); ctx.translate(x, y); ctx.rotate(a * 8 + i); ctx.beginPath(); ctx.moveTo(-s, -s * 0.3); ctx.lineTo(s * 0.4, -s * 0.6); ctx.lineTo(s, s * 0.4); ctx.lineTo(-s * 0.2, s * 0.5); ctx.closePath(); ctx.fill(); ctx.restore(); } ctx.restore(); }
  // torn blindfold flies away
  if (b >= 1.05 && b < 3.6) { const a = b - 1.05, x = 190 - 380 * a + Math.sin(a * 6) * 20, y = -390 - 600 * a + 520 * a * a; if (y < 40) { ctx.save(); ctx.translate(x, y); ctx.rotate(-0.6 + a * 5);
      ctx.fillStyle = '#14161f'; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-70, -12); for (let q = 0; q <= 10; q++) ctx.lineTo(-70 + q * 14, -12 + Math.sin(q * 0.9 + a * 18) * 8); for (let q = 10; q >= 0; q--) ctx.lineTo(-70 + q * 14, 14 + Math.sin(q * 0.9 + a * 18) * 8); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); } }
  F.dust(ctx, 70, 0, b - 1.2, 0.8, 34); F.dust(ctx, 520, 0, b - 1.25, 0.7, 35);
  ctx.restore();
  if (b > 0.9 && b < 1.4) F.speedLines(ctx, b, 'radial', 1, '255,200,120');
  if (b > 2.9) F.speedLines(ctx, b, 'radial', 0.5, '150,220,255');
  post(ctx, b, [[1.05, 0.35, 0.3, '255,170,60'], [0.28, 0.2, 0.12]]);
  F.shout(ctx, '突破', 'BREAKTHROUGH!', W / 2, 360, b - 1.06, 1.1, '#ffe08a', 'rgba(255,140,30,1)', 150);
  F.caption(ctx, '"Oh? You actually touched me."', 1500, b - 1.95, 1.0, '#bfe8ff');
  F.caption(ctx, '"Fine. Playtime\'s over."', 1500, b - 2.95, 0.65, '#bfe8ff');
}

// ================= D: DOMAIN EXPANSION (v3 time 31.9..38.2) =================
const GLYPHS = '無量空処情報知覚六眼領域無限蒼赫茈0123456789ΣΔΩπ∞01';
function infoStreams(ctx, hx, hy, t, n = 70, R0 = 300, R1 = 1300, sc = 1, a = 1) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (let i = 0; i < n; i++) { const an = hash(i + 3) * TAU, d0 = R0 + hash(i + 8) * (R1 - R0), ph = (t * (0.5 + hash(i) * 0.9) + hash(i + 1)) % 1, d = d0 * (1 - ph), d2 = Math.max(0, d - (80 + hash(i + 2) * 200) * sc);
    const al = Math.sin(ph * Math.PI) * a; ctx.strokeStyle = `rgba(${i % 3 ? '170,230,255' : '255,255,255'},${0.7 * al})`; ctx.lineWidth = (1 + hash(i + 5) * 3) * sc;
    ctx.beginPath(); ctx.moveTo(hx + Math.cos(an) * d, hy + Math.sin(an) * d); ctx.lineTo(hx + Math.cos(an) * d2, hy + Math.sin(an) * d2); ctx.stroke();
    if (i % 2 === 0) { const ch = GLYPHS[(i * 7 + Math.floor(t * 12)) % GLYPHS.length]; ctx.font = `900 ${Math.round((22 + hash(i + 9) * 30) * sc * (0.4 + (1 - ph)))}px JP`; ctx.fillStyle = `rgba(220,245,255,${0.85 * al})`; ctx.fillText(ch, hx + Math.cos(an) * (d + 30 * sc), hy + Math.sin(an) * (d + 30 * sc)); } }
  ctx.restore(); }
function voidBG(ctx, t, cx, cy) { drawVoid(ctx, t, 1, cx, cy);
  // scrolling information rings (text bands) in the void
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.font = '900 34px JP'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (let r = 0; r < 4; r++) { const rad = 380 + r * 190, n = 18 + r * 6; for (let i = 0; i < n; i++) { const an = i / n * TAU + t * (r % 2 ? 0.25 : -0.2); const x = cx + Math.cos(an) * rad, y = cy + Math.sin(an) * rad * 0.42; ctx.fillStyle = `rgba(150,210,255,${0.16 + 0.12 * Math.sin(t * 3 + i)})`; ctx.fillText(GLYPHS[(i + r * 5 + Math.floor(t * 6)) % GLYPHS.length], x, y); } }
  ctx.restore(); }
function crossedFingers(c) { // Taishakuten mudra: index + middle crossed, local units (scale ~6.6)
  const fin = (x0, y0, x1, y1, col) => { c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = 12.5; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); c.strokeStyle = col; c.lineWidth = 9; c.stroke();
    c.strokeStyle = 'rgba(150,150,180,.5)'; c.lineWidth = 1; const mx = lerp(x0, x1, 0.55), my = lerp(y0, y1, 0.55); c.beginPath(); c.moveTo(mx - 3.5, my + 1); c.lineTo(mx + 3.5, my - 1); c.stroke();
    c.fillStyle = '#ffe9e4'; c.beginPath(); c.ellipse(lerp(x0, x1, 0.93), lerp(y0, y1, 0.93), 2.6, 2.1, Math.atan2(y1 - y0, x1 - x0), 0, TAU); c.fill(); };
  // knuckle mass
  c.fillStyle = INK; c.beginPath(); c.ellipse(0, 0, 15, 13, 0, 0, TAU); c.fill(); c.fillStyle = PAL.G.skin; c.beginPath(); c.ellipse(0, 0, 13, 11, 0, 0, TAU); c.fill();
  c.fillStyle = PAL.G.skinS; c.beginPath(); c.ellipse(4, 3, 10, 8, 0, 0, TAU); c.fill();
  fin(-6, -6, 10, -40, PAL.G.skin);      // index (behind) leaning right
  fin(5, -6, -9, -38, '#f2eef4');        // middle crossing over it
  // folded ring/pinky + thumb
  c.strokeStyle = 'rgba(70,40,40,.55)'; c.lineWidth = 1.4; for (const y of [2, 7]) { c.beginPath(); c.arc(2, y, 7, -0.6, 0.9); c.stroke(); }
  c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = 10; c.beginPath(); c.moveTo(-10, 4); c.lineTo(-4, -4); c.stroke(); c.strokeStyle = PAL.G.skin; c.lineWidth = 7; c.stroke();
}
function dHand(ctx, v) { // 31.9..33.0 hand sign close-up
  const u = v - 31.9; ctx.fillStyle = rg(ctx, 540, 900, 0, 1400, [[0, '#123a7a'], [0.5, '#081a40'], [1, '#02040f']]); ctx.fillRect(0, 0, W, H);
  F.speedLines(ctx, v, 'radial', 0.6 + u * 0.4, '150,220,255', 600, 860);
  // gojo head behind, eyes glowing
  const zs = 3.2 + u * 0.35; ctx.save(); ctx.translate(360 + u * 10, 820); ctx.rotate(-0.05); ctx.scale(zs, zs); gojoHead(ctx, { blind: 'off', expr: 'serious', eyeGlow: 1.3, wind: 0.5 + Math.sin(v * 5) * 0.2, blood: 0.6 }, v); ctx.restore();
  // big hand sign in foreground
  const hx = 770 + Math.sin(u * 3) * 4, hy = 1430 - EASE.oo(clamp(u / 0.3, 0, 1)) * 120, s = 8.6;
  ctx.save(); glow(ctx, hx, hy - 260, 460, '120,210,255', 0.45 + 0.2 * Math.sin(v * 8)); ctx.translate(hx, hy); ctx.scale(s, s); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  cel(ctx, [[40, 170], [16, 80], [0, 8]], [16, 13.5, 11], PAL.G.arm, PAL.G.armS, 'rgba(110,200,255,.8)', 1.6, PAL.G.hi);
  ctx.fillStyle = '#0c1020'; ctx.strokeStyle = INK; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.ellipse(4, 26, 16, 7, -0.25, 0, TAU); ctx.fill(); ctx.stroke();
  crossedFingers(ctx); ctx.restore();
  // shockwave of cursed energy from fingers
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 3; i++) { const ph = (u * 1.4 + i / 3) % 1; ctx.strokeStyle = `rgba(170,230,255,${(1 - ph) * 0.7})`; ctx.lineWidth = 6 * (1 - ph) + 1; ctx.beginPath(); ctx.arc(hx, hy - 330, 60 + ph * 700, 0, TAU); ctx.stroke(); } ctx.restore();
  vignette(ctx, 0.7);
  if (u > 0.95) { ctx.fillStyle = `rgba(210,240,255,${(u - 0.95) / 0.05})`; ctx.fillRect(0, 0, W, H); }
  F.shout(ctx, '領域展開', 'DOMAIN EXPANSION', W / 2, 360, v - 31.95, 1.45, '#eaf8ff', 'rgba(90,200,255,1)', 150);
  F.caption(ctx, '"Fine. Playtime\'s over."', 1500, u + 0.65, 1.2, '#bfe8ff');
}
function domainWorld(ctx, t) { // 33.0..35.5 and 37.7..38.2
  const cam = camFrom(SHOTS_D, t); const gs = w2s(cam, [100, -300]);
  const u = clamp((t - 33.0) / 0.55, 0, 1);
  if (u < 1) drawCity(ctx, cam, t, cityEnv(29.9));
  ctx.save(); if (u < 1) { ctx.beginPath(); ctx.arc(gs[0], gs[1], EASE.i(u) * 2400 + 1, 0, TAU); ctx.clip(); } const ns = w2s(cam, solve(sampleK(N, t)).Hd); voidBG(ctx, t, ns[0], ns[1]); ctx.restore();
  if (u < 1) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(200,240,255,.95)'; ctx.lineWidth = 22; ctx.beginPath(); ctx.arc(gs[0], gs[1], EASE.i(u) * 2400, 0, TAU); ctx.stroke(); ctx.restore(); }
  ctx.save(); ctx.translate(AX, AY); ctx.scale(cam.z, cam.z); ctx.translate(-cam.x, -cam.y);
  const g = fighterAt(G, t), n = fighterAt(N, t);
  soft(ctx, cam, o => { F.aura(o, g.J, t, 0.6, '120,210,255', 1.1); F.aura(o, n.J, t, t > 33.6 ? 0.25 : 0.8, '255,170,40', 1.1); });
  if (t > 37.68 && t < 37.8) for (let i = 1; i <= 4; i++) drawGhost(ctx, solve(sampleK(G, t - i * 0.02)), '140,210,255', 0.12);
  drawFighter(ctx, t > 33.6 ? jitterJ(n.J, t, 2) : n.J, { ...NSTATE(t), sweat: true, vel: [0, 0] }, t);
  drawFighter(ctx, g.J, { ...GSTATE(t), blood: 0.6, vel: vel(G, t) }, t);
  if (t > 33.6) { const h = n.J.Hd; infoStreams(ctx, h[0], h[1], t, 80, 250, 1100, 1, clamp((t - 33.6) / 0.4, 0, 1)); glow(ctx, h[0], h[1], 170, '170,230,255', 0.45); }
  ctx.restore();
  if (t < 33.9) F.speedLines(ctx, t, 'radial', 0.9, '170,230,255');
  post(ctx, t, [[33.0, 0.3, 0.3, '180,230,255']]);
  F.shout(ctx, '無量空処', 'UNLIMITED VOID', W / 2, 360, t - 34.0, 1.9, '#ffffff', 'rgba(140,220,255,1)', 150);
}
function dNarutoFace(ctx, t) { // 35.5..36.7 extreme close-up, eyes flooded with information
  const u = t - 35.5; voidBG(ctx, t, 540, 1000);
  const s = 4.6 + u * 0.5, jx = noise1(t * 60) * 6, jy = noise1(t * 63 + 4) * 6, cx = 560 + jx, cy = 1010 + jy;
  infoStreams(ctx, cx, cy - 20, t, 90, 500, 1500, 1.6, 0.8);
  ctx.save(); ctx.translate(cx, cy); ctx.scale(-s, s); narutoHead(ctx, { expr: 'shock', kurama: u < 0.5 ? 1 : 0, wind: 0.8 + Math.sin(t * 9) * 0.3 }, t); ctx.restore();
  // eyes flooding with light + glyphs pouring in
  const fl = EASE.io(clamp(u / 0.8, 0, 1));
  for (const ex of [22, -52]) { const x = cx + ex * s, y = cy + 2 * s; ctx.save(); ctx.globalCompositeOperation = 'lighter';
    glow(ctx, x, y, 60 * s * (0.4 + fl), '140,210,255', 0.9 * fl); ctx.fillStyle = rg(ctx, x, y, 0, 19 * s, [[0, `rgba(255,255,255,${fl})`], [0.6, `rgba(190,235,255,${fl})`], [1, `rgba(80,170,255,${fl})`]]); ctx.beginPath(); ctx.ellipse(x, y, 17 * s, 19 * s, 0, 0, TAU); ctx.fill();
    for (let i = 0; i < 9; i++) { const an = i / 9 * TAU + t * 0.8, L = (90 + 50 * Math.sin(t * 7 + i)) * s * fl; ctx.strokeStyle = `rgba(210,245,255,${0.5 * fl})`; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x + Math.cos(an) * 20 * s, y + Math.sin(an) * 20 * s); ctx.lineTo(x + Math.cos(an) * (20 * s + L), y + Math.sin(an) * (20 * s + L)); ctx.stroke(); }
    ctx.font = '900 40px JP'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; for (let i = 0; i < 10; i++) { const an = hash(i * 3 + ex) * TAU, ph = (t * 1.3 + hash(i + ex)) % 1, d = (1 - ph) * 420 + 20 * s; ctx.fillStyle = `rgba(230,250,255,${ph * fl})`; ctx.fillText(GLYPHS[(i * 5 + ex + 60) % GLYPHS.length], x + Math.cos(an) * d, y + Math.sin(an) * d); }
    for (let i = 0; i < 14; i++) { const an = hash(i + ex) * TAU, ph = (t * 1.8 + hash(i + 2)) % 1, d = (1 - ph) * 260 * s / 4.6; ctx.strokeStyle = `rgba(200,240,255,${ph * 0.9 * fl})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x + Math.cos(an) * d, y + Math.sin(an) * d); ctx.lineTo(x + Math.cos(an) * (d + 60), y + Math.sin(an) * (d + 60)); ctx.stroke(); }
    ctx.restore(); }
  // sweat drops
  ctx.fillStyle = 'rgba(200,235,255,.9)'; ctx.strokeStyle = INK; ctx.lineWidth = 4; for (const [dx, dy, ph] of [[-260, -200, 0], [250, -120, 0.4], [-200, 120, 0.7]]) { const yy = cy + dy + ((u + ph) % 1) * 120; ctx.beginPath(); ctx.moveTo(cx + dx, yy - 40); ctx.quadraticCurveTo(cx + dx + 22, yy, cx + dx, yy + 14); ctx.quadraticCurveTo(cx + dx - 22, yy, cx + dx, yy - 40); ctx.fill(); ctx.stroke(); }
  vignette(ctx, 0.75);
  F.shout(ctx, '無量空処', 'UNLIMITED VOID', W / 2, 360, t - 34.0, 1.9, '#ffffff', 'rgba(140,220,255,1)', 150);
  F.caption(ctx, 'Infinite information. Zero movement.', 1500, u - 0.55, 0.65, '#d9f3ff');
}
function dGojoFace(ctx, t) { // 36.7..37.7
  const u = t - 36.7; voidBG(ctx, t, 300, 700);
  const s = 4.1 + u * 0.4; ctx.save(); ctx.translate(470, 1000); ctx.rotate(-0.04); ctx.scale(s, s); gojoHead(ctx, { blind: 'off', expr: 'grin', eyeGlow: 1.4, wind: 0.6 + Math.sin(t * 4) * 0.2, blood: 0.6 }, t); ctx.restore();
  vignette(ctx, 0.7);
  F.caption(ctx, '"Nah, I\'d win."', 1500, u - 0.08, 0.95, '#bfe8ff');
}
function domain(ctx, v) {
  if (v < 33.0) return dHand(ctx, v);
  if (v >= 35.5 && v < 36.7) return dNarutoFace(ctx, v);
  if (v >= 36.7 && v < 37.7) return dGojoFace(ctx, v);
  return domainWorld(ctx, v);
}

// ================= L: LAUNCH TO ORBIT (local l 0..2.2) =================
const GL = prep([k(0, 'windup', -120, null, 1), k(0.12, 'upperG', -40, null, 1, 'oo'), k(0.5, 'upperG', -40), k(0.95, 'flyUp', -70, -260, 1, 'i'), k(1.5, 'flyUp', -40, -1800, 1, 'l'), k(1.52, 'float', 40, -3420, 1, 's'), k(2.2, 'float', 40, -3440)]);
const NL = prep([k(0, 'frozen', 120, null, -1), k(0.12, 'frozen', 120, null, -1), k(0.22, 'hurtAir', 110, -520, -1, 'oo'), k(0.6, 'tumble', 90, -1300, -1, 'o'), k(1.5, ['tumble', { lean: -110 }], 80, -2450, -1, 'l'), k(2.2, ['hurtAir', { lean: -20 }], 70, -2560, -1, 'o')]);
const SHOTS_L = [TWO(0, 1.8, { who: ['GL', 'NL'] }), TWO(0.32, 1.45, { who: ['NL'], z1: 1.6 }), TWO(0.95, 1.5, { who: ['GL'], z1: 1.7 }), TWO(1.52, 2.0, { who: ['GL'], part: 'upper', z1: 2.2 })];
function skyAt(ctx, alt, l) {
  const c1 = [[5, 8, 24], [20, 26, 68], [58, 37, 80]], c2 = [[20, 60, 140], [70, 130, 200], [150, 190, 230]], c3 = [[1, 2, 10], [3, 6, 24], [10, 30, 80]];
  const m = (A, B, u) => A.map((v, i) => v.map((x, j) => lerp(x, B[i][j], u))); const pal = alt < 0.45 ? m(c1, c2, sstep(0.1, 0.45, alt)) : m(c2, c3, sstep(0.45, 0.85, alt));
  ctx.fillStyle = lg(ctx, 0, 0, 0, H, pal.map((c, i) => [i / 2, `rgb(${c.map(Math.round).join(',')})`])); ctx.fillRect(0, 0, W, H);
  if (alt > 0.55) { ctx.globalAlpha = sstep(0.55, 0.9, alt); drawSpace(ctx, l, { x: 0, y: -alt * 400 }); ctx.globalAlpha = 1; // earth curvature rising from below
    const er = 2600, ey = H + er - (alt - 0.55) * 900; ctx.save(); ctx.globalAlpha = sstep(0.55, 0.8, alt); glow(ctx, 540, ey - er, 700, '90,170,255', 0.6);
    ctx.fillStyle = rg(ctx, 540, ey - er * 0.2, er * 0.5, er, [[0, '#0b2a55'], [0.8, '#1d5fa8'], [0.97, '#5ab0ff'], [1, '#bfe6ff']]); ctx.beginPath(); ctx.arc(540, ey, er, 0, TAU); ctx.fill();
    ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(140,210,255,.8)'; ctx.lineWidth = 14; ctx.beginPath(); ctx.arc(540, ey, er + 6, 0, TAU); ctx.stroke(); ctx.restore(); }
  // clouds rushing down past the camera
  const cl = Math.sin(clamp((alt - 0.15) / 0.5, 0, 1) * Math.PI);
  if (cl > 0) for (let i = 0; i < 16; i++) { const ph = (l * (1.4 + hash(i) * 0.8) + hash(i + 2)) % 1, x = hash(i + 5) * W, y = -400 + ph * (H + 800), r = 220 + hash(i + 3) * 380;
    ctx.fillStyle = rg(ctx, x, y, 0, r, [[0, `rgba(235,240,255,${0.75 * cl})`], [0.6, `rgba(200,210,235,${0.35 * cl})`], [1, 'rgba(180,190,220,0)']]); ctx.save(); ctx.translate(x, y); ctx.scale(1.8, 0.7); ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.restore(); ctx.fill(); }
  // vertical speed lines
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 50; i++) { const x = hash(i * 3) * W, L = 200 + hash(i) * 600, y = ((hash(i * 7) * H * 2 + l * 5000) % (H * 1.6)) - H * 0.3;
    ctx.strokeStyle = `rgba(255,255,255,${(0.1 + hash(i + 1) * 0.3) * (alt < 0.95 ? 1 : 0.3)})`; ctx.lineWidth = 1 + hash(i + 2) * 3; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - L); ctx.stroke(); } ctx.restore();
}
function launch(ctx, l) {
  const cam = shotCam(SHOTS_L, l); if (l > 0.12 && l < 0.6) { const u = (l - 0.12) / 0.48, am = 40 * (1 - u) * (1 - u); cam.x += noise1(l * 40) * am / cam.z; cam.y += noise1(l * 43 + 3) * am / cam.z; } cam.z *= PUNCH;
  const alt = EASE.io(clamp((l - 0.3) / 1.9, 0, 1));
  skyAt(ctx, alt, l);
  if (l < 0.5) { // domain shatters
    const u = clamp((l - 0.12) / 0.38, 0, 1); ctx.save(); ctx.globalAlpha = 1 - EASE.i(u); const ns = w2s(cam, solve(sampleK(NL, l)).Hd); voidBG(ctx, 38.2 + l, ns[0], ns[1]); ctx.restore();
    if (l > 0.12) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const R = rng(21); for (let i = 0; i < 22; i++) { let an = R() * TAU, px = 540, py = 900; ctx.strokeStyle = `rgba(220,245,255,${1 - u})`; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(px, py); for (let q = 0; q < 6; q++) { an += (R() - 0.5) * 0.7; px += Math.cos(an) * 160 * (0.3 + u); py += Math.sin(an) * 160 * (0.3 + u); ctx.lineTo(px, py); } ctx.stroke(); } ctx.restore(); } }
  ctx.save(); ctx.translate(AX, AY); ctx.scale(cam.z, cam.z); ctx.translate(-cam.x, -cam.y);
  const g = fighterAt(GL, l), n = fighterAt(NL, l);
  soft(ctx, cam, o => { F.aura(o, g.J, l, 0.7, '120,210,255', 1.1); F.aura(o, n.J, l, 0.3, '255,170,40'); });
  if (l > 0.12 && l < 1.5) for (let i = 1; i <= 4; i++) drawGhost(ctx, solve(sampleK(NL, l - i * 0.03)), '255,170,60', 0.08);
  if (l > 1.4 && l < 1.52) for (let i = 1; i <= 4; i++) drawGhost(ctx, solve(sampleK(GL, l - i * 0.03)), '140,210,255', 0.12);
  smear(ctx, GL, l, 'G'); drawFighter(ctx, l < 0.12 ? jitterJ(n.J, l, 2) : n.J, { who: 'N', expr: l < 0.12 ? 'shock' : 'pain', kurama: 1, vel: vel(NL, l) }, l);
  drawFighter(ctx, g.J, { who: 'G', expr: l < 0.5 ? 'shout' : 'smirk', blind: 'off', eyeGlow: 1, hand: 'fist', blood: 0.6, vel: vel(GL, l) }, l);
  if (l >= 0.12) { const hp = g.J.hF; F.impact(ctx, hp[0] + 10, hp[1] - 20, l - 0.12, 1.8, '170,230,255', 81); F.sparks(ctx, hp[0], hp[1] - 20, l - 0.12, 40, 82, '200,240,255', 1200, 300, 1.3); }
  // teleport flash
  for (const [x, y] of [[-40, -1900], [40, -3500]]) { const a = l - 1.51; if (a > 0 && a < 0.35) { glow(ctx, x, y, 260 * (1 - a / 0.35) + 60, '140,210,255', 1 - a / 0.35); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(200,240,255,${1 - a / 0.35})`; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(x, y, 40 + a * 900, 0, TAU); ctx.stroke(); ctx.restore(); } }
  ctx.restore();
  post(ctx, l, [[0.12, 0.6, 0.3, '200,235,255']]);
}

// ================= SPACE (v3 time 38.2..47.2) =================
function space(ctx, t) {
  const cam = camFrom(SHOTS_SP, t);
  drawSpace(ctx, t, cam);
  const toS = p => w2s(cam, p);
  { const ec = toS([0, 2200]), er = 1250 * cam.z; const crack = clamp((t - 44.3) / 1.6, 0, 1), exp = t >= 46 ? (t - 46) : 0; drawEarth(ctx, ec[0], ec[1], er, t > 44.3 ? crack : 0, exp, t); }
  ctx.save(); ctx.translate(AX, AY); ctx.scale(cam.z, cam.z); ctx.translate(-cam.x, -cam.y);
  const gS = sampleK(SPACE_G, t); gS.y += Math.sin(t * 1.6) * 8; const gJ = solve(gS);
  if (t < 44.9) { const nS = sampleK(SPACE_N, t); nS.y += Math.sin(t * 1.3 + 1) * 6; const nJ = jitterJ(solve(nS), t, 2); const al = t > 43.9 ? clamp(1 - (t - 43.9) / 0.9, 0, 1) : 1;
    soft(ctx, cam, o => F.aura(o, nJ, t, 0.35 * al, '255,170,40')); drawFighter(ctx, nJ, { who: 'N', expr: 'shock', kurama: 1, alpha: al, vel: [0, 0] }, t); if (t > 43.9) F.disintegrate(ctx, nJ, (t - 43.9) / 0.9, t); }
  soft(ctx, cam, o => F.aura(o, gJ, t, 0.5, t > 41.8 && t < 45 ? '190,110,255' : '120,210,255'));
  drawFighter(ctx, gJ, { who: 'G', expr: step(GX.expr, t, 'smirk'), blind: 'off', eyeGlow: 1, hand: step(GX.hand, t, 'fist'), vel: [0, 0], blood: 0.6, rim: t > 41.8 && t < 45 ? '200,140,255' : null }, t);
  if (t > 39.2 && t < 42.4) { const u = clamp((t - 39.2) / 0.6, 0, 1), m = EASE.io(clamp((t - 41.0) / 1.2, 0, 1)); const c = mix(gJ.hF, gJ.hB, 0.5);
    const b = mix(add(gJ.hB, [60, 0]), add(c, [70, 0]), m), r = mix(add(gJ.hF, [60, 0]), add(c, [70, 0]), m);
    F.blueOrb(ctx, b[0], b[1], 34 * u, t, 1 - sstep(0.85, 1, m)); F.redOrb(ctx, r[0], r[1], 30 * u, t, 1 - sstep(0.85, 1, m));
    if (m > 0.6) F.purple(ctx, c[0] + 70, c[1], 60 * (m - 0.6) / 0.4, t); }
  if (t >= 42.4) { let p = add(gJ.hF, [90, 0]), r = lerp(60, 230, EASE.o(clamp((t - 42.4) / 1.0, 0, 1)));
    if (t > 43.6) { const u = EASE.i(clamp((t - 43.6) / 0.75, 0, 1)); p = [lerp(p[0], 0, u), lerp(p[1], 950, u)]; r = lerp(r, 420, u); }
    if (t < 44.35) { if (t > 43.6) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(150,70,255,.18)'; ctx.lineWidth = r * 1.2; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(gJ.hF[0] + 60, gJ.hF[1]); ctx.lineTo(p[0], p[1]); ctx.stroke(); ctx.restore(); }
      F.purple(ctx, p[0], p[1], r, t); } }
  ctx.restore();
  if (t > 44.3 && t < 46.2) { const ec = toS([0, 2200 - 1250]); glow(ctx, ec[0], ec[1], 500 * cam.z / 0.4, '200,120,255', 0.8 * (1 - (t - 44.3) / 1.9)); }
  if (t > 43.55 && t < 44.3) F.speedLines(ctx, t, 'radial', 0.8, '210,160,255');
  post(ctx, t);
  F.shout(ctx, '虚式「茈」', 'HOLLOW PURPLE', W / 2, 360, t - 42.3, 1.9, '#f0d8ff', 'rgba(170,60,255,1)', 140);
  F.caption(ctx, '術式順転「蒼」  ·  術式反転「赫」', 1500, t - 39.4, 2.0, '#d9ecff');
}

// ================= W: WINNER (local w 0..3.7) =================
let OFF1 = null, OFF2 = null, LOOPC = null;
function silhouette(ctx, drawFn, rim = '255,140,50') {
  if (!OFF1) { OFF1 = document.createElement('canvas'); OFF1.width = W; OFF1.height = H; OFF2 = document.createElement('canvas'); OFF2.width = W; OFF2.height = H; }
  const a = OFF1.getContext('2d'), b = OFF2.getContext('2d'); a.setTransform(1, 0, 0, 1, 0, 0); a.globalCompositeOperation = 'source-over'; a.clearRect(0, 0, W, H); drawFn(a);
  b.setTransform(1, 0, 0, 1, 0, 0); b.globalCompositeOperation = 'source-over'; b.clearRect(0, 0, W, H); b.drawImage(OFF1, 0, 0); b.globalCompositeOperation = 'source-atop'; b.fillStyle = `rgb(${rim})`; b.fillRect(0, 0, W, H);
  for (const [dx, dy] of [[7, -7], [-4, -8], [8, 2]]) ctx.drawImage(OFF2, dx, dy);
  a.globalCompositeOperation = 'source-atop'; a.fillStyle = '#04050b'; a.fillRect(0, 0, W, H); ctx.drawImage(OFF1, 0, 0);
}
function winnerSil(ctx, w, zoom = 1) {
  drawSpace(ctx, w, { x: 0, y: 0 });
  const ex = 680, ey = 760; drawEarth(ctx, ex, ey, 300 * zoom, 0, 1.25 + w * 0.5, w + 50);
  // debris drifting toward camera
  for (let i = 0; i < 30; i++) { const ph = (w * 0.15 + hash(i)) % 1, an = hash(i + 4) * TAU, d = 150 + ph * 900, x = ex + Math.cos(an) * d, y = ey + Math.sin(an) * d * 0.8, s = (4 + hash(i + 2) * 16) * (0.5 + ph);
    ctx.save(); ctx.translate(x, y); ctx.rotate(w * (hash(i + 5) - 0.5) * 3); ctx.fillStyle = '#2a1a14'; ctx.strokeStyle = 'rgba(255,140,60,.9)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-s, -s * 0.4); ctx.lineTo(s * 0.2, -s * 0.8); ctx.lineTo(s, 0); ctx.lineTo(-s * 0.6, s * 0.6); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
  const S0 = sampleK(SPACE_G, 47); S0.y += Math.sin(w * 1.6) * 6; const J = solve(S0); const z = 2.7 * zoom, hx = 330, hy = 1780;
  const xf = c => { c.translate(hx - J.H[0] * z, hy - J.H[1] * z); c.scale(z, z); };
  silhouette(ctx, c => { c.save(); xf(c); drawFighter(c, J, { who: 'G', expr: 'smirk', blind: 'off', eyeGlow: 1, hand: 'fist', vel: [0, 0] }, w); c.restore(); });
  // glowing eyes through the silhouette
  ctx.save(); xf(ctx); const hs = SK.HR / 118; for (const [lx, ly] of [[64, -6], [-18, -8]]) { const p = add(J.Hd, rot([lx * hs, ly * hs], J.ha)); glow(ctx, p[0], p[1], 14, '120,230,255', 1); glow(ctx, p[0], p[1], 5, '235,255,255', 1); } ctx.restore();
}
function winner(ctx, w) {
  if (w < 2.3) { winnerSil(ctx, w); vignette(ctx, 0.55);
    F.shout(ctx, '天上天下唯我独尊', null, W / 2, 360, w - 0.15, 2.15, '#ffffff', 'rgba(140,220,255,1)', 96);
    F.caption(ctx, 'Throughout Heaven and Earth,', 1440, w - 0.25, 2.05, '#e6f4ff'); F.caption(ctx, 'I alone am the honored one.', 1520, w - 0.25, 2.05, '#e6f4ff'); return; }
  const u = w - 2.3; winnerSil(ctx, w, 1); ctx.fillStyle = 'rgba(2,3,10,.55)'; ctx.fillRect(0, 0, W, H);
  const s = 4.0 + u * 0.3; ctx.save(); ctx.translate(500, 1000); ctx.scale(s, s); gojoHead(ctx, { blind: 'off', expr: 'smirk', eyeGlow: 1.2, wind: 0.4 + Math.sin(w * 3) * 0.2, blood: 0.6, rimC: 'rgba(255,150,60,.9)' }, w); ctx.restore();
  vignette(ctx, 0.6);
  F.caption(ctx, '"Yowai mo."  (You\'re weak.)', 1500, u - 0.1, 1.3, '#bfe8ff');
}
// ================= TWIST: Kurama eye opens =================
function twist(ctx, x) {
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 26; i++) { const ph = (x * 0.2 + hash(i)) % 1; ctx.fillStyle = `rgba(255,${100 + hash(i + 1) * 80 | 0},40,${0.25 * Math.sin(ph * Math.PI)})`; ctx.fillRect(hash(i + 3) * W, H - ph * H, 3, 3); }
  const o = EASE.oo(clamp((x - 0.45) / 0.25, 0, 1)), cx = 540, cy = 930, s = 1 + (x - 0.45) * 0.06;
  if (o <= 0) return; const ew = 330 * s, eh = 150 * s * o;
  ctx.save(); glow(ctx, cx, cy, 520 * s, '255,90,20', 0.35 * o);
  ctx.beginPath(); ctx.moveTo(cx - ew, cy + 10); ctx.quadraticCurveTo(cx - ew * 0.2, cy - eh * 1.35, cx + ew, cy - 30 * s); ctx.quadraticCurveTo(cx + ew * 0.1, cy + eh * 1.2, cx - ew, cy + 10); ctx.closePath(); ctx.save(); ctx.clip();
  ctx.fillStyle = rg(ctx, cx, cy, 0, ew, [[0, '#ffe7a0'], [0.25, '#ffb020'], [0.6, '#e2400a'], [1, '#5a0c00']]); ctx.fillRect(cx - ew, cy - ew, ew * 2, ew * 2);
  ctx.strokeStyle = 'rgba(120,20,0,.6)'; ctx.lineWidth = 3; for (let i = 0; i < 36; i++) { const an = i / 36 * TAU; ctx.beginPath(); ctx.moveTo(cx + Math.cos(an) * 60 * s, cy + Math.sin(an) * 60 * s); ctx.lineTo(cx + Math.cos(an) * 170 * s, cy + Math.sin(an) * 170 * s); ctx.stroke(); }
  const pw = (14 + 10 * Math.sin(clamp((x - 0.9) / 0.4, 0, 1) * Math.PI)) * s; ctx.fillStyle = '#120200'; ctx.beginPath(); ctx.ellipse(cx, cy, pw, 140 * s, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.beginPath(); ctx.ellipse(cx - 70 * s, cy - 50 * s, 22 * s, 14 * s, -0.4, 0, TAU); ctx.fill(); ctx.restore();
  ctx.strokeStyle = INK; ctx.lineWidth = 16 * s; ctx.beginPath(); ctx.moveTo(cx - ew, cy + 10); ctx.quadraticCurveTo(cx - ew * 0.2, cy - eh * 1.35, cx + ew, cy - 30 * s); ctx.stroke();
  ctx.lineWidth = 9 * s; ctx.beginPath(); ctx.moveTo(cx - ew, cy + 10); ctx.quadraticCurveTo(cx + ew * 0.1, cy + eh * 1.2, cx + ew, cy - 30 * s); ctx.stroke();
  // whisker marks under the eye
  ctx.lineCap = 'round'; for (let i = 0; i < 3; i++) { ctx.lineWidth = 14 * s; ctx.beginPath(); ctx.moveTo(cx - 280 * s, cy + (190 + i * 60) * s); ctx.quadraticCurveTo(cx, cy + (210 + i * 55) * s, cx + 300 * s, cy + (185 + i * 50) * s - i * 10); ctx.globalAlpha = o; ctx.stroke(); } ctx.globalAlpha = 1;
  ctx.restore();
  if (x > 0.45 && x < 0.6) { ctx.fillStyle = `rgba(255,120,30,${0.35 * (1 - (x - 0.45) / 0.15)})`; ctx.fillRect(0, 0, W, H); }
}
// ================= END CARD (loops into hook) =================
function endCard(ctx, e, eDur) {
  ctx.fillStyle = lg(ctx, 0, 0, W, H, [[0, '#04122e'], [0.5, '#05050d'], [1, '#2e0f02']]); ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(ctx, 160, 520, 700, '60,150,255', 0.35); glow(ctx, 930, 1450, 700, '255,110,20', 0.35); ctx.restore();
  F.speedLines(ctx, e, 'radial', 0.35, '200,220,255', 540, 860);
  const u = EASE.oo(clamp(e / 0.35, 0, 1)); ctx.save(); ctx.translate(W / 2, 760); ctx.scale(lerp(2.2, 1, u), lerp(2.2, 1, u)); ctx.globalAlpha = u; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '170px MB';
  ctx.lineJoin = 'round'; ctx.lineWidth = 22; ctx.strokeStyle = '#000'; ctx.strokeText('GOJO', 0, -110); ctx.fillStyle = lg(ctx, 0, -200, 0, -20, [[0, '#ffffff'], [1, '#8fd8ff']]); ctx.fillText('GOJO', 0, -110);
  ctx.strokeText('WINS', -50, 70); ctx.fillText('WINS', -50, 70);
  const q = 1 + 0.12 * Math.sin(e * 14); ctx.save(); ctx.translate(250, 70); ctx.scale(q, q); ctx.rotate(0.12); ctx.shadowColor = 'rgba(255,120,20,1)'; ctx.shadowBlur = 40; ctx.strokeText('?', 0, 0); ctx.fillStyle = '#ff8a1c'; ctx.fillText('?', 0, 0); ctx.restore(); ctx.restore();
  F.shout(ctx, null, 'Who should Gojo fight next?', W / 2, 1180, e - 0.45, 9, '#fff', 'rgba(255,255,255,1)', 140);
  F.shout(ctx, null, 'COMMENT BELOW', W / 2, 1330, e - 0.8, 9, '#ffb347', 'rgba(255,150,40,1)', 92);
  // loop: crossfade into the opening frame
  const lo = clamp((e - (eDur - 0.3)) / 0.3, 0, 1); if (lo > 0) { if (!LOOPC) { LOOPC = document.createElement('canvas'); LOOPC.width = W; LOOPC.height = H; } const c = LOOPC.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    winnerSil(c, 0, 1); vignette(c, 0.5); ctx.save(); ctx.globalAlpha = lo; ctx.drawImage(LOOPC, 0, 0); ctx.restore(); }
}
// ================= HOOK =================
function hook(ctx, h) {
  if (h < 0.5) { winnerSil(ctx, h * 0.6, 1 + h * 0.25); vignette(ctx, 0.5);
    if (h > 0.44) { ctx.fillStyle = `rgba(255,255,255,${0.85 * (h - 0.44) / 0.06})`; ctx.fillRect(0, 0, W, H); } return; }
  if (h < 0.9) { const v = 24.6 + (h - 0.5) * 0.06; const cam = { x: 200, y: -400 + 200 / 1.9, z: 1.9 + (h - 0.5) * 0.4 }; city(ctx, v, cam, false); F.speedLines(ctx, h, 'radial', 1, '255,230,180');
    if (h < 0.56) { ctx.fillStyle = `rgba(255,255,255,${0.85 * (1 - (h - 0.5) / 0.06)})`; ctx.fillRect(0, 0, W, H); } if (h > 0.84) { ctx.fillStyle = `rgba(255,255,255,${(h - 0.84) / 0.06})`; ctx.fillRect(0, 0, W, H); } return; }
  vsFaces(ctx, (h - 0.9) * (2.4 / 1.7));
}
function vsFaces(ctx, t) {
  const u = EASE.oo(clamp(t / 0.35, 0, 1));
  ctx.save(); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(W, 0); ctx.lineTo(W, 860); ctx.lineTo(0, 1060); ctx.closePath(); ctx.clip(); drawVoid(ctx, t + 3, 1, 540, 480); ctx.restore();
  ctx.save(); ctx.beginPath(); ctx.moveTo(0, 1060); ctx.lineTo(W, 860); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.clip();
  ctx.fillStyle = lg(ctx, 0, 900, 0, H, [[0, '#3a0a02'], [0.5, '#a23a05'], [1, '#ffb020']]); ctx.fillRect(0, 0, W, H);
  ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 60; i++) { const x = hash(i) * W, ph = (t * (0.8 + hash(i + 1)) + hash(i + 2)) % 1, y = H - ph * 1100, r = 40 + hash(i + 3) * 120; ctx.fillStyle = rg(ctx, x, y, 0, r, [[0, `rgba(255,${150 + hash(i) * 80 | 0},40,${0.5 * (1 - ph)})`], [1, 'rgba(255,60,0,0)']]); ctx.fillRect(x - r, y - r, 2 * r, 2 * r); } ctx.restore();
  const gx = lerp(-400, 600, u), nx = lerp(1500, 470, u);
  ctx.save(); ctx.translate(gx, 520); ctx.rotate(-0.08); ctx.scale(2.2, 2.2); gojoHead(ctx, { blind: 'full', expr: 'smirk', eyeGlow: 1, wind: 0.4 + Math.sin(t * 4) * 0.2 }, t); ctx.restore();
  ctx.save(); ctx.translate(nx, 1420); ctx.rotate(0.06); ctx.scale(-2.0, 2.0); narutoHead(ctx, { expr: 'angry', kurama: 1, wind: 0.5 }, t); ctx.restore();
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; F.bolt(ctx, -20, 1064, W + 20, 856, Math.floor(t * 20), 8, '200,220,255', '255,255,255', 0.06); ctx.restore();
  F.shout(ctx, null, 'GOJO SATORU', 290, 800, t - 0.2, 2.3, '#fff', 'rgba(90,200,255,1)', 120);
  F.shout(ctx, null, 'NARUTO UZUMAKI', 760, 1130, t - 0.35, 2.15, '#fff', 'rgba(255,150,40,1)', 120);
  const vu = clamp((t - 0.6) / 0.2, 0, 1); if (vu > 0) { ctx.save(); ctx.translate(W / 2, 962); const s = lerp(3, 1, EASE.oo(vu)); ctx.scale(s, s); ctx.rotate(-0.18); ctx.font = '220px MB'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(255,40,40,1)'; ctx.shadowBlur = 50; ctx.lineWidth = 22; ctx.strokeStyle = '#000'; ctx.strokeText('VS', 0, 0); ctx.fillStyle = lg(ctx, 0, -100, 0, 100, [[0, '#fff'], [0.5, '#ffd34a'], [1, '#ff3a1a']]); ctx.fillText('VS', 0, 0); ctx.restore(); }
  F.shout(ctx, null, 'WHO WINS?', W / 2, 1640, t - 1.1, 1.3, '#fff', 'rgba(255,255,255,1)', 140);
  if (t < 0.1) { ctx.fillStyle = `rgba(255,255,255,${1 - t / 0.1})`; ctx.fillRect(0, 0, W, H); }
  if (t > 2.25) { ctx.fillStyle = `rgba(255,255,255,${(t - 2.25) / 0.15})`; ctx.fillRect(0, 0, W, H); }
}
// ================= RENDER =================
export function render(ctx, t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  const so = sOf(t), s = so.s; const lh = lastHold(t); PUNCH = 1; HOLDF = so.hold >= 0 ? Math.floor(so.hAge * 60 + 1e-6) : -1;
  if (lh) { const hd = lh.n / 60; if (lh.age < hd) PUNCH = 1 + 0.08 * EASE.o(lh.age / hd); else if (lh.age < hd + 0.4) PUNCH = 1 + 0.08 * Math.exp(-(lh.age - hd) * 12); }
  const g = segAt(s);
  switch (g.id) {
    case 'hook': return hook(ctx, s);
    case 'A': { const v = s - g.off; return city(ctx, v, camFrom(SHOTS_A, v)); }
    case 'B': return breakthrough(ctx, s - g.s0);
    case 'D': return domain(ctx, s - g.off);
    case 'L': return launch(ctx, s - g.s0);
    case 'SP': return space(ctx, s - g.off);
    case 'W': return winner(ctx, s - g.s0);
    case 'TW': return twist(ctx, s - g.s0);
    default: { const end = sOf(60).s; return endCard(ctx, s - g.s0, end - g.s0); }
  }
}
