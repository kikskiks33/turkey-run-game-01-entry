// A tiny seeded random number generator (mulberry32). The whole run — every fence,
// oven and corn cob — comes from one seed, so the same seed always plays the same
// farmyard, and a screenshot of seed 7 is seed 7 forever.

export function makeRng(seed) {
  let state = seed >>> 0;
  return function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Pick one of `choices` with weights, using the seeded rng. */
export function weightedPick(rng, choices) {
  let total = 0;
  for (const [, weight] of choices) total += weight;
  let roll = rng() * total;
  for (const [value, weight] of choices) {
    roll -= weight;
    if (roll <= 0) return value;
  }
  return choices[choices.length - 1][0];
}
