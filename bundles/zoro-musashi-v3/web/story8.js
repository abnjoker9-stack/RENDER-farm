// ===== Zoro vs Musashi — full Short (HITSTOP v6) =====
import { TAU, clamp, lerp, rng, rg, lg, glow, add, sub, mul, norm, mix, len, hash, noise1, EASE, step } from './core.js';
import { contact, shade, ellPoly, taperPoly } from './v5.js';
import { drawZoro6, drawMusashi, bladeLine, zoroBlades, musashiBlade, dirOf, fistBare } from './v6.js';
import { k, prep, sampleK, rig } from './rig.js';
import { POSES } from './char.js';
import { initBG } from './bg5.js';
import * as F from './fx5.js';
const W = 1080, H = 1920;
export const END = 53.0;
export const END_REAL = END + 16.0;
Object.assign(POSES, {
  zReady: { lean: 12, hd: -4, hF: [112, -34], hB: [84, 6], fF: [84, 180], fB: [-84, 178], sa: -22, sb: 12 },
  zIdle: { lean: 4, hd: 2, hF: [60, 100], hB: [40, 108], fF: [50, 184], fB: [-50, 184], sa: 70, sb: 80 },
  zCoil: { lean: -8, hd: 6, hF: [-30, -96], hB: [-70, -44], fF: [104, 176], fB: [-112, 170], sa: -150, sb: -175 },
  zRun: { lean: 48, hd: -14, hF: [-90, 30], hB: [-116, 0], fF: [112, 150], fB: [-126, 118], sa: 165, sb: 178 },
  zCut: { lean: 34, hd: -8, hF: [168, 12], hB: [150, -52], fF: [122, 156], fB: [-132, 140], sa: 14, sb: -34 },
  zGuard: { lean: 6, hd: 4, hF: [84, -112], hB: [104, -82], fF: [72, 180], fB: [-84, 178], sa: -62, sb: -118 },
  zLow: { lean: 42, hd: -8, hF: [150, 92], hB: [126, 62], fF: [132, 140], fB: [-122, 130], sa: 28, sb: 48 },
  zRecoil: { lean: -16, hd: 10, hF: [64, -44], hB: [44, 0], fF: [112, 176], fB: [-92, 176], sa: -40, sb: -10 },
  zCrouch: { lean: 42, hd: -12, hF: [-50, 50], hB: [-84, 26], fF: [114, 140], fB: [-114, 132], sa: 172, sb: -176 },
  zPass: { lean: 32, hd: -6, hF: [166, 56], hB: [-150, 44], fF: [142, 150], fB: [-142, 128], sa: 18, sb: 168 },
  zShock: { lean: -22, hd: 14, hF: [70, -20], hB: [30, 40], fF: [96, 180], fB: [-100, 176], sa: -10, sb: 30 },
  zHit: { lean: -34, hd: 22, hF: [-40, -60], hB: [-60, 20], fF: [110, 170], fB: [-60, 182], sa: -120, sb: 150 },
  zHeld: { lean: 18, hd: -2, hF: [40, 30], hB: [96, 40], fF: [96, 176], fB: [-96, 172], sa: 140, sb: 40 },
  zSpin: { lean: 4, hd: -6, hF: [170, -20], hB: [-170, -30], fF: [70, 182], fB: [-70, 182], sa: -10, sb: 190 },
  zKOH: { lean: 20, hd: -10, hF: [-60, 60], hB: [-110, 30], fF: [126, 160], fB: [-126, 150], sa: 160, sb: 175 },
  zWalkA: { lean: 4, hd: 2, hF: [-30, 112], hB: [40, 108], fF: [70, 178], fB: [-60, 182], sa: 0, sb: 0 },
  zWalkB: { lean: 4, hd: 2, hF: [30, 112], hB: [-30, 110], fF: [-10, 186], fB: [20, 150], sa: 0, sb: 0 },
  zLook: { lean: 0, hd: 14, hF: [30, 112], hB: [-20, 110], fF: [40, 184], fB: [-40, 184], sa: 0, sb: 0 },
  zPhone: { lean: 6, hd: -4, hF: [150, 50], hB: [130, -60], fF: [50, 184], fB: [-50, 184], sa: 18, sb: 0 },
  zTap: { lean: 14, hd: -4, hF: [150, 20], hB: [130, -60], fF: [56, 184], fB: [-50, 184], sa: -58, sb: 0 },
  mCalm: { lean: 4, hd: 2, hF: [86, 54], hB: [56, 64], fF: [56, 184], fB: [-56, 184], sa: 22, sb: 70 },
  mChopW: { lean: -6, hd: 4, hF: [-40, -120], hB: [30, 70], fF: [70, 182], fB: [-70, 182], sa: 0, sb: 70 },
  mChop: { lean: 26, hd: -6, hF: [160, 40], hB: [-30, 70], fF: [110, 164], fB: [-100, 160], sa: 0, sb: 70 },
  mGuard: { lean: 6, hd: -2, hF: [96, -70], hB: [70, -56], fF: [76, 180], fB: [-76, 180], sa: -84, sb: 70 },
  mGuardLow: { lean: 12, hd: 0, hF: [100, 70], hB: [74, 72], fF: [84, 178], fB: [-84, 176], sa: 96, sb: 70 },
  mRaise: { lean: -8, hd: -10, hF: [30, -150], hB: [12, -142], fF: [74, 180], fB: [-84, 178], sa: -150, sb: 70 },
  mDown: { lean: 30, hd: -6, hF: [162, 22], hB: [142, 30], fF: [114, 160], fB: [-114, 150], sa: 24, sb: 70 },
  mThrust: { lean: 40, hd: -10, hF: [170, -10], hB: [-60, 60], fF: [150, 140], fB: [-140, 120], sa: -4, sb: 70 },
  mCrouch: { lean: 36, hd: -10, hF: [30, 70], hB: [10, 76], fF: [104, 140], fB: [-104, 136], sa: 168, sb: 160 },
  mPass: { lean: 28, hd: -4, hF: [168, 44], hB: [-150, 50], fF: [142, 150], fB: [-142, 128], sa: 14, sb: 170 },
  mSkid: { lean: 24, hd: 6, hF: [90, -80], hB: [70, -60], fF: [120, 160], fB: [-120, 150], sa: -84, sb: 70 },
  mDraw2: { lean: 2, hd: -4, hF: [96, -60], hB: [-60, 40], fF: [76, 180], fB: [-76, 180], sa: -84, sb: 120 },
  mTwo: { lean: 10, hd: -4, hF: [110, -40], hB: [90, 50], fF: [84, 180], fB: [-84, 178], sa: -40, sb: 20 },
  mTwoA: { lean: 30, hd: -6, hF: [166, 10], hB: [60, -90], fF: [114, 160], fB: [-114, 150], sa: 14, sb: -70 },
  mTwoB: { lean: 26, hd: -6, hF: [70, -100], hB: [160, 30], fF: [110, 162], fB: [-110, 152], sa: -80, sb: 20 },
  mKneel: { lean: 30, hd: 16, hF: [60, 120], hB: [20, 120], fF: [96, 120], fB: [-60, 140], sa: 100, sb: 110 },
  mFall: { lean: 78, hd: 10, hF: [140, 60], hB: [120, 90], fF: [130, 60], fB: [-20, 90], sa: 30, sb: 60 },
});
// ---------- hit-stops ----------
const NC = [8.3, 8.72, 9.02, 9.3, 9.65, 10.0], TC = [20.4, 20.8, 21.15, 21.5, 21.9, 22.3];
export const INS = 24.6, DUR = 16.0;
export function M(s) { return s < INS ? s : (s < INS + DUR ? 100 + (s - INS) : s - DUR); }
const RV = (v) => INS + (v - 100); // virtual -> real story time
const RC = [101.9, 102.25, 102.55, 102.85, 103.15, 103.45, 103.8], AC = [110.4, 110.7, 111.0, 111.3];
const VH = [...RC.map(c => [c, 3]), [105.2, 6], [106.32, 5], [108.85, 6], ...AC.map(c => [c, 3]), [112.0, 5], [114.0, 8]];
const HOLDS0 = [[0.34, 6], ...NC.map(c => [c, 4]), [10.6, 6], [16.7, 6], ...TC.map(c => [c, 3]), [22.8, 4], [33.4, 10], [33.9, 5]];
export const HOLDS = [...HOLDS0.map(([h, n]) => [h < INS ? h : h + DUR, n]), ...VH.map(([v, n]) => [RV(v), n])].sort((a, b) => a[0] - b[0]);
export function sOf(t) { let acc = 0; for (const [h, n] of HOLDS) { const tr = h + acc; if (t < tr) return { s: t - acc, hold: null }; if (t < tr + n / 60) return { s: h, hold: h, hAge: t - tr }; acc += n / 60; } return { s: t - acc, hold: null }; }
// ---------- ZORO ----------
const ZK = [
  k(0, 'zReady', -260, null, 1), k(0.28, 'zReady', -262), k(0.34, 'zShock', -330, null, 1, 'oo'), k(1.25, 'zShock', -332), k(1.5, 'zReady', -300, null, 1, 'io'), k(2.2, 'zReady', -300),
  k(3.4, 'zIdle', -470, null, 1, 's'), k(4.85, 'zIdle', -470), k(5.1, 'zReady', -470, null, 1, 'o'), k(7.6, 'zReady', -470),
  k(7.8, 'zCoil', -480, null, 1, 'o'), k(8.05, 'zRun', -400, null, 1, 'i'), k(8.3, 'zCut', -240, null, 1, 'oo'), k(8.4, 'zCut', -246),
  k(8.55, 'zRecoil', -390, null, 1, 'o'), k(8.72, 'zGuard', -380, null, 1, 'oo'), k(8.8, 'zGuard', -383),
  k(8.9, 'zCoil', -360, null, 1, 'o'), k(9.02, 'zLow', -240, null, 1, 'oo'), k(9.1, 'zLow', -246),
  k(9.18, 'zGuard', -290, null, 1, 'o'), k(9.3, 'zGuard', -310, null, 1, 'oo'), k(9.36, 'zGuard', -316),
  k(9.5, 'zCoil', -330, null, 1, 'o'), k(9.65, 'zCut', -230, null, 1, 'oo'), k(9.72, 'zCut', -234),
  k(9.85, 'zRecoil', -300, null, 1, 'o'), k(10.0, 'zLow', -220, null, 1, 'oo'), k(10.08, 'zLow', -226),
  k(10.35, 'zGuard', -280, null, 1, 'o'), k(10.6, 'zHit', -330, null, 1, 'oo'), k(10.95, 'zHeld', -640, null, 1, 'o'), k(12.4, 'zHeld', -640), k(12.8, 'zReady', -620, null, 1, 'io'),
  k(13.0, 'zGuard', -620, null, 1, 'o'), k(14.15, 'zGuard', -624), k(14.3, 'zCoil', -630, null, 1, 'o'), k(14.45, 'zCut', -560, null, 1, 'oo'), k(15.0, 'zReady', -600, null, 1, 'io'),
  k(15.2, 'zCoil', -620, null, 1, 'o'),
];
for (let i = 0, t = 15.45; t < 16.7; i++, t += 0.06) ZK.push(k(t, 'zSpin', lerp(-600, -60, (t - 15.45) / 1.25), null, i % 2 ? -1 : 1, 's'));
ZK.push(k(16.7, 'zCut', -60, null, 1, 's'), k(16.85, 'zCut', -62), k(17.1, 'zLow', 40, null, 1, 'o'), k(18.0, 'zReady', 80, null, 1, 'io'), k(20.0, 'zReady', 80));
// niten exchange: Zoro is driven back
TC.forEach((c, i) => { const x = 80 - (i + 1) * 70; ZK.push(k(c - 0.12, i % 2 ? 'zCoil' : 'zRecoil', x + 30, null, 1, 'o'), k(c, i % 2 ? 'zGuard' : 'zCut', x, null, 1, 'oo'), k(c + 0.06, i % 2 ? 'zGuard' : 'zCut', x - 4)); });
ZK.push(k(22.55, 'zRecoil', -380, null, 1, 'o'), k(22.8, 'zHit', -420, null, 1, 'oo'), k(23.2, 'zCrouch', -520, null, 1, 'o'), k(24.4, 'zCrouch', -524),
  k(24.8, 'zKOH', -500, null, 1, 'io'), k(31.0, 'zKOH', -504), k(31.3, 'zCrouch', -430, null, 1, 'io'), k(33.22, 'zCrouch', -434), k(33.4, 'zPass', 430, null, 1, 'oo'), k(35.6, 'zPass', 440, null, 1, 'l'),
  k(36.2, 'zIdle', 440, null, 1, 'io'), k(37.2, 'zLook', 440, null, -1, 'io'), k(37.8, 'zLook', 440, null, 1, 'io'), k(38.0, 'zWalkA', 470, null, 1, 'io'));
