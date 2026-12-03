// ===== Saitama vs Gojo — v5 story =====
import { TAU, clamp, lerp, sstep, rng, rg, lg, glow, add, sub, mul, norm, mix, len, hash, noise1, EASE, track, step } from './core.js';
import { drawSaitama, drawGojo, drawZoro, drawBag, contact, gloveFist, INK } from './v5.js';
import { k, prep, sampleK, rig } from './rig.js';
import { initBG, drawSky, drawFar, drawMid, drawGround, addDecal, BUILD, HZW, mk } from './bg5.js';
import * as F from './fx5.js';
const W = 1080, H = 1920;
export const HOLDS = [[6.75, 5], [12.55, 4], [12.95, 4], [13.5, 4], [14.7, 4], [15.0, 5], [19.15, 4], [32.95, 6], [41.1, 5], [43.95, 4], [44.2, 8], [50.08, 6]];
export function sOf(t) { let acc = 0; for (const [h, n] of HOLDS) { const tr = h + acc; if (t < tr) return { s: t - acc, hold: null }; if (t < tr + n / 60) return { s: h, hold: h, hAge: t - tr }; acc += n / 60; } return { s: t - acc, hold: null }; }
const PH = ['punch', { hF: [150, -55] }];
const CH = ['cross', { hB: [150, -45] }];
function walk(K, t0, t1, x0, x1, fc = 1, step_ = 0.3) {
  const n = Math.max(2, Math.round((t1 - t0) / step_)); for (let i = 1; i <= n; i++) { const u = i / n; K.push(k(t0 + (t1 - t0) * u, i % 2 ? 'walkA' : 'walkB', lerp(x0, x1, u), null, fc, 'io')); }
}
// ---------- SAITAMA ----------
const SKk = [k(0, PH, -200, null, 1), k(2.39, PH, -200), k(2.4, 'walkB', -900, null, 1, 's')];
walk(SKk, 2.4, 4.6, -900, -400);
SKk.push(k(4.95, 'bagDown', -410, null, 1, 'io'), k(5.4, 'idle', -400, null, 1, 'io'), k(6.0, 'idle', -400),
  k(6.2, 'sWind', -420, null, 1, 'o'), k(6.55, 'dash', -270, null, 1, 'i'), k(6.75, PH, -200, null, 1, 'oo'), k(7.35, PH, -196, null, 1, 'l'),
  k(7.6, 'stance', -230, null, 1, 'io'), k(8.3, 'stance', -240), k(8.6, 'look', -250, null, 1, 'o'), k(9.3, 'look', -250),
  k(9.6, ['stance', { lean: -16 }], -330, null, 1, 'o'));
walk(SKk, 9.6, 10.45, -330, -250, 1, 0.42);
SKk.push(k(10.6, 'swat', -250, null, 1, 'oo'), k(11.0, 'swat', -250), k(11.4, 'stance', -200, null, 1, 'io'), k(12.25, 'stance', -200));
// ---- cinematic exchange (5 clashes against Infinity) ----
SKk.push(k(12.32, 'dash', -260, null, 1, 'i'), k(12.55, PH, -240, null, 1, 'oo'), k(12.7, PH, -238),
  k(12.72, 'airWind', -170, null, -1, 'o'), k(12.95, 'kickHi', -180, null, -1, 'oo'), k(13.08, 'kickHi', -182),
  k(13.2, 'jump', -420, -420, 1, 'o'), k(13.5, 'airKick', -560, -860, 1, 'oo'), k(13.72, 'airKick', -564, -870),
  k(13.95, 'hurtAir', -820, -560, 1, 'o'), k(14.18, 'land', -950, null, 1, 'i'), k(14.32, 'skid', -980, null, 1, 'o'),
  k(14.45, 'lunge', -800, null, 1, 'i'), k(14.58, 'dash', -350, null, 1, 'l'), k(14.7, 'upper', -230, null, 1, 'oo'), k(14.86, 'upper', -228),
  k(15.0, CH, -250, null, 1, 'oo'), k(15.15, CH, -252), k(15.3, 'skid', -200, null, 1, 'o'));
for (let i = 0, t = 15.38; t < 16.8; i++, t += 0.075) SKk.push(k(t, i % 2 ? CH : PH, -200 + (i % 2) * 6, null, 1, 'oo'));
SKk.push(k(17.0, 'stance', -200, null, 1, 'io'), k(17.6, 'idle', -205, null, 1, 'io'), k(19.0, 'idle', -205),
  k(19.15, 'hurt', -240, null, 1, 'oo'), k(19.7, 'hurtAir2', -1650, -520, 1, 'o'), k(22.2, 'walkB', -1350, null, 1, 's'));
walk(SKk, 22.2, 24.0, -1350, -900, 1, 0.32);
SKk.push(k(24.4, 'idle', -900, null, 1, 'io'), k(26.6, 'idle', -900), k(26.9, 'serious', -900, null, 1, 'o'), k(32.2, 'serious', -900),
  k(32.55, 'sWind', -930, null, 1, 'o'), k(32.95, 'sPunch', -850, null, 1, 'oo'), k(33.6, 'sPunch', -855), k(34.4, 'serious', -880, null, 1, 'io'),
  k(36.6, 'serious', -880), k(37.0, 'idle', -880, null, 1, 'io'), k(40.6, 'idle', -880), k(40.85, 'sWind', -900, null, 1, 'o'), k(41.1, 'sPunch', -830, null, 1, 'oo'),
  k(41.8, 'sPunch', -830), k(42.4, 'sWind', -920, null, 1, 'io'), k(43.6, ['sWind', { lean: -14 }], -940, null, 1, 'io'),
  k(43.75, 'dash', -600, null, 1, 'i'), k(43.95, 'sPunch', -250, null, 1, 'oo'), k(44.2, 'sPunch', -190, null, 1, 'o'), k(45.4, 'sPunch', -192),
  k(46.2, 'serious', -160, null, 1, 'io'), k(49.8, 'serious', -160), k(49.95, 'crouch', -170, null, 1, 'o'), k(50.0, 'dash', -120, null, 1, 'i'),
  k(50.08, 'chop', 820, null, 1, 's'), k(51.0, 'chop', 820), k(51.8, 'serious', 820, null, 1, 'io'), k(53.59, 'serious', 820));
