// The screenshot scenes behind ?shot=title|play|caught|escaped. Each one plays the
// real rules forward from a fresh world for a fixed number of steps, steered by a
// simple autopilot, so the frame is what a real run looks like and the same seed
// always gives the same frame. The autopilot looks at the next hazard and either
// jumps it, slides under it, or — for the caught scene — stands there like a
// turkey that has accepted its fate.
import { STEP, VIEW, TURKEY } from './config.js';
import { EVENT_OVER } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const SAMPLE = 1 / 30;

/** The next hazard the turkey has not passed yet. */
function nextHazard(world) {
  for (const h of world.hazards) {
    if (h.x + h.width > 160) return h;
  }
  return null;
}

/** Where the turkey's feet will be `t` seconds from now, on its current arc. */
function heightAt(world, t) {
  const y = world.turkeyY + world.turkeyVy * t - 0.5 * TURKEY.gravity * t * t;
  return Math.max(0, y);
}

/**
 * Pick jump / slide / nothing. The pilot times the jump so the top of the arc
 * sits over the middle of the hazard, and spends its second flap only when the
 * arc it is already on would clip the hazard — a hurried player does the same.
 */
function autopilot(world, horizon) {
  const hazard = nextHazard(world);
  if (!hazard) return { jump: false, slide: false };
  // Seconds until the hazard's centre meets the turkey's centre.
  const tCentre = (hazard.x + hazard.width / 2 - (TURKEY.x + TURKEY.width / 2)) / world.speed;
  if (tCentre > horizon) return { jump: false, slide: false };
  // Seconds until the hazard first touches the turkey, and until it has passed.
  const tStart = (hazard.x - (TURKEY.x + TURKEY.width)) / world.speed;
  const tEnd = (hazard.x + hazard.width - TURKEY.x) / world.speed;
  if (hazard.kind === 'knife') {
    if (world.turkeyY === 0) return { jump: false, slide: tCentre < 0.55 };
    // Caught in the air over a knife: the second flap can carry it over the blade.
    if (world.jumpsUsed === 1 && tStart < 0.35 && heightAt(world, Math.max(0, tStart)) < 150) {
      return { jump: true, slide: false };
    }
    return { jump: false, slide: false };
  }
  const height = hazard.kind === 'oven' ? 84 : hazard.kind === 'fence' ? 48 : 40;
  if (world.turkeyY === 0) {
    return { jump: tCentre < 0.38, slide: false };
  }
  // Already flying: only flap again if this arc would clip the hazard.
  const low = Math.min(heightAt(world, Math.max(0, tStart)), heightAt(world, Math.max(0, tEnd)));
  if (world.jumpsUsed === 1 && tStart < 0.35 && low < height) {
    return { jump: true, slide: false };
  }
  return { jump: false, slide: false };
}

/** The caught scene's pilot: it means well, but it reacts far too late. */
function doomedPilot(world) {
  return autopilot(world, 0.12);
}

/**
 * Set `world` to the named scene and return the screen to draw over it.
 * `seed` picks the farmyard; the default is the one the screenshots were taken with.
 */
export function stageShot(name, world, seed = 7) {
  world.seed = seed;
  world.reset();
  if (name === 'title') {
    // Just two seconds in: the farmyard is awake, nothing has reached the turkey yet.
    for (let i = 0; i < 2 / STEP; i += 1) world.step(STEP, { jump: false, slide: false });
    return { screen: SCREEN_TITLE, best: 0 };
  }
  if (name === 'play') {
    for (let i = 0; i < 24 / STEP; i += 1) {
      if (world.step(STEP, autopilot(world, 0.7)) & EVENT_OVER) break;
    }
    return { screen: world.over ? SCREEN_OVER : SCREEN_PLAY, best: world.score };
  }
  if (name === 'caught') {
    for (let i = 0; i < 600 / STEP; i += 1) {
      if (world.step(STEP, doomedPilot(world)) & EVENT_OVER) break;
    }
    return { screen: SCREEN_OVER, best: world.score };
  }
  // escaped: the good pilot, all the way to the forest gate.
  for (let i = 0; i < 900 / STEP; i += 1) {
    if (world.step(STEP, autopilot(world, 0.7)) & EVENT_OVER) break;
  }
  return { screen: SCREEN_OVER, best: world.score };
}
