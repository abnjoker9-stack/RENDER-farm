// v4 timeline: real time t -> story time s (hit-stop holds) -> segment + local/v3 time. Pure module (also used by node for audio sync).
export const SEG = [
  { id: 'hook', s0: 0, s1: 2.6 },
  { id: 'A', s0: 2.6, s1: 30.2, off: 0.2 },      // v3 city choreography, v = s - 0.2
  { id: 'B', s0: 30.2, s1: 33.8 },               // Naruto breakthrough (local)
  { id: 'D', s0: 33.8, s1: 40.1, off: 1.9 },     // domain, v = s - 1.9 (v3 31.9..38.2)
  { id: 'L', s0: 40.1, s1: 42.3 },               // launch to orbit (local)
  { id: 'SP', s0: 42.3, s1: 51.3, off: 4.1 },    // space, v = s - 4.1 (v3 38.2..47.2)
  { id: 'W', s0: 51.3, s1: 55.0 },               // winner
  { id: 'TW', s0: 55.0, s1: 56.7 },              // twist: kurama eye
  { id: 'END', s0: 56.7, s1: 99 },               // end card
];
// holds: [s, frames]
export const HOLDS = [[12.3, 4], [14.1, 4], [17.28, 4], [23.1, 4], [24.6, 4], [25.7, 6], [29.0, 4], [31.25, 6], [40.22, 4], [48.4, 4]];
export function sOf(t) {
  let acc = 0;
  for (let i = 0; i < HOLDS.length; i++) { const [h, n] = HOLDS[i]; const tr = h + acc; if (t < tr) return { s: t - acc, hold: -1 }; if (t < tr + n / 60) return { s: h, hold: i, hAge: t - tr }; acc += n / 60; }
  return { s: t - acc, hold: -1 };
}
export function realOf(s) { let acc = 0; for (const [h, n] of HOLDS) { if (h < s - 1e-9) acc += n / 60; } return s + acc; }
// time since most recent hold start (real seconds), for zoom-punch
export function lastHold(t) { let acc = 0, best = null; for (let i = 0; i < HOLDS.length; i++) { const [h, n] = HOLDS[i]; const tr = h + acc; if (t >= tr) best = { i, age: t - tr, n }; acc += n / 60; } return best; }
export function segAt(s) { for (const g of SEG) if (s >= g.s0 && s < g.s1) return g; return SEG[SEG.length - 1]; }
// v3 time -> real time (for audio), segment-aware
export function v3real(v) { const s = v <= 30.0 ? v + 0.2 : (v < 38.2 ? v + 1.9 : v + 4.1); return realOf(s); }
export function localReal(id, l) { const g = SEG.find(x => x.id === id); return realOf(g.s0 + l); }