// ending walk + pick up: computed after BAGX known
let SAI;
// ---------- GOJO ----------
const GOJ = prep([
  k(0, 'pockets', 330, null, -1), k(2.39, 'pockets', 330), k(2.4, 'gFloat', 330, -1700, -1, 's'), k(3.75, 'gFloat', 330, -420, -1, 'o'), k(3.95, 'pockets', 330, null, -1, 'io'),
  k(8.9, 'pockets', 330), k(9.15, 'sign', 330, null, -1, 'o'), k(10.9, 'sign', 330), k(11.2, 'pockets', 330, null, -1, 'io'), k(12.3, 'pockets', 330), k(12.5, 'palm', 330, null, -1, 'oo'), k(12.7, 'palm', 330),
  k(12.71, 'palm', -620, null, 1, 's'), k(13.08, 'palm', -620), k(13.09, 'float', -120, -900, -1, 's'), k(13.45, 'palm', -120, -900, -1, 'o'), k(13.8, 'palm', -110, -900, -1, 'oo'), k(14.25, 'float', -110, -900),
  k(14.26, 'block', 330, null, -1, 's'), k(14.95, 'palm', 330, null, -1, 'o'), k(15.25, 'palm', 330), k(15.5, 'pockets', 330, null, -1, 'io'),
  k(17.5, 'pockets', 330), k(17.8, 'gPoint', 330, null, -1, 'o'), k(19.3, 'gPoint', 330), k(19.8, 'pockets', 330, null, -1, 'io'),
  k(28.0, 'pockets', 330), k(28.4, 'gTwin', 330, null, -1, 'o'), k(31.6, ['gTwin', { hF: [160, -40], hB: [160, -20], lean: 10 }], 330, null, -1, 'oo'), k(32.4, 'gTwin', 330),
  k(34.4, 'pockets', 330, null, -1, 'io'), k(35.1, 'pockets', 330), k(35.4, 'sign', 330, null, -1, 'o'), k(37.2, 'sign', 330), k(37.6, 'pockets', 330, null, -1, 'io'),
  k(41.8, 'pockets', 330), k(42.0, 'block', 340, null, -1, 'o'), k(44.2, 'block', 340),
  k(44.21, 'gHurt', 380, null, -1, 'oo'), k(44.5, 'hurtAir2', 1300, -760, -1, 'o'), k(45.3, 'tumble', 2000, -1000, -1, 'o'), k(46.2, 'tumble', 2700, -1100, -1, 'l'), k(47.59, 'tumble', 2700, -1100),
  k(47.6, 'gFloat', 1400, -1200, -1, 's'), k(48.6, 'gFloat', 380, -560, -1, 'o'), k(48.85, 'gTwin', 380, -560, -1, 'o'), k(60, 'gTwin', 380, -560),
]);
const ZK = [k(22.0, 'walkA', -300, null, -1)];
walk(ZK, 22.0, 22.75, -300, -640, -1, 0.3);
ZK.push(k(22.95, ['idle', { hd: -10 }], -650, null, -1, 'io'), k(23.7, ['idle', { hd: 12 }], -650, null, -1, 'io'));
walk(ZK, 23.7, 24.6, -650, -1350, -1, 0.3);
const ZOR = prep(ZK);
const SX = [[0, 'casual'], [23.2, 'ok'], [24.2, 'casual'], [26.62, 'serious'], [37.0, 'casual'], [40.6, 'serious'], [43.55, 'shout'], [44.6, 'serious'], [53.6, 'casual'], [56.0, 'ok']];
const GX = [[0, 'smirk'], [10.8, 'shock'], [11.4, 'smirk'], [14.6, 'bored'], [17.4, 'smirk'], [24.2, 'shock'], [25.0, 'serious'], [33.0, 'shock'], [34.4, 'grin'], [35.2, 'serious'], [37.0, 'grin'], [41.15, 'shock'], [44.21, 'hurt'], [51.0, 'shock']];
// ---------- CAMERA [s, cx, cy, z, ease] ----------
const CAM = [
  [0, 240, -720, 1.6], [1.24, 240, -715, 1.78, 'l'],
  [2.4, 0, -560, 0.6, 's'], [6.0, 0, -540, 0.68, 'l'],
  [6.0, -150, -600, 0.9, 's'], [6.6, -120, -600, 0.96, 'l'],
  [6.6, 240, -710, 1.6, 's'], [7.4, 240, -710, 1.78, 'l'],
  [7.4, 330, -735, 2.3, 's'], [8.3, 330, -735, 2.45, 'l'],
  [8.3, 0, -600, 0.85, 's'], [8.9, 0, -600, 0.86, 'l'],
  [8.9, -300, -640, 0.6, 's'], [10.5, -220, -630, 0.7, 'l'],
  [10.5, -80, -620, 0.95, 's'], [12.0, -40, -620, 0.9, 'l'],
  [12.0, 0, -600, 0.85, 's'], [12.3, 0, -600, 0.86, 'l'],
  [12.3, -150, -660, 0.85, 's'], [12.55, 90, -720, 1.25, 'oo'], [12.7, 90, -720, 1.32, 'l'],
  [12.7, -300, -660, 0.8, 's'], [12.95, -400, -740, 1.2, 'oo'], [13.08, -400, -740, 1.26, 'l'],
  [13.08, -330, -560, 0.55, 's'], [13.5, -330, -920, 0.95, 'o'], [13.75, -330, -920, 1.0, 'l'],
  [13.75, -500, -720, 0.6, 's'], [14.32, -600, -640, 0.56, 'o'],
  [14.32, -450, -640, 0.6, 's'], [14.7, 100, -820, 1.15, 'oo'], [14.86, 100, -810, 1.2, 'l'],
  [14.86, 60, -760, 1.25, 's'], [15.0, 70, -770, 1.42, 'oo'], [15.3, 70, -770, 1.48, 'l'],
  [15.3, -30, -690, 1.3, 's'], [15.9, -10, -690, 1.42, 'l'],
  [15.9, 700, -760, 0.42, 's'], [16.4, 820, -760, 0.45, 'l'],
  [16.4, 330, -740, 1.9, 's'], [17.0, 330, -740, 2.0, 'l'],
  [17.0, 250, -650, 0.55, 's'], [17.6, 200, -640, 0.6, 'l'],
  [17.6, 230, -720, 1.3, 's'], [19.0, 220, -720, 1.5, 'l'],
  [19.0, 0, -620, 0.7, 's'], [19.15, 0, -620, 0.7], [19.7, -1050, -700, 0.5, 'o'], [20.3, -1050, -700, 0.5], [22.0, 150, -650, 0.6, 'io'],
  [22.0, -1000, -650, 0.55, 's'], [22.85, -820, -650, 0.57, 'io'], [22.85, -600, -700, 1.55, 's'], [23.65, -610, -705, 1.68, 'l'], [23.65, -900, -650, 0.6, 's'], [24.2, -760, -650, 0.6, 'io'],
  [24.2, 330, -740, 2.0, 's'], [24.8, 330, -740, 2.1, 'l'],
  [24.8, -285, -620, 0.6, 's'], [26.0, -285, -620, 0.62, 'l'],
  [26.0, -890, -740, 2.4, 's'], [27.6, -890, -740, 2.6, 'l'],
  [27.6, -285, -620, 0.6, 's'], [28.2, -285, -620, 0.62, 'l'],
  [28.2, 230, -660, 1.25, 's'], [30.6, 200, -660, 1.12, 'l'], [31.6, -285, -620, 0.55, 'io'], [32.8, -300, -620, 0.56, 'l'],
  [32.8, -330, -690, 1.25, 's'], [33.3, -330, -690, 1.38, 'l'],
  [33.3, -300, -1150, 0.42, 's'], [34.4, -300, -1350, 0.42, 'io'],
  [34.4, -285, -620, 0.6, 's'], [35.2, -285, -620, 0.62, 'l'],
  [35.2, 290, -690, 1.8, 's'], [36.6, 290, -690, 2.0, 'l'],
  [37.0, -285, -620, 0.6, 's'], [38.6, -285, -620, 0.66, 'l'],
  [38.6, -880, -740, 1.9, 's'], [39.8, -880, -740, 2.0, 'l'],
  [39.8, 330, -740, 1.9, 's'], [40.6, 330, -740, 2.0, 'l'],
  [40.6, -500, -660, 0.85, 's'], [42.4, -480, -660, 0.9, 'l'],
  [42.4, -920, -560, 1.3, 's'], [43.2, -920, -580, 1.42, 'l'],
  [43.2, 250, -700, 1.2, 's'], [43.7, 250, -700, 1.26, 'l'],
  [43.7, -400, -680, 0.8, 's'], [44.2, 180, -700, 1.35, 'o'],
  [44.3, 900, -850, 0.45, 's'], [45.3, 1700, -950, 0.42, 'o'], [46.6, 1000, -800, 0.38, 'io'],
  [46.6, 100, -640, 0.7, 's'], [47.6, 100, -640, 0.72, 'l'],
  [47.6, 300, -720, 0.58, 's'], [48.6, 300, -700, 0.6, 'l'],
  [48.6, 380, -860, 1.7, 's'], [49.8, 380, -860, 1.8, 'l'],
  [49.8, -165, -740, 2.2, 's'], [50.0, -165, -740, 2.3, 'l'],
  [50.0, 320, -640, 0.6, 's'], [53.6, 320, -640, 0.6],
  [53.6, -380, -700, 0.62, 's'], [60, -420, -680, 0.8, 'l'],
];
function camAt(s) {
  let i = 0; while (i + 1 < CAM.length && CAM[i + 1][0] <= s) i++;
  const a = CAM[i], b = CAM[i + 1]; if (!b || b[4] === 's' || b[0] === a[0]) return { x: a[1], y: a[2], z: a[3] };
  const u = EASE[b[4] || 'io'](clamp((s - a[0]) / (b[0] - a[0]), 0, 1)); return { x: lerp(a[1], b[1], u), y: lerp(a[2], b[2], u), z: lerp(a[3], b[3], u) };
}
const SHAKES = [[12.55, 26, 6], [12.95, 26, 6], [13.5, 30, 6], [13.95, 18, 6], [14.7, 30, 6], [15.0, 40, 5], [6.75, 10, 8], [10.75, 16, 6], [19.15, 40, 4], [19.7, 30, 3], [26.62, 18, 3], [32.95, 55, 2.6], [41.1, 30, 4], [43.95, 30, 6], [44.2, 75, 2.2], [50.08, 22, 5], [3.8, 6, 8]];
function shakeAt(s, t) {
  let a = 0; for (const [s0, A, d] of SHAKES) if (s >= s0) a += A * Math.exp(-(s - s0) * d);
  if (s > 15.38 && s < 16.8) a += 9; if (s > 42.4 && s < 43.75) a += (s - 42.4) * 12; if (s > 26.62 && s < 27.6) a += 4;
  return [noise1(t * 37) * a, noise1(t * 41 + 9) * a];
}
// ---------- TEXT [s, str, y, size, dur, opts] ----------
const TXT = [
  [0.15, "HE CAN'T", 330, 120, 1.1, { col: '#fff' }], [0.3, 'TOUCH HIM', 460, 120, 0.95, { col: '#7fd4ff', col2: '#2a7bff' }],
  [3.95, 'GOJO SATORU', 1540, 54, 1.0, { rot: 0, col: '#9fdcff' }], [4.95, 'SAITAMA', 1540, 60, 1.0, { rot: 0, col: '#ffd447' }],
  [7.45, 'INFINITY', 360, 130, 0.85, { col: '#bfe9ff', col2: '#2a7bff' }],
  [9.2, 'BLUE', 360, 150, 1.0, { col: '#bfe9ff', col2: '#2a7bff' }],
  [15.32, 'CONSECUTIVE', 300, 96, 1.4, { col: '#fff', shake: 1 }], [15.42, 'NORMAL PUNCHES', 410, 96, 1.3, { col: '#ffd447', col2: '#ff5a1f', shake: 1 }],
  [18.0, 'REVERSAL:', 300, 90, 1.0, { col: '#fff' }], [18.1, 'RED', 420, 170, 1.0, { col: '#ffb0a0', col2: '#ff2020' }],
  [23.7, '...ow.', 1560, 70, 0.8, { rot: 0, col: '#fff' }], [22.9, 'WAIT...', 330, 90, 0.75, { col: '#fff' }], [23.0, 'IS THIS WANO?', 450, 84, 0.65, { col: '#9be38f', col2: '#2f8f3a' }],
  [26.7, 'SERIOUS', 300, 130, 1.0, { col: '#fff', shake: 1 }], [26.8, 'MODE', 430, 130, 0.9, { col: '#ffd447', col2: '#ff5a1f', shake: 1 }],
  [30.7, 'HOLLOW', 300, 130, 1.0, { col: '#f0d0ff' }], [30.8, 'PURPLE', 430, 150, 0.95, { col: '#e8b0ff', col2: '#8a2be2' }],
  [35.6, 'DOMAIN', 300, 120, 1.0, { col: '#fff' }], [35.7, 'EXPANSION', 420, 120, 0.95, { col: '#bfe9ff', col2: '#2a7bff' }],
  [37.1, 'UNLIMITED VOID', 360, 104, 1.4, { col: '#fff' }],
  [42.5, 'SERIOUS SERIES', 330, 80, 0.95, { col: '#fff' }], [43.55, 'SERIOUS', 300, 140, 0.75, { col: '#fff', shake: 1 }], [43.6, 'PUNCH', 440, 160, 0.7, { col: '#ffd447', col2: '#ff3b1f', shake: 1 }],
  [50.5, 'SERIOUS CHOP', 360, 100, 1.2, { col: '#fff', rot: 0 }],
  [55.7, 'OK.', 1500, 120, 1.0, { col: '#fff', rot: 0 }],
];
const FAN = [];
// ---------- init ----------
let BAG = [-300, 0], ready = false;
export function init() {
  initBG();
  // building destruction schedule (pure function of time)
  for (const b of BUILD) {
    if (b.x > 470 && b.x < 1600) b.td = 13.0 + (b.x - 470) / 1130 * 3.4;
    else if (b.x >= 1600 && b.x < 3800) b.td = 44.35 + (b.x - 1600) / 2200 * 0.8;
    else if (b.x > -1100 && b.x < -720) b.td = 19.7 + hash(b.x) * 0.15;
  }
  // decals
  addDecal(330, 3.8, 220, 1, { arms: 6, lip: 'rgba(120,200,255,.5)', glow: 'rgba(80,170,255,.4)' });
  addDecal(-260, 6.55, 200, 2, { arms: 5 });
  addDecal(-300, 9.45, 360, 3, { arms: 8, lip: 'rgba(120,200,255,.45)', glow: 'rgba(80,170,255,.35)' });
  [[620, 13.0], [980, 13.5], [1400, 14.0], [1900, 14.5], [2500, 15.0]].forEach(([x, t], i) => addDecal(x, t, 380, 10 + i, { arms: 4, dir: 0.1 * (i % 2 ? 1 : -1) }));
  addDecal(-200, 19.15, 300, 20, { arms: 6, lip: 'rgba(255,120,110,.6)', glow: 'rgba(255,40,40,.4)' });
  addDecal(-1650, 19.7, 520, 21, { arms: 9, crater: 1 });
  addDecal(-900, 26.62, 440, 22, { arms: 9, crater: 1, grow: 0.35 });
  for (let i = 0; i < 6; i++) addDecal(160 - i * 90, 31.7 + i * 0.2, 260, 30 + i, { arms: 4, lip: 'rgba(220,140,255,.55)', glow: 'rgba(170,60,255,.45)' });
  addDecal(-850, 32.95, 620, 23, { arms: 10, crater: 1, lip: 'rgba(220,160,255,.6)' });
  addDecal(-920, 42.5, 520, 24, { arms: 10, crater: 1, grow: 1.0 });
  addDecal(380, 44.2, 820, 25, { arms: 12, crater: 1, grow: 0.3 });
  // bag spot from the put-down pose
  const tmp = prep(SKk); const J = rig(sampleK(tmp, 4.95)); BAG = [J.haF[0], 0];
  // ending: walk so the far hand meets the bag at 55.0
  const Jp = rig(sampleK(prep([k(0, 'bagDown', 0, null, 1)]), 0)); const hipX = BAG[0] - Jp.haF[0];
  SKk.push(k(53.6, 'walkB', hipX + 300, null, 1, 's')); walk(SKk, 53.6, 54.6, hipX + 300, hipX + 30, 1, 0.33);
  SKk.push(k(55.0, 'bagDown', hipX, null, 1, 'io'), k(55.5, 'idle', hipX + 10, null, 1, 'io'), k(60, 'idle', hipX + 10));
  SAI = prep(SKk);
  ready = true;
}
// ---------- lights ----------
const nz = v => norm(v);
const LS0 = { key: nz([-0.75, -0.66]), keyC: 'rgba(255,150,70,.95)', rimB: nz([0.95, -0.3]), rimBC: 'rgba(110,190,255,.85)', shadeK: 0.6 };
const LG0 = { key: nz([-0.9, -0.45]), keyC: 'rgba(255,150,80,.4)', rimB: nz([0.85, -0.5]), rimBC: 'rgba(120,215,255,.6)', shadeK: 0.6 };
const LPUR = { key: nz([-0.3, -0.9]), keyC: 'rgba(220,140,255,.9)', rimB: nz([0.9, -0.3]), rimBC: 'rgba(150,90,255,.9)', shadeK: 0.6 };
const LBLU = { key: nz([-0.9, -0.4]), keyC: 'rgba(120,200,255,.95)', rimB: nz([-0.9, -0.2]), rimBC: 'rgba(90,170,255,1)', shadeK: 0.62 };
const LBLU2 = { key: nz([0.8, -0.6]), keyC: 'rgba(190,230,255,.9)', rimB: nz([0.9, -0.3]), rimBC: 'rgba(120,200,255,1)', shadeK: 0.58 };
const LRED = { key: nz([-0.7, -0.5]), keyC: 'rgba(255,120,90,.95)', rimB: nz([-0.9, 0.1]), rimBC: 'rgba(255,60,40,1)', shadeK: 0.62 };
const LVOID = { key: nz([-0.3, -0.9]), keyC: 'rgba(255,255,255,.55)', rimB: nz([0.9, -0.2]), rimBC: 'rgba(200,225,255,.95)', shadeK: 0.7 };
// ---------- state at story time s ----------
function stateAt(s, t) {
  const S = sampleK(SAI, s), G = sampleK(GOJ, s);
  const Js = rig(S, { expr: step(SX, s, 'casual'), t, wind: [-S.fc * 1 - clamp(S.v[0] / 1500, -1.5, 1.5), -0.05], capeTorn: s > 19.2 ? 1 : 0, bag: (s >= 2.4 && s < 4.95) ? 1 : s >= 55.0 ? 2 : 0 });
  const Jg = rig(G, { expr: step(GX, s, 'smirk'), hairWind: 0.4 });
  return { S, G, Js, Jg };
}
// ---------- world FX helpers ----------
function fistTip(J) { const d = norm(sub(J.haN, J.elN)); return add(J.haN, mul(d, 30)); }
function barrage(ctx, s, t, Js, Jg) {
  if (s < 15.38 || s > 16.85) return;
  const R = rng(77); const wallX = Jg.hip[0] - 150;
  for (let i = 0; i < 260; i++) {
    const t0 = 15.38 + i * 0.0172 * 0.32 + R() * 0.02, y = -840 + R() * 380, x0 = -150 + R() * 60, life = 0.13;
    const age = s - t0; if (age < 0 || age > life) continue;
    const u = clamp(age / 0.05, 0, 1); const x = lerp(x0, wallX - 30, 1 - Math.pow(1 - u, 3)); const p = [x, y];
    F.smear(ctx, [x0 - 120, y], p, 30, '255,200,160', 0.8 * (1 - age / life));
    ctx.globalAlpha = 1 - clamp((age - 0.06) / 0.07, 0, 1);
    gloveFist(ctx, p, [1, 0], 21, LS0, { g: '#d8231c', gS: '#7d0c10' });
    ctx.globalAlpha = 1;
    if (u >= 1) { glow(ctx, wallX, y, 70, '120,200,255', 0.5 * (1 - age / life)); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(180,230,255,${0.8 * (1 - age / life)})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(wallX, y, 14 + age * 300, 30 + age * 500, 0, 0, TAU); ctx.stroke(); ctx.restore(); }
  }
  // pressure waves passing around Gojo into the city
  for (let w = 0; w < 14; w++) { const t0 = 15.5 + w * 0.1, age = s - t0; if (age < 0 || age > 0.5) continue; const u = age / 0.5, r = 200 + 1400 * (1 - Math.pow(1 - u, 3));
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(255,220,190,${0.6 * (1 - u)})`; ctx.lineWidth = 18 * (1 - u) + 2; ctx.beginPath(); ctx.ellipse(Jg.hip[0], -560, r, r * 1.3, 0, -1.0, 1.0); ctx.stroke(); ctx.restore(); }
}
function drawField(ctx, s, t, Jg, a) { if (a <= 0) return; F.field(ctx, [Jg.hip[0] - 10, Jg.hip[1] - 230], 230, 470, t, a); }
function purple(ctx, s, t, Jg) {
  if (s < 28.4 || s > 34.6) return;
  const M = [Jg.hip[0] - 190, -690];
  if (s < 30.6) {
    const g = clamp((s - 28.4) / 0.6, 0, 1); const m = clamp((s - 29.0) / 1.6, 0, 1); const em = EASE.io(m);
    const pb = mix(add(Jg.haN, [-30, -20]), add(M, [Math.cos(s * 8) * 60 * (1 - em), Math.sin(s * 8) * 60 * (1 - em)]), em);
    const pr = mix(add(Jg.haF, [-30, -20]), add(M, [-Math.cos(s * 8) * 60 * (1 - em), -Math.sin(s * 8) * 60 * (1 - em)]), em);
    F.orb(ctx, pb, 85 * g, 'blue', t); F.orb(ctx, pr, 85 * g, 'red', t); LIGHTS.push([mix(pb, pr, 0.5), em > 0.8 ? '200,120,255' : '170,120,220', 0.75 * g, 1100]);
    if (m > 0.85) glow(ctx, M[0], M[1], 300 * (m - 0.85) / 0.15, '220,150,255', 0.8);
    return;
  }
  let p = M, r = lerp(200, 320, clamp((s - 30.6) / 1.0, 0, 1));
  if (s > 31.6) { const u = clamp((s - 31.6) / 1.35, 0, 1); p = [lerp(M[0], -280, EASE.io(u)), M[1] + 20 * Math.sin(u * 3)]; }
  if (s > 32.95) { const u = clamp((s - 32.95) / 1.2, 0, 1); p = [lerp(-280, -120, u), lerp(-690, -3600, EASE.i(u))]; r = lerp(320, 420, u);
    // pillar trail
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = lg(ctx, -400, 0, 0, 0, [[0, 'rgba(160,60,255,0)'], [0.5, `rgba(200,120,255,${0.5 * (1 - u * 0.5)})`], [1, 'rgba(160,60,255,0)']]); ctx.fillRect(p[0] - 220, p[1], 440, -690 - p[1] + 80); ctx.restore(); }
  if (s > 30.6 && s < 30.75) F.flash; 
  // trench (purple erases ground) while travelling
  if (s > 31.6) { const xe = s > 32.95 ? -280 : p[0]; ctx.save(); ctx.fillStyle = 'rgba(5,3,10,.9)'; ctx.beginPath(); ctx.ellipse((M[0] + xe) / 2, 30, Math.abs(M[0] - xe) / 2 + 60, 40, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(200,120,255,.5)'; ctx.lineWidth = 4; ctx.stroke(); ctx.restore(); }
  F.orb(ctx, p, r, 'purple', t); LIGHTS.push([p, '190,90,255', 1, 1500]);
  if (s > 31.6 && s < 32.95) F.debris(ctx, [p[0], 0], (s - 31.6) % 0.5, 300 + Math.floor((s - 31.6) / 0.5), 8, 1, -1300, 0.6, 0.5);
}
function blueOrb(ctx, s, t) {
  if (s < 9.2 || s > 11.1) return; const p = [-760, -620]; LIGHTS.push([p, '60,150,255', s < 10.75 ? clamp((s - 9.2) / 0.4, 0, 1) * 0.85 : 0.85 * (1 - (s - 10.75) / 0.35), 1100]);
  if (s < 10.75) { const g = clamp((s - 9.2) / 0.4, 0, 1); F.suck(ctx, p, t, g, 650); F.orb(ctx, p, 120 * g, 'blue', t);
    // debris sucked in
    const R = rng(12); for (let i = 0; i < 18; i++) { const ph = ((s - 9.2) * (0.6 + R()) + R()) % 1; const an = R() * TAU, d = 650 * (1 - ph); const x = p[0] + Math.cos(an) * d, y = p[1] + Math.sin(an) * d * 0.7; ctx.fillStyle = '#2d2633'; ctx.beginPath(); ctx.arc(x, y, 5 + R() * 10, 0, TAU); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke(); }
  } else { const a = (s - 10.75) / 0.35; F.shock(ctx, p, s - 10.75, 380, '150,220,255', 1, 0.35, 20); glow(ctx, p[0], p[1], 300 * (1 - a), '150,220,255', 0.9 * (1 - a)); }
}
function redShot(ctx, s, t, Jg, Js) {
  if (s < 17.8 || s > 19.6) return;
  const tip = add(Jg.haN, [-30, -6]);
  if (s < 19.0) { const g = clamp((s - 17.8) / 1.0, 0, 1); LIGHTS.push([tip, '255,60,40', g * 0.8, 800]); F.orb(ctx, tip, 26 + 40 * g, 'red', t); F.suck(ctx, tip, t, g * 0.6, 300); return; }
  const u = clamp((s - 19.0) / 0.15, 0, 1); const tgt = [-200, -640]; const p = mix(tip, tgt, EASE.i(u));
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(255,60,50,.85)'; ctx.lineWidth = 120 * (1 - (s - 19.15) / 0.45 * (s > 19.15)); ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(tip[0], tip[1]); ctx.lineTo(p[0], p[1]); ctx.stroke(); ctx.strokeStyle = 'rgba(255,230,220,.95)'; ctx.lineWidth *= 0.35; ctx.stroke(); ctx.restore();
  F.orb(ctx, p, 90, 'red', t); LIGHTS.push([p, '255,60,40', 0.9, 1100]);
}
// ---- clash points [s, x, y, scale, rgb] ----
const CLASH = [[12.55, 120, -700, 1.2, '150,220,255'], [12.95, -420, -830, 1.1, '150,220,255'], [13.5, -330, -1000, 1.3, '150,220,255'], [13.8, -300, -950, 0.9, '120,170,255'], [14.7, 110, -880, 1.3, '255,220,170'], [15.0, 115, -720, 1.6, '255,240,220']];
function clashFX(ctx, s, t) {
  CLASH.forEach(([c, x, y, sc, rgb], i) => { const age = s - c; if (age < -0.02 || age > 1.2) return;
    F.impact(ctx, x, y, age, sc, rgb, 50 + i); F.sparks(ctx, x, y, age, 40, 60 + i, '255,230,190', 1300, 700, sc); F.sparks(ctx, x, y, age, 24, 70 + i, rgb, 900, 200, sc);
    F.shock(ctx, [x, y], age, 520 * sc, rgb, 1, 0.4, 30); F.ripple(ctx, [x, y], t, clamp(1 - age / 0.6, 0, 1), 150 * sc);
    if (age < 0.6) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; F.glassCracks(ctx, [x, y], clamp(age / 0.08, 0, 1) * (1 - age / 0.6), 90 + i, 'rgba(180,235,255,.9)', 9, 260 * sc); ctx.restore(); }
    LIGHTS.push([[x, y], rgb, clamp(1 - age / 0.5, 0, 1) * 0.9, 700 * sc]); });
}
let LIGHTS = [];
// destroyed building fireballs (screen space, after drawMid)
function buildingFX(ctx, s, t) {
  for (const b of BUILD) { const age = s - b.td; if (age < 0 || age > 1.6 || b._sx == null) continue; const x = b._sx, y = b._sy, sc = b._sc;
    const u = age / 1.6; glow(ctx, x, y, 260 * sc * (0.5 + u), '255,140,60', 0.9 * (1 - u)); glow(ctx, x, y, 120 * sc, '255,240,200', Math.max(0, 1 - age * 4));
    F.dust(ctx, [x, y + 60 * sc], age, b.seed, 8, sc * 0.9, 1.6, [90, 70, 80]); F.debris(ctx, [x, y], age, b.seed + 1, 9, sc * 0.8, -1000, 1.2, 1.4); }
}
// ---------- the city scene ----------
function cityScene(ctx, s, t, cam, st, opt = {}) {
  const { Js, Jg } = st; const z = cam.z; LIGHTS = [];
  const toS = p => [540 + (p[0] - cam.x) * z, 1100 + (p[1] - cam.y) * z];
  const hzS = toS([0, HZW])[1]; const sk = 1 + (z - 1) * 0.3;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  drawSky(ctx, cam, hzS, s, { cloudHole: clamp((s - 44.4) / 1.2, 0, 1) });
  drawFar(ctx, cam, hzS, sk);
  drawMid(ctx, cam, hzS, sk, s, toS);
  buildingFX(ctx, s, t);
  drawGround(ctx, cam, toS, z, s);
  ctx.setTransform(z, 0, 0, z, 540 - cam.x * z, 1100 - cam.y * z);
  // split warm/cool lighting pools
  const sx = Js.hip[0], gx = Jg.hip[0];
  glow(ctx, sx - 40, -500, 600, '255,110,40', 0.3); glow(ctx, gx + 40, -520, 600, '50,130,255', 0.35);
  for (const [x, c] of [[sx, '255,120,50'], [gx, '60,140,255']]) { ctx.save(); ctx.translate(x, 40); ctx.scale(1, 0.28); glow(ctx, 0, 0, 420, c, 0.3); ctx.restore(); }
  // bag on ground
  if (s >= 4.95 && s < 55.0) drawBag(ctx, [BAG[0], -112], LS0, t);
  // Gojo aura + field
  if (!opt.noGojo) {
    const fa = s < 44.0 ? 0.35 + (s > 12.3 && s < 16.85 ? 0.6 : 0) + (s > 6.75 && s < 7.6 ? 0.5 : 0) : 0;
    drawField(ctx, s, t, Jg, fa);
    if (Jg.hip[1] > -600) contact(ctx, gx, 6, 210, 0.75);
    if (s < 44.2) F.floatRocks(ctx, [gx, -60], t, s > 26.62 ? 0.4 : 0.8, 12, 10, 380, 1);
  }
  if (!opt.noSai && !(s > 19.7 && s < 22.2)) contact(ctx, sx, 6, 230, 0.8);
  if (s > 26.62 && s < 37.0 && !opt.noSai) { F.floatRocks(ctx, [sx, -40], t, clamp((s - 26.62) / 0.8, 0, 1), 33, 14, 420, 1.3); glow(ctx, sx, -500, 520, '255,170,60', 0.25); }
  if (s > 42.4 && s < 43.75) { const a = clamp((s - 42.4) / 1.2, 0, 1); glow(ctx, sx, -480, 700, '255,170,60', 0.5 * a); F.floatRocks(ctx, [sx, -30], t, a, 44, 20, 520, 1.5); }
  // characters
  const sai = () => { if (opt.noSai || (s > 19.7 && s < 22.2)) return; drawSaitama(ctx, Js, s > 30 && s < 34 ? LPUR : (s > 9.2 && s < 10.9) ? LBLU : (s > 12.3 && s < 15.3) ? LBLU2 : LS0, t); };
  const goj = () => { if (opt.noGojo || s >= 53.6) return; const squash = s >= 44.2 && s < 44.33; if (squash) { ctx.save(); ctx.translate(Jg.head[0], Jg.head[1]); ctx.scale(0.8, 1.15); ctx.rotate(0.2); ctx.translate(-Jg.head[0], -Jg.head[1]); }
    drawGojo(ctx, Jg, s > 28.4 && s < 34 ? LPUR : (s > 17.8 && s < 19.4) ? LRED : LG0, t); if (squash) ctx.restore(); };
  if (s > 44.21 && s < 47.6) { sai(); goj(); } else { goj(); sai(); }
  if (s >= 22.0 && s < 24.7) { const Z = sampleK(ZOR, s); const Jz = rig(Z, { hr: 80, look: s > 22.95 && s < 23.7 ? 1 : 0 }); contact(ctx, Jz.hip[0], 6, 200, 0.7); drawZoro(ctx, Jz, LS0, t); }
  // world FX
  if (s >= 2.4 && s < 4.4) { F.shock(ctx, [gx, 0], s - 3.8, 300, '120,200,255', 0.25, 0.5, 18); F.dust(ctx, [gx, 0], s - 3.8, 4, 8, 0.8, 1.2, [90, 110, 150]); }
  if (s >= 6.2 && s < 6.75) F.smear(ctx, [Js.hip[0] - 300, Js.hip[1] - 150], [Js.hip[0], Js.hip[1] - 150], 140, '255,220,180', 0.35);
  if (s >= 6.7 && s < 8.0 && !opt.noSai) F.ripple(ctx, fistTip(Js), t, s < 7.4 ? 1 : 1 - (s - 7.4) / 0.6, 140);
  if (s >= 0 && s < 2.4) F.ripple(ctx, fistTip(Js), t, 1, 150);
  F.dust(ctx, [Js.hip[0] - 40, 0], s - 6.55, 5, 8, 0.8, 1.0, [120, 100, 90]);
  blueOrb(ctx, s, t);
  if (s > 9.4 && s < 10.75) { F.debris(ctx, [Js.hip[0], 0], (s - 9.4) % 0.4, 900 + Math.floor((s - 9.4) / 0.4), 6, 0.8, -900, 0.6, 0.4, -900); }
  barrage(ctx, s, t, Js, Jg);
  clashFX(ctx, s, t);
  redShot(ctx, s, t, Jg, Js);
  F.shock(ctx, [-200, -560], s - 19.15, 420, '255,120,100', 1, 0.4, 30);
  F.dust(ctx, [-1650, 0], s - 19.7, 21, 18, 2.4, 3.2, [110, 90, 90]); F.debris(ctx, [-1650, -200], s - 19.7, 22, 20, 1.5, -1400, 1.4, 1.8);
  if (s > 19.7 && s < 23.5) { const a = s < 22.2 ? 1 : 1 - (s - 22.2) / 1.3; ctx.save(); ctx.globalAlpha = a; const R = rng(5); for (let i = 0; i < 16; i++) { const x = -1650 + (R() - 0.5) * 500, y = -R() * 1400 - (s - 19.7) * 60, r = 160 + R() * 220; ctx.fillStyle = rg(ctx, x, y, 0, r, [[0, 'rgba(70,58,66,.7)'], [1, 'rgba(70,58,66,0)']]); ctx.fillRect(x - r, y - r, 2 * r, 2 * r); } ctx.restore(); }
  if (s >= 26.62 && s < 27.6) { F.shock(ctx, [sx, 0], s - 26.62, 700, '255,200,120', 0.25, 0.7, 24); F.dust(ctx, [sx, 0], s - 26.62, 26, 14, 1.4, 1.6, [120, 95, 80]); }
  purple(ctx, s, t, Jg);
  if (s >= 32.95 && s < 34.5) { const fp = fistTip(Js); F.shock(ctx, fp, s - 32.95, 900, '230,170,255', 1, 0.6, 40); F.shock(ctx, [fp[0], 0], s - 32.95, 1200, '230,170,255', 0.25, 0.8, 30); F.debris(ctx, [fp[0], 0], s - 32.95, 3301, 24, 1.6, -1800, 1.3, 1.6); F.dust(ctx, [fp[0], 0], s - 32.95, 3302, 16, 1.8, 2.0, [110, 80, 120]); }
  // serious punch: infinity glass
  if (s >= 43.75 && s < 43.95) F.smear(ctx, [Js.hip[0] - 500, Js.hip[1] - 260], [Js.hip[0] + 100, Js.hip[1] - 260], 230, '255,220,180', 0.55);
  if (s >= 43.95 && s < 44.6) { const fp = [Jg.hip[0] - 150, -700]; const g = clamp((s - 43.95) / 0.2, 0, 1); ctx.save(); ctx.globalCompositeOperation = 'lighter'; F.glassCracks(ctx, fp, g, 7, 'rgba(170,230,255,.95)', 12, 520); ctx.restore(); F.ripple(ctx, fp, t, 1 - clamp((s - 44.2) / 0.4, 0, 1), 220); }
  if (s >= 44.2) { const fp = [Jg.hip[0] - 80, -740]; const age = s - 44.2;
    F.shock(ctx, [360, -720], age, 1400, '255,240,210', 1, 0.6, 50); F.shock(ctx, [360, -720], age - 0.12, 1900, '255,200,150', 1, 0.7, 30); F.shock(ctx, [380, 0], age, 1800, '255,220,180', 0.25, 0.9, 40);
    F.dust(ctx, [380, 0], age, 4401, 22, 2.4, 2.6, [120, 95, 85]); F.debris(ctx, [380, -40], age, 4402, 30, 1.8, -1700, 1.5, 2.0);
    // gojo trail while launched
    if (age > 0.02 && age < 1.0) F.smear(ctx, [Jg.hip[0] - 900, Jg.hip[1] - 150], [Jg.hip[0], Jg.hip[1] - 150], 160, '150,210,255', 0.5 * (1 - age));
  }
  if (s >= 47.6 && s < 48.6) F.smear(ctx, [Jg.hip[0] + 700, Jg.hip[1] - 300], [Jg.hip[0], Jg.hip[1] - 200], 120, '150,210,255', 0.4);
  if (s >= 48.85 && s < 51.2) { const g = clamp((s - 48.85) / 0.8, 0, 1); F.orb(ctx, add(mix(Jg.haN, Jg.haF, 0.5), [-60, -10]), 110 * g * (s > 51.0 ? 1 - (s - 51.0) / 0.2 : 1), 'purple', t); }
  if (s >= 47.6 && s < 53.6) F.floatRocks(ctx, [gx, -100], t, 0.6, 91, 10, 360, 1);
  // cinematic light pass
  for (const [p, rgb, kk, R] of LIGHTS) F.lightPass(ctx, toS(p), rgb, kk * 0.8, R * z);
  ctx.setTransform(z, 0, 0, z, 540 - cam.x * z, 1100 - cam.y * z);
  // ending ash
  return toS;
}
// ---------- the void ----------
function voidScene(ctx, s, t, cam, st) {
  const { Js, Jg } = st; const z = cam.z;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  const c = [540 + (Jg.head[0] - cam.x) * z * 0.3, 760];
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  glow(ctx, c[0], c[1], 1100, '90,140,255', 0.25); glow(ctx, c[0], c[1], 500, '200,220,255', 0.35);
  // galaxy ring
  ctx.translate(c[0], c[1]); ctx.rotate(t * 0.05);
  for (let i = 0; i < 3; i++) { ctx.strokeStyle = `rgba(200,220,255,${0.25 - i * 0.06})`; ctx.lineWidth = 30 - i * 8; ctx.beginPath(); ctx.ellipse(0, 0, 640 + i * 60, 250 + i * 30, 0.3, 0, TAU); ctx.stroke(); }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  // star streaks rushing outward (information overload)
  const R = rng(3);
  for (let i = 0; i < 260; i++) { const an = R() * TAU, sp = 0.3 + R() * 1.2, ph = (R() + t * sp * 0.5) % 1; const d0 = 40 + ph * 1300, d1 = d0 + 30 + ph * 220;
    ctx.strokeStyle = `rgba(${R() < 0.5 ? '255,255,255' : '160,200,255'},${0.2 + ph * 0.8})`; ctx.lineWidth = 1 + ph * 3; ctx.beginPath(); ctx.moveTo(c[0] + Math.cos(an) * d0, c[1] + Math.sin(an) * d0); ctx.lineTo(c[0] + Math.cos(an) * d1, c[1] + Math.sin(an) * d1); ctx.stroke(); }
  ctx.restore();
  // reflective floor line
  const toS = p => [540 + (p[0] - cam.x) * z, 1100 + (p[1] - cam.y) * z];
  const fy = toS([0, 0])[1]; ctx.fillStyle = lg(ctx, 0, fy - 4, 0, fy + 300, [[0, 'rgba(180,210,255,.25)'], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(0, fy, W, 300);
  ctx.setTransform(z, 0, 0, z, 540 - cam.x * z, 1100 - cam.y * z);
  drawGojo(ctx, Jg, LVOID, t); drawSaitama(ctx, Js, LVOID, t);
  // info flooding into Saitama's head
  if (s > 37.4 && s < 40.6) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const R2 = rng(Math.floor(t * 20)); for (let i = 0; i < 30; i++) { const an = R2() * TAU, d = 300 + R2() * 500; const h = Js.head; ctx.strokeStyle = `rgba(255,255,255,${0.2 + R2() * 0.5})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(h[0] + Math.cos(an) * d, h[1] + Math.sin(an) * d); ctx.lineTo(h[0] + Math.cos(an) * 90, h[1] + Math.sin(an) * 90); ctx.stroke(); } ctx.restore(); }
  if (s >= 41.1) { ctx.setTransform(1, 0, 0, 1, 0, 0); const fp = toS(fistTip(Js)); ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(ctx, fp[0], fp[1], 300, '255,255,255', 0.8); ctx.restore(); F.glassCracks(ctx, fp, clamp((s - 41.1) / 0.5, 0, 1), 41, 'rgba(255,255,255,.95)', 16, 1500); }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  return toS;
}
// ---------- VS card ----------
function vsCard(ctx, s, t) {
  const u = clamp((s - 1.25) / 0.18, 0, 1);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  const halves = [[0, '#3a0c06', '#ff7a2a'], [1, '#04102e', '#3a8bff']];
  for (const [side, c0, c1] of halves) {
    ctx.save(); ctx.beginPath(); const off = (1 - EASE.o(u)) * 700 * (side ? 1 : -1);
    if (!side) { ctx.moveTo(0 + off, 0); ctx.lineTo(640 + off, 0); ctx.lineTo(440 + off, H); ctx.lineTo(0 + off, H); } else { ctx.moveTo(660 + off, 0); ctx.lineTo(W + off, 0); ctx.lineTo(W + off, H); ctx.lineTo(460 + off, H); }
    ctx.closePath(); ctx.clip();
    ctx.fillStyle = rg(ctx, side ? 800 : 280, 800, 50, 1100, [[0, c1], [1, c0]]); ctx.fillRect(0, 0, W, H);
    F.speedLines(ctx, side ? 800 : 280, 860, t, 0.5, '255,255,255', 360, 50);
    const z = 1.9; ctx.translate(off, 0);
    if (!side) { const J = rig(sampleK(prep([k(0, ['serious', { hd: 6 }], 0, null, 1)]), 0), { expr: 'serious', t, wind: [-1, -0.05], capeLen: 500 }); ctx.setTransform(z, 0, 0, z, 300 + off - J.head[0] * z, 880 - J.head[1] * z); drawSaitama(ctx, J, LS0, t); }
    else { const J = rig(sampleK(prep([k(0, 'sign', 0, null, -1)]), 0), { expr: 'smirk' }); ctx.setTransform(z, 0, 0, z, 780 + off - J.head[0] * z, 820 - J.head[1] * z); drawGojo(ctx, J, LG0, t); }
    ctx.restore();
  }
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(650, 0); ctx.lineTo(450, H); ctx.stroke(); ctx.restore();
  F.shout(ctx, 'SAITAMA', 290, 1430, 96, s - 1.32, { dur: 2, col: '#ffd447', col2: '#ff7a1f', rot: -0.05 });
  F.shout(ctx, 'GOJO', 800, 1430, 110, s - 1.4, { dur: 2, col: '#cfeeff', col2: '#3a8bff', rot: -0.05 });
  F.shout(ctx, 'VS', 548, 1080, 190, s - 1.36, { dur: 2, col: '#fff', rot: -0.08 });
  F.shout(ctx, 'WHO WINS?', 540, 300, 120, s - 1.55, { dur: 2, col: '#fff', shake: 1 });
}
// ---------- main render ----------
let VC, BUF;
export function render(ctx, t) {
  const { s, hold, hAge } = sOf(t);
  if (s >= 1.25 && s < 2.4) { vsCard(ctx, s, t); F.post(ctx, t, 0); return; }
  const st = stateAt(s, t);
  let cam = camAt(s); const sh = shakeAt(s, t); cam = { x: cam.x + sh[0] / cam.z, y: cam.y + sh[1] / cam.z, z: cam.z * (hold != null ? 1 + 0.03 * Math.exp(-hAge * 30) : 1) };
  const inVoid = s >= 37.0 && s < 41.7;
  if (s >= 50.08 && s < 53.6) { chopScene(ctx, s, t, cam, st); }
  else if (inVoid) { voidScene(ctx, s, t, cam, st); }
  else if (s >= 41.7 && s < 42.7) { cityScene(ctx, s, t, cam, st); if (!VC) VC = mk(W, H); const vx = VC.getContext('2d'); voidScene(vx, 41.6, t, camAt(41.6), stateAt(41.6, t)); ctx.setTransform(1, 0, 0, 1, 0, 0); F.shatter(ctx, VC, [540 + (fistTip(st.Js)[0] - cam.x) * cam.z, 900], s - 41.7, 9, 0.95); }
  else if (s >= 36.6 && s < 37.0) { cityScene(ctx, s, t, cam, st); if (!VC) VC = mk(W, H); const vx = VC.getContext('2d'); voidScene(vx, 37.0, t, camAt(37.0), stateAt(37.0, t)); ctx.setTransform(1, 0, 0, 1, 0, 0); const r = EASE.i((s - 36.6) / 0.4) * 2300; ctx.save(); ctx.beginPath(); ctx.arc(560, 560, r, 0, TAU); ctx.clip(); ctx.drawImage(VC, 0, 0); ctx.restore(); ctx.strokeStyle = 'rgba(200,230,255,.9)'; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(560, 560, r, 0, TAU); ctx.stroke(); }
  else if (s >= 53.6) { endScene(ctx, s, t, cam, st); }
  else cityScene(ctx, s, t, cam, st);
  // ---- screen FX ----
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (s > 15.38 && s < 16.8) F.speedLines(ctx, 540, 900, t, 0.5, '255,255,255', 380, 60);
  if (s > 12.3 && s < 15.3) F.speedLines(ctx, 540, 900, t, 0.35, '200,230,255', 420, 50);
  if ((s > 43.7 && s < 44.25) || (s > 6.5 && s < 6.8) || (s > 49.95 && s < 50.1)) F.dashLines(ctx, t, 0.8);
  if (s > 42.6 && s < 43.75) F.speedLines(ctx, 540, 1000, t, clamp((s - 42.6), 0, 1) * 0.7, '255,210,150', 300, 70);
  if (s > 44.2 && s < 45.2) F.speedLines(ctx, 540, 900, t, 1 - (s - 44.2), '255,255,255', 200, 110);
  F.embers(ctx, t, inVoid ? 0 : 70, 0.5, s > 53.6 ? 0.6 : 1);
  for (const [s0, str, y, size, dur, opt] of TXT) F.shout(ctx, str, opt.x || 540, y, size, s - s0, { dur, ...opt });
  if (s >= 56.8) winCard(ctx, s, t);
  F.post(ctx, t, inVoid ? 0.3 : 1);
  // impact frames
  if (hold != null) { const fr = Math.floor(hAge * 60 + 0.01);
    if ([19.15, 32.95, 44.2, 6.75].includes(hold) && fr < 2) F.invert(ctx, 1);
    const cl = CLASH.find(c => c[0] === hold); if (cl && fr < 3) { const cs = [540 + (cl[1] - cam.x) * cam.z, 1100 + (cl[2] - cam.y) * cam.z]; F.mangaFrame(ctx, cs, fr, cl[4]); }
    if ([19.15, 32.95, 44.2].includes(hold) && fr >= 2 && fr < 4) { const cs = [540, 900]; F.mangaFrame(ctx, cs, fr + 1, hold === 19.15 ? '255,60,40' : hold === 32.95 ? '200,120,255' : '255,220,150'); }
    if (hold === 44.2 && fr >= 2 && fr < 4) F.flash(ctx, 0.85);
    if (hold === 41.1 && fr < 2) F.flash(ctx, 0.9);
    if (hold === 50.08 && fr < 1) F.flash(ctx, 1); }
  if (s >= 32.95 && s < 33.4) F.flash(ctx, (1 - (s - 32.95) / 0.45) * 0.9, '245,225,255');
  if (s >= 44.2 && s < 44.5) F.flash(ctx, (1 - (s - 44.2) / 0.3) * 0.6);
  if (s >= 26.62 && s < 26.75) F.flash(ctx, (1 - (s - 26.62) / 0.13) * 0.8, '255,230,180');
  if (s >= 30.6 && s < 30.8) F.flash(ctx, (1 - (s - 30.6) / 0.2) * 0.7, '230,180,255');
  if (s < 0.08) F.flash(ctx, 1 - s / 0.08);
}
// ---------- chop: only Gojo is split along a glowing seam ----------
let GB;
function chopScene(ctx, s, t, cam, st) {
  const toS = cityScene(ctx, s, t, cam, st, { noSai: true, noGojo: true });
  if (!GB) GB = mk(W, H); const g = GB.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H);
  const z = cam.z; g.setTransform(z, 0, 0, z, 540 - cam.x * z, 1100 - cam.y * z);
  contact(ctx, st.Jg.hip[0], 6, 210, 0.75);
  drawGojo(g, st.Jg, LG0, s > 51.0 ? 50.9 : t);
  g.setTransform(1, 0, 0, 1, 0, 0);
  const ly = toS([0, st.Jg.hip[1] - 110])[1]; const ang = -0.06; const tn = Math.tan(ang);
  const slide = s < 51.2 ? 0 : EASE.io(clamp((s - 51.2) / 1.6, 0, 1)) * 240 * z / 0.6;
  const drop = s < 52.4 ? 0 : EASE.i(clamp((s - 52.4) / 0.8, 0, 1)) * 500;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.save(); ctx.beginPath(); ctx.moveTo(0, ly + 540 * tn); ctx.lineTo(W, ly - 540 * tn); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.clip(); ctx.drawImage(GB, 0, 0); ctx.restore();
  ctx.save(); ctx.beginPath(); ctx.moveTo(0, ly + 540 * tn); ctx.lineTo(W, ly - 540 * tn); ctx.lineTo(W, 0); ctx.lineTo(0, 0); ctx.closePath(); ctx.clip();
  ctx.translate(-slide, -slide * tn * -1 + drop); ctx.translate(540, ly); ctx.rotate(-drop * 0.0009); ctx.translate(-540, -ly); ctx.drawImage(GB, 0, 0); ctx.restore();
  const gx = toS([st.Jg.hip[0], 0])[0];
  // seam light on both cut faces + light particles
  if (s > 50.6) { const a = clamp((s - 50.6) / 0.3, 0, 1); ctx.save(); ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = `rgba(150,220,255,${0.95 * a})`; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(gx - 150, ly - (gx - 150 - 540) * tn); ctx.lineTo(gx + 150, ly - (gx + 150 - 540) * tn); ctx.stroke();
    glow(ctx, gx, ly, 160, '150,220,255', 0.5 * a);
    const R = rng(8); for (let i = 0; i < 60; i++) { const age = Math.max(0, s - 51.0) * (0.5 + R()); const x = gx + (R() - 0.5) * 260 + Math.sin(i + t * 3) * 14, y = ly - age * (60 + R() * 220); glow(ctx, x, y, 12, '150,220,255', 0.8 * clamp(1 - age / 2, 0, 1)); }
    ctx.restore(); }
  // the slash line (whole screen, bright then fades)
  const la = clamp(1 - (s - 50.08) / 0.9, 0, 1);
  if (la > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(255,255,255,${la})`; ctx.lineWidth = 3 + 26 * la; ctx.beginPath(); ctx.moveTo(-50, ly + 590 * tn); ctx.lineTo(W + 50, ly - 590 * tn); ctx.stroke(); glow(ctx, 540, ly, 600 * la, '200,230,255', 0.5 * la); ctx.restore(); }
  // sky scar: the slash kept going and cut the clouds/moon line
  skyScar(ctx, s, toS);
  ctx.setTransform(z, 0, 0, z, 540 - cam.x * z, 1100 - cam.y * z);
  contact(ctx, st.Js.hip[0], 6, 230, 0.8); drawSaitama(ctx, st.Js, LS0, t);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
}
function skyScar(ctx, s, toS) {
  if (s < 50.5) return; const a = clamp((s - 50.5) / 0.4, 0, 1); const y = toS([0, -1350])[1];
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(180,230,255,${0.6 * a})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, y + 30); ctx.lineTo(W, y - 30); ctx.stroke();
  ctx.fillStyle = lg(ctx, 0, y - 40, 0, y + 40, [[0, 'rgba(120,200,255,0)'], [0.5, `rgba(120,200,255,${0.18 * a})`], [1, 'rgba(120,200,255,0)']]); ctx.fillRect(0, y - 70, W, 140); ctx.restore();
}
function Jx(st) { return st.Jg.hip[0]; }
// ---------- ending ----------
function endScene(ctx, s, t, cam, st) {
  const toS = cityScene(ctx, s, t, cam, st, { noGojo: true });
  ctx.setTransform(1, 0, 0, 1, 0, 0); skyScar(ctx, s, toS);
  const R = rng(61); for (let i = 0; i < 90; i++) { const x0 = R() * W, sp = 40 + R() * 80; const y = ((R() * H + (s - 53.6) * sp) % H); const x = x0 + Math.sin(t + i) * 30 - (s - 53.6) * 40; ctx.fillStyle = `rgba(200,195,205,${0.3 + R() * 0.4})`; ctx.fillRect(((x % W) + W) % W, y, 3 + R() * 3, 2 + R() * 2); }
}
function winCard(ctx, s, t) {
  const age = s - 56.8;
  ctx.fillStyle = `rgba(0,0,0,${clamp(age * 2, 0, 0.45)})`; ctx.fillRect(0, 0, W, H);
  F.shout(ctx, 'SAITAMA', 540, 330, 170, age, { dur: 9, col: '#ffd447', col2: '#ff7a1f', rot: -0.03 });
  F.shout(ctx, 'WINS', 540, 510, 210, age - 0.15, { dur: 9, col: '#fff', rot: -0.03 });
  if (age < 0.12) F.flash(ctx, 0.7 * (1 - age / 0.12));
}