for (let i = 1, t = 38.3; t <= 40.6; i++, t += 0.3) ZK.push(k(t, i % 2 ? 'zWalkB' : 'zWalkA', 470 + (t - 38.0) * 260, null, 1, 'io'));
ZK.push(k(41.0, 'zIdle', 0, null, 1, 's'), k(41.8, 'zIdle', 0), k(42.2, 'zPhone', 0, null, 1, 'o'), k(48.0, 'zPhone', 0), k(48.25, 'zTap', 10, null, 1, 'oo'), k(48.6, 'zTap', 10), k(49.0, 'zPhone', 0, null, 1, 'io'), k(END, 'zPhone', 0));
// ===== ROUND 2 (virtual 100..116) =====
ZK.push(k(100.0, 'zCrouch', -515, null, 1), k(100.9, 'zReady', -500, null, 1, 'io'), k(101.45, 'zCoil', -510, null, 1, 'o'), k(101.65, 'zRun', -420, null, 1, 'i'));
const ZRC = ['zCut', 'zLow', 'zCut', 'zSpin', 'zLow', 'zCut', 'zCut'];
RC.forEach((c, i) => { const x = -300 + i * 60; ZK.push(k(c - 0.12, i % 2 ? 'zCoil' : 'zRecoil', x - 40, null, 1, 'o'), k(c, ZRC[i], x, null, 1, 'oo'), k(c + 0.06, ZRC[i], x - 4)); });
ZK.push(k(104.05, 'zRecoil', 0, null, 1, 'o'), k(104.4, 'zCoil', 0, null, 1, 'io'), k(104.95, 'zCoil', -4), k(105.05, 'zRun', 150, null, 1, 'i'), k(105.2, 'zPass', 380, null, 1, 'oo'), k(105.4, 'zCut', 400, null, 1, 'o'),
  k(105.9, 'zReady', 410, null, 1, 'io'), k(106.2, 'zGuard', 410, null, 1, 'o'), k(106.32, 'zHit', 380, null, 1, 'oo'), k(106.6, 'zHeld', 180, null, 1, 'o'), k(107.1, 'zReady', 180, null, 1, 'io'), k(108.0, 'zReady', 180),
  k(108.15, 'zCoil', 180, null, 1, 'o'), k(108.5, 'zCut', 240, null, 1, 'oo'), k(109.3, 'zCut', 242), k(109.6, 'zReady', 240, null, 1, 'io'),
  k(109.95, 'zCrouch', 240, null, 1, 'o'), k(110.3, 'zSpin', 420, -700, 1, 'o'),
  k(110.4, 'zCut', 420, -720, 1, 'oo'), k(110.7, 'zSpin', 440, -800, 1, 'oo'), k(111.0, 'zCut', 430, -780, 1, 'oo'), k(111.3, 'zLow', 450, -700, 1, 'oo'), k(111.7, 'zCrouch', 380, null, 1, 'i'),
  k(112.0, 'zCut', 400, null, 1, 'oo'), k(112.5, 'zCut', 420, null, 1, 'io'), k(113.0, 'zCut', 380, null, 1, 'io'), k(113.5, 'zCut', 416, null, 1, 'io'), k(113.95, 'zCut', 400, null, 1, 'io'),
  k(114.15, 'zHit', 200, null, 1, 'oo'), k(114.55, 'zHit', -300, null, 1, 'o'), k(114.85, 'zCrouch', -500, null, 1, 'o'), k(116.0, 'zCrouch', -520));
const ZOR = prep(ZK);
// ---------- MUSASHI ----------
const MK = [
  k(0, 'mCalm', 200, null, -1), k(0.12, 'mChopW', 210, null, -1, 'o'), k(0.3, 'mChop', 150, null, -1, 'oo'), k(1.2, 'mChop', 152), k(1.5, 'mCalm', 170, null, -1, 'io'), k(2.2, 'mCalm', 170),
  k(3.4, 'mCalm', 470, null, -1, 's'), k(6.0, 'mCalm', 470), k(6.3, 'mGuard', 470, null, -1, 'o'), k(8.05, 'mGuard', 470),
  k(8.22, 'mGuard', 510, null, -1, 'o'), k(8.3, 'mGuard', 490, null, -1, 'oo'), k(8.4, 'mGuard', 496),
  k(8.55, 'mRaise', 460, null, -1, 'o'), k(8.72, 'mDown', 380, null, -1, 'oo'), k(8.8, 'mDown', 384),
  k(8.92, 'mCalm', 402, null, -1, 'io'), k(9.02, 'mGuardLow', 412, null, -1, 'oo'), k(9.1, 'mGuardLow', 414),
  k(9.18, 'mRaise', 380, null, -1, 'o'), k(9.3, 'mDown', 340, null, -1, 'oo'), k(9.36, 'mDown', 343),
  k(9.5, 'mGuard', 420, null, -1, 'o'), k(9.65, 'mGuard', 400, null, -1, 'oo'), k(9.72, 'mGuard', 404),
  k(9.85, 'mRaise', 380, null, -1, 'o'), k(10.0, 'mGuardLow', 360, null, -1, 'oo'), k(10.08, 'mGuardLow', 362),
  k(10.4, 'mCrouch', 380, null, -1, 'o'), k(10.6, 'mThrust', 40, null, -1, 'oo'), k(10.9, 'mThrust', 36), k(11.4, 'mCalm', 280, null, -1, 'io'), k(12.6, 'mCalm', 280),
  k(12.85, 'mGuardLow', 280, null, -1, 'o'), k(14.6, 'mGuardLow', 280), k(15.0, 'mGuard', 360, null, -1, 'o'), k(16.7, 'mGuard', 360),
  k(17.3, 'mSkid', 720, null, -1, 'o'), k(18.0, 'mCalm', 720, null, -1, 'io'), k(18.5, 'mDraw2', 720, null, -1, 'o'), k(19.2, 'mTwo', 720, null, -1, 'oo'), k(20.0, 'mTwo', 710),
];
TC.forEach((c, i) => { const x = 700 - (i + 1) * 70; MK.push(k(c - 0.1, 'mTwo', x + 20, null, -1, 'o'), k(c, i % 2 ? 'mTwoB' : 'mTwoA', x, null, -1, 'oo'), k(c + 0.06, i % 2 ? 'mTwoB' : 'mTwoA', x + 3)); });
MK.push(k(22.6, 'mTwo', 300, null, -1, 'o'), k(22.8, 'mTwoA', 40, null, -1, 'oo'), k(23.3, 'mTwo', 420, null, -1, 'io'), k(31.0, 'mTwo', 424), k(31.3, 'mCrouch', 430, null, -1, 'io'), k(33.22, 'mCrouch', 434),
  k(33.4, 'mPass', -430, null, -1, 'oo'), k(34.2, 'mPass', -436, null, -1, 'l'), k(34.9, ['mKneel', {}], -440, -300, -1, 'io'), k(35.3, 'mKneel', -440, -300), k(35.9, 'mFall', -470, -150, -1, 'i'), k(END, 'mFall', -470, -150));
MK.push(k(100.0, 'mTwo', 420, null, -1), k(101.6, 'mTwo', 420), k(101.75, 'mTwo', 380, null, -1, 'o'));
const MRC = ['mTwoA', 'mGuardLow', 'mTwoB', 'mGuard', 'mGuardLow', 'mTwoA', 'mGuard'];
RC.forEach((c, i) => { const x = 340 + i * 60; MK.push(k(c - 0.1, 'mTwo', x + 20, null, -1, 'o'), k(c, MRC[i], x, null, -1, 'oo'), k(c + 0.06, MRC[i], x + 3)); });
MK.push(k(104.1, 'mSkid', 1000, null, -1, 'o'), k(104.6, 'mTwo', 1000, null, -1, 'io'), k(105.0, 'mGuard', 1020, null, -1, 'o'), k(105.2, 'mGuard', 1020), k(105.55, 'mSkid', 1250, null, -1, 'o'),
  k(105.95, 'mCrouch', 1240, null, -1, 'io'), k(106.3, 'mThrust', 1050, null, -1, 'oo'), k(106.6, 'mThrust', 1046), k(107.0, 'mTwo', 1050, null, -1, 'io'), k(108.6, 'mTwo', 1050),
  k(108.85, 'mTwoA', 1040, null, -1, 'oo'), k(109.5, 'mTwoA', 1036), k(109.95, 'mCrouch', 1050, null, -1, 'io'), k(110.3, 'mTwo', 1040, -700, -1, 'o'),
  k(110.4, 'mTwoA', 1040, -720, -1, 'oo'), k(110.7, 'mTwoB', 1060, -800, -1, 'oo'), k(111.0, 'mTwoA', 1050, -780, -1, 'oo'), k(111.3, 'mDown', 1070, -700, -1, 'oo'), k(111.7, 'mCrouch', 1000, null, -1, 'i'),
  k(112.0, 'mTwoA', 1020, null, -1, 'oo'), k(112.5, 'mTwoA', 1040, null, -1, 'io'), k(113.0, 'mTwoA', 1000, null, -1, 'io'), k(113.5, 'mTwoA', 1036, null, -1, 'io'), k(113.95, 'mTwoA', 1020, null, -1, 'io'),
  k(114.3, 'mSkid', 1250, null, -1, 'o'), k(115.0, 'mTwo', 1000, null, -1, 'io'), k(115.9, 'mTwo', 430, null, -1, 'io'), k(116.0, 'mTwo', 424));
