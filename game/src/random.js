// Stormchart Run — seeded RNG. One clear job: deterministic randomness.
// Gameplay never calls Math.random or Date.now; everything random flows from here.

export function hashSeed(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function makeRng(seedText) {
  return mulberry32(hashSeed(String(seedText)));
}

// Deterministic pick: index in [0, n) from a stream position, so replays match.
export function pickIndex(rng, n) {
  return Math.floor(rng() * n);
}