const MUS = prep(MK);
const MX = [[0, 'calm'], [0.3, 'grin'], [3.4, 'calm'], [8.3, 'grin'], [11.4, 'calm'], [12.85, 'grin'], [18.5, 'calm'], [20.4, 'grin'], [29.4, 'grin'], [34.6, 'hurt']];
const ZXP = [[0, 'calm'], [0.34, 'shock'], [1.25, 'calm']];
function stateAt(s, t) {
  const VS = s >= 100, sp = VS ? 24.4 : s;
  const Z = sampleK(ZOR, s), M = sampleK(MUS, s);
  const g = (a, b) => clamp(1 - Math.abs(s - a) / b, 0, 1);
  const koh = VS ? 0 : clamp((s - 26.2) / 1.2, 0, 1) * (s < 36.5 ? 1 : 0);
  let armOff = null; if (s > 0.34 && s < 1.25) { const u = (s - 0.34) / 0.91; armOff = { d: [-30 - 170 * u, -60 - 420 * u + 640 * u * u], a: -3.6 * u }; }
  const Jz = rig(Z, { P: Z.P, vx: Z.v[0], wave: 1, expr: VS ? (s > 106.32 && s < 106.9 ? 'shock' : 'calm') : step(ZXP, s, 'calm'), armOff, koh, sheathed: s >= 36.2 && s < 41, noMouth: (s >= 3.4 && s < 4.95),
    eyeGlint: Math.max(g(4.95, 0.2), g(14.25, 0.2), g(26.8, 0.4), g(32.3, 0.3), g(44.0, 0.25)), glintM: g(5.05, 0.18), glintA: Math.max(g(7.4, 0.12), g(47.6, 0.15)) });
  const Jm = rig(M, { P: M.P, vx: M.v[0], expr: VS ? (s > 113.6 && s < 114.4 ? 'calm' : 'grin') : step(MX, s, 'calm'), noSword: (s < 2.2) || (s >= 3.4 && s < 6.15), two: s >= 18.85, blen: (s >= 33.9 && !VS) ? 0.42 : 1,
    eyeGlint: Math.max(g(0.15, 0.15), g(12.95, 0.2), g(29.8, 0.25), g(32.3, 0.3)), glintA: g(6.3, 0.18) });
  return { Z, M, Jz, Jm, koh };
}
// ---------- camera: x may be 'zh' / 'mh' (head + offset), 'mid' (between hips) ----------
const CAM = [
  [0, 'mid', -700, 1.05], [0.34, 'mid', -700, 1.12, 'l'], [1.25, 'mid', -700, 1.2, 'l'], [1.25, 'zh', 120, 2.0, 's'], [2.2, 'zh', 120, 2.15, 'l'],
  [3.4, 0, -560, 0.5, 's'], [4.6, 0, -560, 0.54, 'l'], [4.6, 'zh', 90, 2.4, 's'], [5.7, 'zh', 90, 2.6, 'l'], [5.7, 'mh', 140, 2.0, 's'], [6.6, 'mh', 140, 2.25, 'l'],
  [6.6, 0, -330, 0.62, 's'], [7.75, 0, -400, 0.66, 'l'],
  [7.75, 'mid', -560, 0.62, 's'], [8.05, 'mid', -600, 0.72, 'l'], [8.3, 'mid', -650, 1.05, 'oo'], [8.42, 'mid', -650, 1.1, 'l'],
  [8.42, 'mid', -620, 0.8, 's'], [8.72, 'mid', -700, 1.02, 'oo'], [8.85, 'mid', -520, 0.86, 's'], [9.02, 'mid', -540, 1.0, 'oo'], [9.1, 'mid', -660, 0.9, 's'], [9.3, 'mid', -700, 1.14, 'oo'],
  [9.4, 'mid', -600, 0.8, 's'], [9.65, 'mid', -640, 1.05, 'oo'], [9.75, 'mid', -520, 0.85, 's'], [10.0, 'mid', -560, 1.05, 'oo'], [10.1, 'mid', -600, 0.75, 's'], [10.6, 'mid', -640, 0.95, 'o'],
  [10.75, -520, -600, 0.62, 's'], [11.4, -480, -600, 0.6, 'l'], [11.4, 'zh', 160, 1.9, 's'], [12.6, 'zh', 160, 2.05, 'l'],
  [12.6, 'mh', 140, 2.2, 's'], [13.05, 'mh', 140, 2.4, 'l'], [13.05, 'zh', 280, 1.3, 's'], [14.1, 'zh', 280, 1.45, 'l'], [14.1, 'zh', 60, 2.6, 's'], [14.35, 'zh', 60, 2.7, 'l'],
  [14.35, 'mid', -600, 0.6, 's'], [15.0, 'mid', -600, 0.62, 'l'], [15.4, -350, -680, 0.5, 's'], [16.7, 100, -640, 0.62, 'l'], [16.7, 'mid', -640, 0.9, 's'], [17.3, 'mid', -600, 0.7, 'o'],
  [17.6, 'mh', 160, 1.9, 's'], [18.5, 'mh', 160, 2.0, 'l'], [18.5, 'mh', 330, 1.05, 's'], [19.4, 'mh', 330, 1.15, 'l'],
  [19.4, 'mid', -600, 0.68, 's'], [20.4, 'mid', -680, 1.0, 'oo'], [20.5, 'mid', -560, 0.8, 's'], [20.8, 'mid', -620, 1.0, 'oo'], [20.9, 'mid', -700, 0.85, 's'], [21.15, 'mid', -700, 1.08, 'oo'],
  [21.25, 'mid', -560, 0.85, 's'], [21.5, 'mid', -600, 1.05, 'oo'], [21.6, 'mid', -680, 0.8, 's'], [21.9, 'mid', -680, 1.0, 'oo'], [22.0, 'mid', -560, 0.85, 's'], [22.3, 'mid', -600, 1.1, 'oo'],
  [22.4, 'mid', -620, 0.75, 's'], [22.8, 'mid', -640, 0.95, 'o'], [23.0, 'mid', -580, 0.6, 's'], [24.6, 'mid', -600, 0.56, 'l'],
  [24.6, 'zh', 640, 1.2, 's'], [25.9, 'zh', 560, 1.3, 'l'], [25.9, 'zh', 70, 2.4, 's'], [27.3, 'zh', 70, 2.75, 'l'],
  [27.3, 'mid', -700, 0.48, 's'], [29.4, 'mid', -720, 0.52, 'l'], [29.4, 'mh', 120, 2.3, 's'], [30.6, 'mh', 120, 2.5, 'l'],
  [30.6, 'mid', -560, 0.62, 's'], [31.6, 'mid', -560, 0.66, 'l'], [32.4, 0, -470, 0.56, 's'], [33.4, 0, -500, 0.6, 'oo'], [36.0, 0, -540, 0.66, 'l'],
  [36.0, 'zh', 150, 1.8, 's'], [37.1, 'zh', 150, 1.9, 'l'], [37.1, 450, -560, 0.62, 's'], [41.0, 700, -560, 0.6, 'l'],
  [41.0, 60, -650, 1.05, 's'], [42.2, 190, -820, 1.18, 'io'], [END, 200, -830, 1.28, 'l'],
  [100, 'zh', 100, 2.2, 's'], [101.3, 'zh', 100, 2.45, 'l'], [101.3, 'mid', -560, 0.62, 's'], [101.6, 'mid', -600, 0.7, 'l'],
  ...RC.flatMap((c, i) => [[c - 0.13, 'mid', i % 2 ? -560 : -680, 0.8, 's'], [c, 'mid', i % 2 ? -600 : -700, 1.06, 'oo']]),
  [103.95, 'mid', -600, 0.62, 's'], [104.3, 'mid', -600, 0.6, 'l'], [104.3, 'zh', 70, 2.5, 's'], [104.95, 'zh', 70, 2.75, 'l'],
  [104.95, 'mid', -600, 0.6, 's'], [105.2, 'mid', -640, 0.95, 'oo'], [105.6, 'mid', -600, 0.7, 'o'], [105.9, 'mh', 140, 1.9, 's'], [106.15, 'mh', 140, 2.0, 'l'],
  [106.15, 'mid', -600, 0.75, 's'], [106.35, 'mid', -640, 1.0, 'oo'], [106.9, 'mid', -600, 0.8, 'o'], [106.9, 'zh', 90, 2.3, 's'], [108.05, 'zh', 90, 2.6, 'l'],
  [108.05, 'mid', -650, 0.52, 's'], [108.85, 'mid', -650, 0.6, 'l'], [108.85, 'mh', 200, 1.4, 's'], [109.9, 'mh', 180, 1.6, 'l'],
  [109.9, 'mid', -650, 0.55, 's'], [110.3, 'mid', -950, 0.62, 'o'], [110.4, 'mid', -950, 0.85, 'oo'], [110.55, 'mid', -1000, 0.7, 's'], [110.7, 'mid', -1000, 0.9, 'oo'],
  [110.85, 'mid', -950, 0.7, 's'], [111.0, 'mid', -950, 0.9, 'oo'], [111.15, 'mid', -900, 0.7, 's'], [111.3, 'mid', -900, 0.92, 'oo'], [111.7, 'mid', -600, 0.62, 'o'],
  [112.0, 'mid', -640, 1.0, 's'], [113.9, 'mid', -700, 1.6, 'l'], [114.0, 'mid', -600, 0.62, 's'], [114.6, 'mid', -600, 0.55, 'o'], [114.6, 'zh', 140, 2.0, 's'], [116.0, 'zh', 140, 2.15, 'l'],
];
function camPt(e, st) {
  if (e[1] === 'zh') return { x: st.Jz.head[0] + 40 * st.Jz.fc, y: st.Jz.head[1] + e[2], z: e[3] };
  if (e[1] === 'mh') return { x: st.Jm.head[0] + 40 * st.Jm.fc, y: st.Jm.head[1] + e[2], z: e[3] };
  if (e[1] === 'mid') return { x: (st.Jz.hip[0] + st.Jm.hip[0]) / 2, y: e[2], z: e[3] };
  return { x: e[1], y: e[2], z: e[3] };
}
function camAt(s, st) {
  let i = 0; while (i + 1 < CAM.length && CAM[i + 1][0] <= s) i++;
  const a = camPt(CAM[i], st), b0 = CAM[i + 1]; if (!b0 || b0[4] === 's' || b0[0] === CAM[i][0]) return a;
  const b = camPt(b0, st); const u = EASE[b0[4] || 'io'](clamp((s - CAM[i][0]) / (b0[0] - CAM[i][0]), 0, 1));
  return { x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u), z: lerp(a.z, b.z, u) };
}
const SHAKES = [[0.34, 30, 6], ...NC.map(c => [c, 28, 6]), [10.6, 40, 5], [16.7, 55, 4], ...TC.map(c => [c, 24, 7]), [22.8, 30, 6], [26.4, 14, 1.2], [33.4, 60, 3], [33.9, 50, 3.5], [48.25, 12, 8], ...RC.map(c => [c, 26, 7]), [105.2, 50, 4], [106.32, 34, 6], [108.85, 50, 4], ...AC.map(c => [c, 26, 7]), [112.0, 30, 5], [114.0, 60, 3.5]];
function shakeAt(s, t) { let a = 0; for (const [s0, A, d] of SHAKES) if (s >= s0) a += A * Math.exp(-(s - s0) * d); if (s > 15.45 && s < 16.7) a += 8; if (s > 26.4 && s < 31) a += 5; if (s > 112 && s < 114) a += 6; return [noise1(t * 37) * a, noise1(t * 41 + 9) * a]; }
// ---------- blades + clash points ----------
function blades(st) { const { A, B } = zoroBlades(st.Jz); const o = { zA: bladeLine(st.Jz.haN, A, 300), zB: bladeLine(st.Jz.haF, B, 300), m: bladeLine(st.Jm.haN, musashiBlade(st.Jm), 330 * (st.Jm.blen || 1)) };
  if (st.Jm.two) o.m2 = bladeLine(st.Jm.haF, dirOf(st.Jm.fc, st.Jm.P.sb), 300 * (st.Jm.blen || 1)); return o; }
function segClosest(a0, a1, b0, b1) { let best = [1e9, a0, b0]; for (let i = 0; i <= 20; i++) { const p = mix(a0, a1, i / 20); for (let j = 0; j <= 20; j++) { const q = mix(b0, b1, j / 20); const d = len(sub(p, q)); if (d < best[0]) best = [d, p, q]; } } return [best[0], mix(best[1], best[2], 0.5)]; }
const CL = [...NC, 16.7, ...TC, ...RC, 105.2, 106.32, 108.85, ...AC, 112.0, 114.0];
const BIG = { 16.7: 1.6, 105.2: 1.6, 108.85: 1.5, 114.0: 1.7, 112.0: 1.2 };
let CLP = [];
export function init() {
  initBG();
  CLP = CL.map(c => { const st = stateAt(c, 0); const b = blades(st); let best = [1e9, null];
    for (const z of [b.zA, b.zB]) for (const m of [b.m, b.m2]) { if (!m) continue; const r = segClosest(...z, ...m); if (r[0] < best[0]) best = r; } return best[1]; });
}
// ---------- lights ----------
const LZ = { key: norm([-0.75, -0.66]), keyC: 'rgba(255,140,70,.95)', rimB: norm([0.95, -0.3]), rimBC: 'rgba(150,200,255,.85)', shadeK: 0.6 };
const LZK = { key: norm([-0.3, 0.9]), keyC: 'rgba(255,40,30,1)', rimB: norm([0.95, -0.3]), rimBC: 'rgba(255,90,60,.9)', shadeK: 0.66 };
const LM = { key: norm([0.8, -0.6]), keyC: 'rgba(190,215,255,.85)', rimB: norm([-0.95, -0.25]), rimBC: 'rgba(255,130,70,.9)', shadeK: 0.62 };
// ---------- background ----------
function bg(ctx, cam, s, t, dark) {
  const z = cam.z, gY = 1100 - cam.y * z, hz = 1100 - cam.y * z * 0.5 - 150;
  ctx.fillStyle = lg(ctx, 0, hz - 2000, 0, hz, [[0, '#0b0717'], [0.45, '#2c0f30'], [0.78, '#8c2742'], [0.93, '#e06045'], [1, '#ffb070']]); ctx.fillRect(0, 0, W, H);
  const R = rng(5); for (let i = 0; i < 90; i++) { const x = R() * W, y = hz - 1950 + R() * 1100; ctx.fillStyle = `rgba(255,240,230,${0.2 + R() * 0.5 * (0.6 + 0.4 * Math.sin(t * 2 + i))})`; ctx.fillRect(x, y, 2, 2); }
  const mx = 770 - cam.x * 0.04, my = hz - 980, mr = 230;
  glow(ctx, mx, my, mr * 3.2, '255,190,150', 0.45); ctx.fillStyle = rg(ctx, mx - 60, my - 70, 20, mr, [[0, '#fff4e6'], [0.7, '#ffd9c0'], [1, '#f4b89a']]); ctx.beginPath(); ctx.arc(mx, my, mr, 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgba(200,120,110,.18)'; for (const [a, b, c] of [[-60, 30, 50], [50, -60, 34], [20, 90, 24], [-90, -70, 20]]) { ctx.beginPath(); ctx.arc(mx + a, my + b, c, 0, TAU); ctx.fill(); }
  if (s >= 33.9 && s < 100) { // the moon got cut too
    const a = clamp((s - 33.9) / 0.3, 0, 1), off = EASE.io(clamp((s - 34.4) / 2, 0, 1)) * 26;
    ctx.save(); ctx.beginPath(); ctx.moveTo(mx - mr * 1.3, my + 70); ctx.lineTo(mx + mr * 1.3, my - 40); ctx.lineTo(mx + mr * 1.3, my - mr * 1.4); ctx.lineTo(mx - mr * 1.3, my - mr * 1.4); ctx.closePath(); ctx.clip();
    ctx.translate(-off, -off * 0.4); ctx.fillStyle = rg(ctx, mx - 60, my - 70, 20, mr, [[0, '#fff4e6'], [0.7, '#ffd9c0'], [1, '#f4b89a']]); ctx.beginPath(); ctx.arc(mx, my, mr, 0, TAU); ctx.fill(); ctx.restore();
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(255,200,170,${a})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(mx - mr * 1.25, my + 68); ctx.lineTo(mx + mr * 1.25, my - 38); ctx.stroke(); ctx.restore(); }
  for (let i = 0; i < 5; i++) { const y = hz - 1250 + i * 160 + Math.sin(i * 3) * 40, x = ((i * 523 + t * (18 + i * 6)) % 1900) - 400 - cam.x * 0.05;
    ctx.fillStyle = lg(ctx, 0, y - 30, 0, y + 30, [[0, 'rgba(40,14,40,0)'], [0.5, `rgba(40,14,40,${0.55 - i * 0.06})`], [1, 'rgba(40,14,40,0)']]); ctx.beginPath(); ctx.ellipse(x, y, 520, 26, 0, 0, TAU); ctx.fill(); }
  const layers = [[0.06, '#5a1f40', 380, 11], [0.16, '#3a1430', 300, 23], [0.32, '#200b1f', 220, 37]];
  for (const [p, col, hgt, seed] of layers) { const sc = Math.sqrt(z); ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-10, H + 10);
    for (let x = -10; x <= W + 20; x += 18) { const wx = (x - 540) / sc + cam.x * p * 3; const h = (noise1(wx * 0.004 + seed) * 0.6 + noise1(wx * 0.013 + seed * 2) * 0.3 + 0.6) * hgt * sc; ctx.lineTo(x, hz - h); }
    ctx.lineTo(W + 20, H + 10); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(255,140,90,.25)'; ctx.lineWidth = 2; ctx.stroke(); }
  ctx.fillStyle = lg(ctx, 0, hz, 0, gY, [[0, '#2a1022'], [1, '#160912']]); ctx.fillRect(0, hz, W, Math.max(0, gY - hz));
  ctx.fillStyle = lg(ctx, 0, gY, 0, H, [[0, '#120810'], [1, '#050306']]); if (gY < H) ctx.fillRect(0, gY, W, H - gY);
  ctx.fillStyle = lg(ctx, 0, hz - 80, 0, hz + 120, [[0, 'rgba(255,150,110,0)'], [0.5, 'rgba(255,150,110,.18)'], [1, 'rgba(255,150,110,0)']]); ctx.fillRect(0, hz - 80, W, 200);
  if (dark > 0) { ctx.fillStyle = `rgba(20,0,4,${0.62 * dark})`; ctx.fillRect(0, 0, W, H); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = lg(ctx, 0, gY - 400, 0, gY, [[0, 'rgba(255,20,10,0)'], [1, `rgba(255,30,10,${0.25 * dark})`]]); ctx.fillRect(0, gY - 400, W, 400); ctx.restore(); }
}
// blood: ballistic drops from wounds, landing as stains on grass tips
const BLEEDS = [[10.6, 'z', 1], [22.8, 'z', 0.6], [33.9, 'm', 1.6], [106.32, 'z', 0.7]];
let STAINS = null;
function bloodDrops(st, s) { const out = [];
  for (const [s0, who, k] of BLEEDS) { if ((s >= 100) !== (s0 >= 100) && s0 > 30) continue; const age = s - s0; if (age < 0) continue; const J0 = stateAt(s0 + 0.02, 0)[who === 'z' ? 'Jz' : 'Jm']; const src = mix(J0.hip, J0.neck, 0.7); const R = rng(Math.floor(s0 * 100));
    const dir = who === 'z' ? -1 : (J0.fc || 1);
    for (let i = 0; i < 55 * k; i++) { const vx = (R() * 0.9 + 0.1) * 900 * dir * (R() < 0.25 ? -0.4 : 1), vy = -300 - R() * 700, g = 2400, sz = 6 + R() * 10 * k;
      const tl = (-vy + Math.sqrt(vy * vy + 2 * g * -src[1])) / g; const tt = Math.min(age, tl);
      out.push({ x: src[0] + vx * tt, y: src[1] + vy * tt + 0.5 * g * tt * tt, vx, vy: vy + g * tt, sz, landed: age >= tl }); } }
  return out; }
function drawBlood(ctx, drops) { ctx.save(); for (const d of drops) { if (d.landed) continue; const sp = Math.hypot(d.vx, d.vy) || 1;
  ctx.strokeStyle = '#7a0608'; ctx.lineCap = 'round'; ctx.lineWidth = d.sz; ctx.beginPath(); ctx.moveTo(d.x, d.y); ctx.lineTo(d.x - d.vx / sp * d.sz * 3, d.y - d.vy / sp * d.sz * 3); ctx.stroke();
  ctx.fillStyle = '#c0141a'; ctx.beginPath(); ctx.arc(d.x, d.y, d.sz * 0.55, 0, TAU); ctx.fill(); } ctx.restore(); }
function grass(ctx, cam, s, t, fg = false, st = null) {
  const z = cam.z; const x0 = cam.x - 560 / z - 60, x1 = cam.x + 560 / z + 60; const stp = fg ? 34 : 12; if ((x1 - x0) / stp > 420) return;
  const feet = st && !fg ? [st.Jz.ftN, st.Jz.ftF, st.Jm.ftN, st.Jm.ftF].filter(f => f && f[1] > -40) : [];
  const stains = (!fg && st) ? bloodDrops(st, s).filter(d => d.landed) : [];
  ctx.lineCap = 'round';
  for (let x = Math.floor(x0 / stp) * stp; x < x1; x += stp) {
    const hsh = hash(x * 0.37 + (fg ? 9 : 0)); const h = (fg ? 230 : 60) + hsh * (fg ? 160 : 80);
    // wind: layered gust field that travels left->right
    let sway = Math.sin(t * 2.4 + x * 0.011) * 0.14 + noise1(t * 0.9 - x * 0.0025) * 0.28 + noise1(t * 3.1 + x * 0.02) * 0.06;
    CLP.forEach((p, i) => { const age = s - CL[i]; if (age > 0 && age < 0.9 && p) sway += Math.sign(x - p[0]) * 0.8 * Math.exp(-age * 4.5) * Math.exp(-Math.abs(x - p[0]) / 650) * Math.cos(age * 18) ; });
    if (s > 15.4 && s < 17.5) { const cx = st ? st.Jz.hip[0] : 0; sway += 0.7 * Math.sign(x - cx) * Math.exp(-Math.abs(x - cx) / 420); }
    if (st && st.koh > 0) sway += 0.35 * st.koh * Math.sign(x - st.Jz.hip[0]) * Math.exp(-Math.abs(x - st.Jz.hip[0]) / 700) * (0.6 + 0.4 * Math.sin(t * 9 + x));
    if (s > 33.4) sway += 0.25 * Math.exp(-(s - 33.4) * 2) + (s > 33.9 ? 0.9 * Math.exp(-(s - 33.9) * 2.2) : 0);
    // crushed under feet: flatten + splay away from the foot
    let crush = 0, cdir = 0; for (const f of feet) { const d = x - f[0]; const k = Math.exp(-(d * d) / (2 * 55 * 55)) * clamp((40 + f[1]) / 40, 0, 1); if (k > crush) { crush = k; cdir = Math.sign(d) || 1; } }
    const y0 = fg ? 120 : 0; const cut = !fg && s >= 33.9 && s < 41 && Math.abs(x) < 470;
    let hh = (cut ? h * 0.35 : h) * (1 - 0.7 * crush); sway = sway * (1 - crush) + cdir * 1.25 * crush;
    const tip = [x + sway * hh, y0 - hh * Math.cos(Math.min(1.3, Math.abs(sway) * 0.6))];
    ctx.strokeStyle = fg ? '#05020a' : (hsh > 0.5 ? '#1d0c18' : '#2a1220'); ctx.lineWidth = fg ? 9 : 4.5;
    ctx.beginPath(); ctx.moveTo(x, y0 + 4); ctx.quadraticCurveTo(x + sway * hh * 0.3, y0 - hh * 0.6, tip[0], tip[1]); ctx.stroke();
    if (!fg) { ctx.strokeStyle = 'rgba(255,140,80,.35)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(tip[0] - 1, tip[1] + 2); ctx.lineTo(tip[0] - 1 - sway * 10, tip[1] + 18); ctx.stroke();
      // blood stains that landed on this blade
      for (const d of stains) if (Math.abs(d.x - x) < stp * 0.6) { ctx.fillStyle = 'rgba(170,10,16,.95)'; ctx.beginPath(); ctx.arc(lerp(x, tip[0], 0.75), lerp(y0, tip[1], 0.75), d.sz * 0.6, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.arc(x + (d.x - x) * 0.3, -2, d.sz * 0.9, 0, TAU); ctx.fill(); } }
    if (cut) { const age = s - 33.9, sd = hash(x * 1.3); const px = tip[0] + (sd - 0.5) * 300 * age + 380 * age, py = tip[1] - (500 + sd * 700) * age + 900 * age * age; const a = sd * 9 + age * (6 + sd * 10);
      if (py < 100) { ctx.strokeStyle = '#2a1220'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(px - Math.cos(a) * h * 0.3, py - Math.sin(a) * h * 0.3); ctx.lineTo(px + Math.cos(a) * h * 0.3, py + Math.sin(a) * h * 0.3); ctx.stroke(); } }
  }
}
function petals(ctx, s, t) {
  const R = rng(19); const gust = 1 + (s > 15.4 && s < 17.5 ? 3 : 0) + (s > 33.4 ? 3 * Math.exp(-(s - 33.4) * 2) : 0) + (s > 33.9 ? 4 * Math.exp(-(s - 33.9) * 2) : 0);
  const slow = (s > 31.5 && s < 33.3) ? 0.15 : 1;
  for (let i = 0; i < 46; i++) { const sp = (90 + R() * 160) * gust * slow, y0 = R() * H, x0 = R() * W, ph = R() * TAU, sz = 6 + R() * 9; const tt = s;
    const x = ((x0 + tt * sp + Math.sin(tt + ph) * 40) % (W + 100) + W + 100) % (W + 100) - 50, y = (y0 + tt * 60 * slow + Math.sin(tt * 2 + ph) * 60) % H;
    ctx.save(); ctx.translate(x, y); ctx.rotate(tt * 4 + ph); ctx.scale(1, Math.abs(Math.sin(tt * 5 + ph)) * 0.8 + 0.2); ctx.fillStyle = i % 3 ? 'rgba(255,170,190,.85)' : 'rgba(255,220,200,.9)'; ctx.beginPath(); ctx.ellipse(0, 0, sz, sz * 0.55, 0, 0, TAU); ctx.fill(); ctx.restore(); }
}
function trail(ctx, s, which, rgb) {
  const N = 8, dt = 1 / 110; let prev = null;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i <= N; i++) { const st = stateAt(Math.max(0, s - i * dt), 0); const b = blades(st)[which]; if (!b) { prev = null; continue; }
    if (st.Jz.sheathed && which[0] === 'z') break;
    if (prev) { const mv = len(sub(b[1], prev[1])); const a = clamp((mv - 18) / 90, 0, 1) * (1 - i / (N + 1)) * 0.55; if (a > 0.01 && mv < 700) {
      const P = [mix(prev[0], prev[1], 0.25), prev[1], b[1], mix(b[0], b[1], 0.25)];
      ctx.fillStyle = lg(ctx, P[0][0], P[0][1], P[1][0], P[1][1], [[0, `rgba(${rgb},0)`], [1, `rgba(${rgb},${a})`]]); ctx.beginPath(); ctx.moveTo(...P[0]); for (const p of P.slice(1)) ctx.lineTo(...p); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = `rgba(255,255,255,${a})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(...prev[1]); ctx.lineTo(...b[1]); ctx.stroke(); } }
    prev = b; }
  ctx.restore();
}
function clashFX(ctx, s, t) {
  CLP.forEach((p, i) => { const c = CL[i], age = s - c; if (age < -0.01 || age > 1.0 || !p) return; const [x, y] = p; const big = BIG[c] || 1;
    F.impact(ctx, x, y, age, 0.9 * big, '255,190,120', 50 + i); F.sparks(ctx, x, y, age, 60, 60 + i, '255,220,150', 1500, 1400, big); F.sparks(ctx, x, y, age, 30, 70 + i, '255,255,255', 1100, 900, 0.8);
    F.shock(ctx, [x, y], age, 420 * big, '255,200,150', 1, 0.3, 22);
    if (age < 0.25) { const a = 1 - age / 0.25; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(255,255,255,${a})`; ctx.lineWidth = 6 * a; const L1 = 240 * big * (0.5 + age * 4);
      ctx.beginPath(); ctx.moveTo(x - L1, y); ctx.lineTo(x + L1, y); ctx.moveTo(x, y - L1 * 0.6); ctx.lineTo(x, y + L1 * 0.6); ctx.stroke(); ctx.restore(); } });
}
// red slash on Zoro (real cut at 10.6, nick at 22.8)
function cutMark(ctx, s, Jz) {
  for (const [c, sz] of [[10.6, 1], [22.8, 0.6], [106.32, 0.7]]) { const age = s - c; if (age < 0 || age > 1.2) continue; const a = clamp(1 - age / 1.2, 0, 1); const ch = mix(Jz.hip, Jz.neck, 0.7);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(255,60,40,${a})`; ctx.lineWidth = 10 * sz; ctx.beginPath(); ctx.moveTo(ch[0] - 90 * sz, ch[1] - 80 * sz); ctx.lineTo(ch[0] + 90 * sz, ch[1] + 60 * sz); ctx.stroke();
    ctx.strokeStyle = `rgba(255,240,220,${a})`; ctx.lineWidth = 3; ctx.stroke(); ctx.restore(); }
  if ((s > 10.6 && s < 34) || s >= 100) { const ch = mix(Jz.hip, Jz.neck, 0.7); ctx.save(); ctx.strokeStyle = 'rgba(150,20,20,.85)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(ch[0] - 40, ch[1] - 36); ctx.lineTo(ch[0] + 40, ch[1] + 26); ctx.stroke(); ctx.restore(); }
}
// imaginary cuts: ghost blades and white slash lines that pass through Zoro
function ghostCuts(ctx, s, t, Jz) {
  const evs = [[0.18, 0.34], [13.15, 13.3], [13.45, 13.6], [13.75, 13.92]];
  for (const [a, b] of evs) { if (s < a || s > b + 0.35) continue; const u = clamp((s - a) / (b - a), 0, 1), fade = s > b ? 1 - (s - b) / 0.35 : 1;
    const c = mix(Jz.hip, Jz.neck, 0.6); const ang = -0.6 + hash(a * 7) * 1.2; const d = [Math.cos(ang), Math.sin(ang)]; const L = 700;
    const p0 = sub(c, mul(d, L)), p1 = add(c, mul(d, L)), p = mix(p0, p1, EASE.oo(u));
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(220,235,255,${0.9 * fade})`; ctx.lineWidth = 3 + 14 * fade; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(...p0); ctx.lineTo(...p); ctx.stroke();
    ctx.strokeStyle = `rgba(255,255,255,${fade})`; ctx.lineWidth = 3; ctx.stroke(); glow(ctx, p[0], p[1], 120, '200,225,255', 0.6 * fade);
    // translucent ghost katana riding the slash
    ctx.globalAlpha = 0.35 * fade; ctx.strokeStyle = 'rgba(200,220,255,1)'; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(...sub(p, mul(d, 320))); ctx.lineTo(...p); ctx.stroke(); ctx.restore(); }
}
function tornado(ctx, s, t, Jz) {
  if (s < 15.4 || s > 17.0) return; const a = s < 16.7 ? clamp((s - 15.4) / 0.2, 0, 1) : 1 - (s - 16.7) / 0.3; const c = [Jz.hip[0], 0];
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 26; i++) { const h = 40 + i * 42, r = 140 + i * 22 + Math.sin(t * 6 + i) * 20, ph = t * 22 + i * 0.7;
    ctx.strokeStyle = `rgba(${i % 3 ? '200,255,200' : '255,255,255'},${a * (0.8 - i * 0.02)})`; ctx.lineWidth = 6 - i * 0.15; ctx.beginPath(); ctx.ellipse(c[0], c[1] - h, r, r * 0.22, 0, ph % TAU, ph % TAU + 2.4); ctx.stroke(); }
  ctx.restore();
  F.dust(ctx, [c[0], 0], (s - 15.4) % 0.6, 300 + Math.floor((s - 15.4) / 0.6), 8, 1.4, 0.6);
}
// anime "serious" aura: noise-driven flame silhouette hugging the body, 3 layers + ink + streaks
function auraShape(J, t, scale, seed, lick) {
  const c = mix(J.hip, J.neck, 0.35), P = [], n = 64;
  for (let i = 0; i < n; i++) { const th = i / n * TAU; const up = Math.max(0, -Math.sin(th));
    const base = (175 + 60 * Math.abs(Math.cos(th))) * scale;
    const fl = (noise1(th * 3 + t * 6 + seed) * 0.5 + 0.5) * lick * (0.2 + 0.9 * up * up) * scale;
    const spike = (i % 3 === 0 ? 1 : 0) * up * 150 * scale * (0.6 + 0.4 * noise1(t * 9 + i)) * lick / 200;
    const r = base + fl + spike; P.push([c[0] + Math.cos(th) * r * 0.62, c[1] + Math.sin(th) * r * (Math.sin(th) < 0 ? 1.3 : 0.7)]); }
  return P;
}
function poly(ctx, P) { ctx.beginPath(); P.forEach((p, i) => i ? ctx.lineTo(...p) : ctx.moveTo(...p)); ctx.closePath(); }
function aura(ctx, s, t, J, a, pal) {
  if (a <= 0) return; const [outer, mid, core, ink] = pal; a *= Math.min(1, 1.1 / Math.max(0.3, ctx.getTransform().a));
  ctx.save();
  // ground glow + scorched ring
  ctx.globalCompositeOperation = 'lighter'; glow(ctx, J.hip[0], 0, 420 * a, outer, 0.22 * a); glow(ctx, J.hip[0], J.hip[1] - 120, 380 * a, outer, 0.16 * a);
  ctx.globalCompositeOperation = 'source-over';
  const L1 = auraShape(J, t, 1.2 * (0.9 + 0.1 * a), 1, 200), L2 = auraShape(J, t * 1.3, 0.95, 7, 160), L3 = auraShape(J, t * 1.7, 0.72, 13, 120);
  // ink outline of the outer flame (manga look)
  ctx.globalAlpha = 0.75 * a; ctx.strokeStyle = ink; ctx.lineWidth = 7; ctx.lineJoin = 'round'; poly(ctx, L1); ctx.stroke(); ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'lighter';
  const c = mix(J.hip, J.neck, 0.4);
  for (const [P, col, al] of [[L1, outer, 0.5], [L2, mid, 0.45], [L3, core, 0.4]]) {
    ctx.fillStyle = rg(ctx, c[0], c[1] + 60, 40, 560, [[0, `rgba(${col},${al * a})`], [0.75, `rgba(${col},${al * 0.85 * a})`], [1, `rgba(${col},${al * 0.25 * a})`]]); poly(ctx, P); ctx.fill(); }
  // rising energy streaks
  const R = rng(91);
  for (let i = 0; i < 26; i++) { const ph = (t * (0.9 + R() * 0.9) + R()) % 1, x = J.hip[0] + (R() - 0.5) * 420, y0 = 30 - ph * (600 + R() * 500), Ls = 60 + R() * 120;
    ctx.strokeStyle = `rgba(${i % 3 ? mid : core},${(1 - ph) * 0.8 * a})`; ctx.lineWidth = 3 + R() * 4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x + Math.sin(t * 5 + i) * 10, y0 - Ls); ctx.stroke(); }
  ctx.restore();
}
function kohAura(ctx, s, t, Jz, koh) {
  if (koh <= 0) return;
  // black hell-flames behind
  ctx.save(); for (let i = 0; i < 18; i++) { const ph = (t * 1.6 + i * 0.13) % 1; const x = Jz.hip[0] + (hash(i * 3) - 0.5) * 380 + Math.sin(t * 6 + i) * 20, y = -ph * 640 * koh; const w = 34 * (1 - ph);
    ctx.fillStyle = `rgba(10,0,2,${0.75 * (1 - ph) * koh})`; ctx.beginPath(); ctx.moveTo(x - w, y + w * 1.5); ctx.quadraticCurveTo(x, y - w, x, y - w * 2.6); ctx.quadraticCurveTo(x, y - w, x + w, y + w * 1.5); ctx.closePath(); ctx.fill(); } ctx.restore();
  aura(ctx, s, t, Jz, koh, ['255,20,10', '255,70,30', '255,210,170', '#0a0002']);
  if (s > 26.8 && s < 31) { for (let i = 0; i < 3; i++) { const ph = Math.floor((t * 7 + i * 0.33) % 7); const sd = ph * 13 + i * 7; if (hash(sd) < 0.55) continue; const x0 = Jz.hip[0] + (hash(sd + 1) - 0.5) * 900, y0 = -1400 - hash(sd + 2) * 400;
    ctx.save(); F.bolt(ctx, x0, y0, Jz.hip[0] + (hash(sd + 3) - 0.5) * 200, -200, sd, 5, '255,30,30', '20,0,0', 0.3); ctx.restore(); } }
  F.floatRocks(ctx, [Jz.hip[0], 0], t, koh * (s < 33.3 ? 1 : 0), 12, 16, 520, 1.2);
}
// Musashi's cold, still killing intent (Niten and final standoff)
function musAura(ctx, s, t, Jm) {
  const a = Math.max(clamp((s - 18.6) / 0.6, 0, 1) * clamp((20.3 - s) / 0.4, 0, 1), clamp((s - 29.3) / 0.8, 0, 1) * (s < 33.4 ? 1 : 0)) * 0.85;
  aura(ctx, s, t, Jm, a, ['90,150,255', '170,210,255', '240,250,255', '#02040c']);
}
function bladeShards(ctx, s, Jm) {
  if (s < 33.9 || s > 36) return; const age = s - 33.9;
  [[Jm.haN, 1], [Jm.haF, 2]].forEach(([h, i]) => { const x = h[0] + (i === 1 ? 300 : 200) * age * (Jm.fc), y = h[1] - 700 * age + 1600 * age * age; if (y > 0) return; const a = age * (9 + i * 3);
    const d = [Math.cos(a), Math.sin(a)]; ctx.save(); ctx.strokeStyle = '#05060c'; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(...sub([x, y], mul(d, 95))); ctx.lineTo(...add([x, y], mul(d, 95))); ctx.stroke();
    ctx.strokeStyle = '#dfe6f2'; ctx.lineWidth = 7; ctx.stroke(); ctx.restore(); glow(ctx, x, y, 60, '255,255,255', 0.4); });
}
// 108 Pound Cannon: a flying crescent slash, cut in two by Musashi
function cannon(ctx, s, t, st) {
  if (s < 108.45 || s > 109.4) return; const x0 = 480, x1 = 880, y = -260;
  const crescent = (cx, cy, r, a, rot, sc) => { ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot); ctx.scale(sc, 1); ctx.globalCompositeOperation = 'lighter';
    for (const [w, col] of [[60, `rgba(120,255,140,${0.35 * a})`], [30, `rgba(200,255,200,${0.7 * a})`], [10, `rgba(255,255,255,${a})`]]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(0, 0, r, -1.1, 1.1); ctx.stroke(); }
    ctx.restore(); glow(ctx, cx, cy, r * 1.4, '160,255,170', 0.35 * a); };
  if (s < 108.85) { const u = EASE.i(clamp((s - 108.45) / 0.4, 0, 1)); const cx = lerp(x0, x1, u); for (let i = 1; i < 6; i++) crescent(cx - i * 60, y, 230, 0.25 * (1 - i / 6), 0, 0.6); crescent(cx, y, 230, 1, 0, 0.6); }
  else { const u = clamp((s - 108.85) / 0.55, 0, 1), a = 1 - u; const cx = x1 + u * 900; crescent(cx, y - 60 - u * 700, 200, a, -0.5 - u, 0.6); crescent(cx, y + 60 + u * 250, 200, a, 0.5 + u, 0.6);
    ctx.save(); ctx.strokeStyle = `rgba(30,10,10,${0.8 * a})`; ctx.lineWidth = 18; ctx.beginPath(); ctx.moveTo(x1 + 60, 4); ctx.lineTo(x1 + 60 + u * 1100, 4); ctx.stroke(); ctx.restore(); }
}
function lockSparks(ctx, s, t) {
  if (s < 112.0 || s > 114.0) return; const i = CL.indexOf(112.0); const p = CLP[i]; if (!p) return; const ph = (s - 112.0) % 0.14, n = Math.floor((s - 112.0) / 0.14);
  F.sparks(ctx, p[0], p[1], ph, 30, 400 + n, '255,220,150', 900, 900, 0.7); glow(ctx, p[0], p[1], 140 + Math.sin(t * 40) * 20, '255,200,140', 0.6);
}
function signPost(ctx, s) {
  if (s < 36 || s > 41) return; const x = 300;
  shade(ctx, taperPoly([[x, 6], [x, -360]], [12, 11], 4), { base: '#5a3a24', shade: '#2a160a', size: 14, ink: 3 }, LZ);
  shade(ctx, [[x - 190, -380], [x + 120, -380], [x + 120, -290], [x - 190, -290], [x - 240, -335]], { base: '#8a6038', shade: '#3f2612', size: 30, ink: 3.4 }, LZ);
  ctx.save(); ctx.font = '44px MB'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#2a1408'; ctx.fillText('VILLAGE', x - 50, -333); ctx.restore();
}
// ---------- phone with the channel ----------
function phone(ctx, s, t, Jz) {
  if (s < 41.9 || s >= 100) return; const a = EASE.oo(clamp((s - 42.0) / 0.35, 0, 1)); const c = add(Jz.haF, [70, -230]);
  const w = 300, h = 560, r = 40; const x0 = c[0] - w / 2, y0 = c[1] - h / 2;
  ctx.save(); ctx.translate(c[0], c[1]); ctx.rotate(-0.06 + Math.sin(t * 1.3) * 0.01); ctx.scale(a, a); ctx.translate(-c[0], -c[1]);
  const rr = (x, y, ww, hh, rad) => { ctx.beginPath(); ctx.roundRect(x, y, ww, hh, rad); };
  rr(x0 - 14, y0 - 14, w + 28, h + 28, r + 10); ctx.fillStyle = '#0c0d12'; ctx.fill(); ctx.strokeStyle = '#05060c'; ctx.lineWidth = 6; ctx.stroke(); ctx.strokeStyle = 'rgba(255,150,90,.6)'; ctx.lineWidth = 2; ctx.stroke();
  rr(x0, y0, w, h, r); ctx.fillStyle = '#0f0f14'; ctx.fill(); ctx.save(); ctx.clip();
  // banner
  ctx.fillStyle = lg(ctx, x0, y0, x0, y0 + 150, [[0, '#2c0f30'], [1, '#c0443e']]); ctx.fillRect(x0, y0, w, 150);
  ctx.fillStyle = '#ffe6d0'; ctx.beginPath(); ctx.arc(x0 + w * 0.72, y0 + 60, 34, 0, TAU); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x0, y0 + 120); ctx.lineTo(x0 + w, y0 + 40); ctx.stroke();
  // avatar
  ctx.fillStyle = '#0f0f14'; ctx.beginPath(); ctx.arc(x0 + 70, y0 + 160, 48, 0, TAU); ctx.fill(); ctx.fillStyle = lg(ctx, 0, y0 + 120, 0, y0 + 200, [[0, '#ffd447'], [1, '#ff5a1f']]); ctx.beginPath(); ctx.arc(x0 + 70, y0 + 160, 40, 0, TAU); ctx.fill();
  ctx.font = '40px MB'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#120608'; ctx.fillText('H', x0 + 70, y0 + 162);
  ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.font = '38px MB'; ctx.fillText('HITSTOP', x0 + 26, y0 + 245);
  ctx.font = '20px MB'; ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.fillText('Anime fights, animated.', x0 + 26, y0 + 285);
  // subscribe button
  const tapped = s >= 48.3; const pulse = tapped ? 1 : 1 + 0.06 * Math.sin(t * 9);
  ctx.save(); ctx.translate(x0 + w / 2, y0 + 360); ctx.scale(pulse, pulse); rr(-120, -36, 240, 72, 36); ctx.fillStyle = tapped ? '#3a3a44' : '#ff1f2d'; ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = '30px MB'; ctx.textAlign = 'center'; ctx.fillText(tapped ? 'SUBSCRIBED' : 'SUBSCRIBE', 0, 2); ctx.restore();
  if (tapped) { const ba = clamp((s - 48.3) / 0.3, 0, 1); ctx.fillStyle = `rgba(255,212,71,${ba})`; ctx.beginPath(); ctx.arc(x0 + w / 2, y0 + 440, 22 + Math.sin(t * 20) * 3 * (1 - clamp(s - 49, 0, 1)), 0, TAU); ctx.fill(); ctx.fillStyle = '#0f0f14'; ctx.fillRect(x0 + w / 2 - 4, y0 + 436, 8, 14); }
  // fake video tiles
  for (let i = 0; i < 2; i++) { ctx.fillStyle = i ? '#2b1a33' : '#3a1622'; rr(x0 + 20 + i * 135, y0 + 480, 125, 70, 10); ctx.fill(); }
  ctx.restore();
  // glass shine
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = lg(ctx, x0, y0, x0 + w, y0 + h, [[0, 'rgba(255,255,255,.12)'], [0.4, 'rgba(255,255,255,0)'], [1, 'rgba(255,255,255,0)']]); rr(x0, y0, w, h, r); ctx.fill(); ctx.restore();
  ctx.restore();
  if (s > 48.25 && s < 48.9) { const age = s - 48.25; F.impact(ctx, x0 + w / 2, y0 + 360, age, 0.5, '255,80,80', 9); }
  fistBare(ctx, Jz.haF, norm(sub(Jz.haF, Jz.elF)), 18, LZ, '#e3ad82', '#a06a48');
}
function speed(ctx, s, t) {
  if ((s > 8.0 && s < 8.3) || (s > 10.4 && s < 10.6)) F.dashLines(ctx, t, 0.7);
  if (s > 33.22 && s < 33.4) F.dashLines(ctx, t, 1);
  if ((s > 8.3 && s < 10.1) || (s > 20.0 && s < 22.9)) F.speedLines(ctx, 540, 900, t, 0.3, '255,210,170', 420, 50);
  if (s > 15.4 && s < 16.7) F.speedLines(ctx, 540, 900, t, 0.45, '210,255,210', 380, 60);
  if ((s > 101.45 && s < 101.9) || (s > 104.95 && s < 105.2)) F.dashLines(ctx, t, 0.8);
  if ((s > 101.9 && s < 103.9) || (s > 110.3 && s < 111.5)) F.speedLines(ctx, 540, 900, t, 0.3, '255,210,170', 420, 50);
  if (s > 112.0 && s < 114.0) F.speedLines(ctx, 540, 900, t, 0.25 + (s - 112) * 0.1, '255,230,200', 380, 60);
  if (s > 26.4 && s < 28) F.speedLines(ctx, 540, 1000, t, 0.5 * (1 - (s - 26.4) / 1.6), '255,60,40', 300, 70);
}
// ---------- one view of the world ----------
let ZB;
function scene(ctx, s, t, cam, st) {
  const dark = st.koh * (s < 33.4 ? 1 : clamp(1 - (s - 33.4) / 1.5, 0, 1));
  ctx.setTransform(1, 0, 0, 1, 0, 0); bg(ctx, cam, s, t, dark);
  const z = cam.z, T = [z, 0, 0, z, 540 - cam.x * z, 1100 - cam.y * z]; ctx.setTransform(...T);
  grass(ctx, cam, s, t, false, st); signPost(ctx, s);
  const LZc = st.koh > 0.5 ? LZK : LZ;
  kohAura(ctx, s, t, st.Jz, st.koh); musAura(ctx, s, t, st.Jm);
  contact(ctx, st.Jz.hip[0], 6, 230, 0.8); if (st.M.y == null || st.Jm.hip[1] > -330) contact(ctx, st.Jm.hip[0], 6, 250, 0.8);
  const slice = (s > 13.15 && s < 14.15) && (s % 0.3 < 0.15);
  const drawZ = (c) => { if (s >= 41.0 && s < 100 && st.Jz.hip[0] < -900) return; drawZoro6(c, st.Jz, LZc, t); };
  const drawM = () => { if (s >= 41.0 && s < 100) return; drawMusashi(ctx, st.Jm, LM, t); };
  const zFirst = !(s >= 33.3 && s < 41);
  const zz = () => { if (!slice) return drawZ(ctx); if (!ZB) { ZB = document.createElement('canvas'); ZB.width = W; ZB.height = H; } const g = ZB.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); g.setTransform(...T); drawZ(g);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); const n = 4; for (let i = 0; i < n; i++) { ctx.save(); ctx.beginPath(); const y0 = i * H / n - 200 + i * 60, y1 = (i + 1) * H / n - 200 + (i + 1) * 60; ctx.moveTo(0, y0 + 120); ctx.lineTo(W, y0 - 120); ctx.lineTo(W, y1 - 120); ctx.lineTo(0, y1 + 120); ctx.closePath(); ctx.clip(); ctx.drawImage(ZB, (i % 2 ? 1 : -1) * 26, (i - 1.5) * 10); ctx.restore(); } ctx.restore(); };
  if (zFirst) { zz(); drawM(); } else { drawM(); zz(); }
  if (s < 41 || s >= 100) { cutMark(ctx, s, st.Jz); drawBlood(ctx, bloodDrops(st, s)); }
  for (const [w, c] of [['zA', '255,120,90'], ['zB', '255,90,90'], ['m', '170,210,255'], ['m2', '170,210,255']]) if ((s < 41 || s >= 100) && !(s > 15.4 && s < 16.7)) trail(ctx, s, w, st.koh > 0.5 && w[0] === 'z' ? '255,30,30' : c);
  tornado(ctx, s, t, st.Jz); clashFX(ctx, s, t); ghostCuts(ctx, s, t, st.Jz); bladeShards(ctx, s, st.Jm);
  if (s > 16.7 && s < 18) { F.dust(ctx, [st.Jm.hip[0] - 80, 0], s - 16.75, 77, 12, 1.4, 1.2, [120, 80, 90], 0); F.debris(ctx, [st.Jm.hip[0], 0], s - 16.75, 78, 10, 1, -900, 0.8, 1.2, 400); }
  if (s > 10.6 && s < 11.6) F.dust(ctx, [st.Jz.hip[0], 0], s - 10.65, 81, 8, 1, 1.0);
  if (s >= 41.0 && s < 100) phone(ctx, s, t, st.Jz);
  cannon(ctx, s, t, st); lockSparks(ctx, s, t);
  if (s > 105.2 && s < 106.2) F.dust(ctx, [st.Jm.hip[0] - 80, 0], s - 105.25, 177, 12, 1.4, 1.2, [120, 80, 90], 0);
  if (s > 114.0 && s < 115.2) { F.dust(ctx, [st.Jz.hip[0], 0], s - 114.05, 181, 10, 1.2, 1.1); F.debris(ctx, [710, 0], s - 114.0, 182, 12, 1, -900, 0.8, 1.2, 400); }
  if (s > 111.7 && s < 112.6) F.dust(ctx, [(st.Jz.hip[0] + st.Jm.hip[0]) / 2, 0], s - 111.7, 183, 10, 1.3, 1.0);
  ctx.setTransform(z, 0, 0, z, 540 - cam.x * z * 1.25, 1100 - cam.y * z); grass(ctx, cam, s, t, true);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
}
let VA, VB;
function mkc() { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; }
function split(ctx, s, t, st, ca, cb, op, labels) {
  if (!VA) { VA = mkc(); VB = mkc(); }
  scene(VA.getContext('2d'), s, t, ca, st); scene(VB.getContext('2d'), s, t, cb, st);
  const sl = 80, mid = 960;
  ctx.save(); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(W, 0); ctx.lineTo(W, mid - sl); ctx.lineTo(0, mid + sl); ctx.closePath(); ctx.clip(); ctx.drawImage(VA, -W * (1 - op), -600); ctx.restore();
  ctx.save(); ctx.beginPath(); ctx.moveTo(0, mid + sl); ctx.lineTo(W, mid - sl); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.clip(); ctx.drawImage(VB, W * (1 - op), 330); ctx.restore();
  ctx.strokeStyle = '#000'; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(0, mid + sl); ctx.lineTo(W, mid - sl); ctx.stroke(); ctx.strokeStyle = 'rgba(255,200,160,.9)'; ctx.lineWidth = 3; ctx.stroke();
  if (labels) { F.shout(ctx, 'RORONOA ZORO', 300, 160, 62, s - 2.25, { dur: 1.1, rot: -0.04, col: '#b8f5a8', col2: '#3aa33a' }); F.shout(ctx, 'MIYAMOTO MUSASHI', 760, 1780, 58, s - 2.3, { dur: 1.1, rot: -0.04, col: '#ffe0b0', col2: '#d0862a' });
    F.shout(ctx, 'VS', 540, 960, 170, s - 2.32, { dur: 1.05, col: '#fff', col2: '#ff5a1f', shake: 1 }); }
}
const TXT = [
  [0.1, 'HE CUT HIM', 300, 118, 1.0, { col: '#fff' }], [0.38, 'WITHOUT A SWORD?!', 430, 78, 0.9, { col: '#ffd0c0', col2: '#ff3b1f', shake: 1 }],
  [1.35, "...IT WASN'T REAL.", 330, 76, 0.85, { col: '#e8f4ff' }],
  [5.0, 'SANTORYU', 360, 140, 0.9, { col: '#c8ffb8', col2: '#3aa33a' }],
  [6.1, 'UNDEFEATED', 330, 92, 0.6, { col: '#fff' }], [6.2, '61 DUELS', 450, 120, 0.5, { col: '#ffe0b0', col2: '#d0862a' }],
  [10.62, 'FIRST CUT', 360, 130, 0.8, { col: '#ffd0c0', col2: '#ff2a1a', shake: 1 }],
  [12.75, 'IMAGINARY', 330, 118, 1.2, { col: '#e8f4ff' }], [12.85, 'CUT', 460, 170, 1.1, { col: '#bfe0ff', col2: '#5a9cff', shake: 1 }],
  [15.5, 'SANTORYU:', 330, 96, 1.0, { col: '#fff' }], [15.6, 'TATSUMAKI', 450, 130, 0.95, { col: '#c8ffb8', col2: '#3aa33a', shake: 1 }],
  [18.9, 'NITEN', 330, 140, 1.0, { col: '#fff' }], [19.0, 'ICHI-RYU', 470, 130, 0.95, { col: '#ffe0b0', col2: '#d0862a' }],
  [27.0, 'KING OF HELL', 340, 120, 1.6, { col: '#ffb0a0', col2: '#ff1a10', shake: 1 }], [27.15, 'THREE SWORD STYLE', 470, 78, 1.45, { col: '#fff' }],
  [29.6, '...FINALLY.', 1520, 80, 0.9, { rot: 0, col: '#ffe0b0' }],
  [35.0, '...MAGNIFICENT.', 1520, 72, 1.0, { rot: 0, col: '#ffe0b0' }],
  [36.1, 'ZORO', 330, 170, 1.6, { col: '#c8ffb8', col2: '#3aa33a', shake: 1 }], [36.2, 'WINS', 500, 170, 1.5, { col: '#ffd447', col2: '#ff5a1f', shake: 1 }],
  [39.0, 'WRONG WAY,', 330, 104, 1.7, { col: '#fff' }], [39.1, 'ZORO.', 460, 130, 1.6, { col: '#c8ffb8', col2: '#3aa33a' }],
  [42.6, 'HEY. YOU.', 260, 110, 1.3, { col: '#fff' }], [44.2, 'SUBSCRIBE', 260, 140, 1.7, { col: '#ffd0c0', col2: '#ff1f2d', shake: 1 }],
  [46.0, 'OR I CUT', 240, 100, 1.9, { col: '#fff' }], [46.1, 'YOUR WIFI.', 360, 120, 1.8, { col: '#ffd447', col2: '#ff5a1f', shake: 1 }],
  [49.2, 'GOOD.', 260, 150, 1.2, { col: '#c8ffb8', col2: '#3aa33a' }], [50.6, 'NOW YOU.', 260, 120, 2.3, { col: '#fff' }],
  [100.5, 'HEH... NOT YET.', 1520, 80, 1.1, { rot: 0, col: '#c8ffb8' }],
  [104.35, 'SANTORYU:', 330, 96, 0.9, { col: '#fff' }], [104.45, 'ONI GIRI', 450, 140, 0.85, { col: '#c8ffb8', col2: '#3aa33a', shake: 1 }],
  [106.45, 'TOO SLOW.', 1520, 80, 0.9, { rot: 0, col: '#ffe0b0' }],
  [108.1, 'SANTORYU:', 330, 96, 1.0, { col: '#fff' }], [108.2, '108 POUND', 450, 120, 0.95, { col: '#c8ffb8', col2: '#3aa33a' }], [108.3, 'CANNON', 580, 130, 0.9, { col: '#c8ffb8', col2: '#3aa33a', shake: 1 }],
  [109.3, 'I CUT THE WIND ITSELF.', 1520, 64, 0.95, { rot: 0, col: '#ffe0b0' }],
  [112.3, "...YOU'RE STRONG.", 1520, 74, 1.1, { rot: 0, col: '#ffe0b0' }], [113.1, 'YOU TOO, OLD MAN.', 1520, 74, 0.9, { rot: 0, col: '#c8ffb8' }],
];
export function render(ctx, t) {
  const q = sOf(t); const R6 = (x) => Math.round(x * 1e6) / 1e6; const s = R6(M(q.s)), hold = q.hold == null ? null : R6(M(q.hold)), hAge = q.hAge;
  const st = stateAt(s, t);
  if (s >= 2.2 && s < 3.4) { // VS card
    const op = EASE.oo(clamp((s - 2.2) / 0.12, 0, 1)); const zz = 3.0 + (s - 2.2) * 0.3;
    split(ctx, s, t, st, { x: st.Jz.head[0] + 40, y: st.Jz.head[1] - 10, z: zz }, { x: st.Jm.head[0] - 40, y: st.Jm.head[1] - 10, z: zz }, op, true);
  } else if (s >= 31.6 && s < 32.4) {
    const op = EASE.oo(clamp((s - 31.6) / 0.1, 0, 1)); const zz = 3.0 + (s - 31.6) * 0.6;
    split(ctx, s, t, st, { x: st.Jz.head[0] + 40, y: st.Jz.head[1] - 10, z: zz }, { x: st.Jm.head[0] - 40, y: st.Jm.head[1] - 10, z: zz }, op, false);
  } else {
    let cam = camAt(s, st); const sh = shakeAt(s, t); cam = { x: cam.x + sh[0] / cam.z, y: cam.y + sh[1] / cam.z, z: cam.z * (hold != null ? 1 + 0.035 * Math.exp(-hAge * 25) : 1) };
    scene(ctx, s, t, cam, st);
    if (s >= 33.4 && s < 34.6) { const age = hold === 33.4 ? 0 : s - 33.4; const la = clamp(1 - age / 0.7, 0, 1);
      if (la > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter';
        for (const [y0, y1, col] of [[1250, 700, '255,40,30'], [760, 1180, '170,210,255']]) { ctx.strokeStyle = `rgba(${col},${la})`; ctx.lineWidth = 4 + 40 * la; ctx.beginPath(); ctx.moveTo(-40, y0); ctx.lineTo(W + 40, y1); ctx.stroke(); ctx.strokeStyle = `rgba(255,255,255,${la})`; ctx.lineWidth = 3 + 12 * la; ctx.stroke(); }
        glow(ctx, 540, 975, 700 * la, '255,220,200', 0.5 * la); ctx.restore(); } }
    if (s >= 33.9 && s < 35) { const age = hold === 33.9 ? 0 : s - 33.9; F.shock(ctx, [540, 1100 - cam.y * cam.z], age, 1500, '255,200,170', 0.2, 0.7, 40); }
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  petals(ctx, s, t); speed(ctx, s, t);
  F.embers(ctx, t, 40, 0.5, 0.7);
  for (const [s0, str, y, size, dur, opt] of TXT) F.shout(ctx, str, opt.x || 540, y, size, s - s0, { dur, ...opt });
  F.post(ctx, t, 0.8);
  if (hold != null) { const fr = Math.floor(hAge * 60 + 0.01); const i = CL.indexOf(hold);
    if (i >= 0 && fr < 2 && CLP[i]) { const cam = camAt(hold, st); const p = CLP[i]; F.mangaFrame(ctx, [540 + (p[0] - cam.x) * cam.z, 1100 + (p[1] - cam.y) * cam.z], fr, '255,120,60'); }
    if ((hold === 0.34 || hold === 10.6 || hold === 22.8 || hold === 106.32) && fr < 2) F.mangaFrame(ctx, [540, 900], fr, hold === 0.34 ? '180,220,255' : '255,60,40');
    if (hold === 33.4) { if (fr < 2) F.flash(ctx, 1); else if (fr < 5) F.mangaFrame(ctx, [540, 975], fr, '255,40,30'); else if (fr < 7) F.invert(ctx, 1); }
    if (hold === 33.9 && fr < 2) F.mangaFrame(ctx, [540, 1300], fr + 1, '255,160,120'); }
  if (s >= 1.25 && s < 1.4) F.flash(ctx, (1 - (s - 1.25) / 0.15) * 0.9, '230,240,255');
  if (s >= 105.2 && s < 105.4 && hold == null) F.flash(ctx, (1 - (s - 105.2) / 0.2) * 0.5, '200,255,200');
  if (s >= 108.85 && s < 109.1 && hold == null) F.flash(ctx, (1 - (s - 108.85) / 0.25) * 0.5, '230,255,230');
  if (s >= 114.0 && s < 114.3 && hold == null) F.flash(ctx, (1 - (s - 114.0) / 0.3) * 0.6, '255,230,200');
  if (s >= 14.2 && s < 14.4) F.flash(ctx, (1 - (s - 14.2) / 0.2) * 0.6, '255,80,60');
  if (s >= 26.4 && s < 26.7) F.flash(ctx, (1 - (s - 26.4) / 0.3) * 0.7, '255,30,20');
  if (s >= 33.4 && s < 33.7 && hold == null) F.flash(ctx, (1 - (s - 33.4) / 0.3) * 0.5, '255,230,210');
  if (t < 0.05) F.flash(ctx, 1 - t / 0.05, '255,255,255');
  if (s > END - 0.25 && s < 100) F.flash(ctx, (s - (END - 0.25)) / 0.25, '0,0,0');
}
