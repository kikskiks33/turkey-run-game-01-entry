// The farmyard itself: no canvas, no DOM, just numbers. The same seed and the same
// inputs always give the same run, which is what makes the screenshots honest and
// the play-tests repeatable. Rendering lives in render.js and only reads this state.
import {
  VIEW, STEP, ESCAPE_DISTANCE, TURKEY, FARMER, HAZARDS, CORN, FEATHER,
  SCORE, PACE,
} from './config.js';
import { makeRng, weightedPick } from './random.js';

export const EVENT_STUMBLE = 1;
export const EVENT_CORN = 2;
export const EVENT_FEATHER = 4;
export const EVENT_OVER = 8;

// A metre is 20 pixels of scrolling ground.
const PX_PER_METRE = 20;

function pickHazard(rng, distance) {
  const table = [['fence', 5], ['hay', 4]];
  if (distance > 150) table.push(['oven', 3]);
  if (distance > 250) table.push(['knife', 3]);
  if (distance > 500) table.push(['oven', 1], ['knife', 1]);
  return weightedPick(rng, table);
}

/**
 * How much road to leave before the next hazard. It shrinks as the run goes
 * on, but never below one jump's worth of airtime — and a knife gets extra
 * room, because the turkey has to land before it can duck.
 */
function gapBeforeNext(speed, distance, kind) {
  const shrink = Math.min(distance / ESCAPE_DISTANCE, 1);
  let gap = PACE.gapStart + (PACE.gapEnd - PACE.gapStart) * shrink;
  gap = Math.max(gap, speed * 0.95);
  if (kind === 'knife') gap = Math.max(gap, speed * 1.15);
  return gap;
}

export class World {
  constructor(seed = 7) {
    this.seed = seed;
    this.reset();
  }

  reset() {
    this.rng = makeRng(this.seed);
    this.time = 0;
    this.distance = 0;
    this.score = 0;
    this.hearts = 3;
    this.speed = PACE.startSpeed;
    this.turkeyY = 0;
    this.turkeyVy = 0;
    this.jumpsUsed = 0;
    this.sliding = false;
    this.slideTimer = 0;
    this.invuln = 0;
    this.farmerGap = FARMER.startGap;
    this.hazards = [];
    this.pickups = [];
    this.nextHazardAt = 14;
    this.nextPickupAt = 8;
    this.over = null;
    this.events = 0;
    this.cornCollected = 0;
    this.stumbles = 0;
    this.feathers = 0;
  }

  get turkeyHeight() {
    return this.sliding ? TURKEY.slideHeight : TURKEY.height;
  }

  /** Current speed: it creeps up as the turkey gets further from the farm. */
  currentSpeed() {
    const bonus = Math.min(this.distance / 100, 10) * PACE.speedPer100m;
    return Math.min(PACE.startSpeed + bonus, PACE.maxSpeed);
  }

  /** Drop one hazard just off the right edge, with the gap the pace earns. */
  spawnHazard() {
    const kind = pickHazard(this.rng, this.distance);
    const def = HAZARDS[kind];
    this.hazards.push({
      kind,
      x: VIEW.width + 60,
      width: def.width,
      height: def.height,
      hit: false,
      swing: this.rng() * Math.PI * 2,
    });
    const gap = gapBeforeNext(this.speed, this.distance, kind);
    this.nextHazardAt = this.distance + (gap + this.rng() * 140) / PX_PER_METRE;
  }

  /** Corn in a little arc (worth jumping for) or a flat line on the ground. */
  spawnPickups() {
    const arc = this.rng() < 0.45;
    const baseX = VIEW.width + 60;
    for (let i = 0; i < 3; i += 1) {
      const lift = arc ? [0, 46, 0][i] : 0;
      this.pickups.push({
        kind: 'corn',
        x: baseX + i * 46,
        y: lift,
        width: CORN.width,
        height: CORN.height,
        taken: false,
      });
    }
    if (this.rng() < 0.18) {
      this.pickups.push({
        kind: 'feather',
        x: baseX + 200,
        y: 110,
        width: FEATHER.width,
        height: FEATHER.height,
        taken: false,
      });
    }
    this.nextPickupAt = this.distance + 9 + this.rng() * 14;
  }

  jump() {
    if (this.over) return;
    if (this.turkeyY === 0 && this.jumpsUsed === 0) {
      this.turkeyVy = TURKEY.jumpSpeed;
      this.jumpsUsed = 1;
      this.sliding = false;
    } else if (this.jumpsUsed === 1) {
      // The second flap: a turkey that can almost fly is funnier than one that can't.
      this.turkeyVy = TURKEY.doubleJumpSpeed;
      this.jumpsUsed = 2;
    }
  }

  slide() {
    if (this.over) return;
    if (this.turkeyY === 0) {
      this.sliding = true;
      this.slideTimer = 0.55;
    }
  }

  /** One fixed step. `input` is { jump: bool, slide: bool } for this step. Returns events. */
  step(dt, input) {
    if (this.over) return this.events;
    this.events = 0;
    this.time += dt;
    this.speed = this.currentSpeed();

    if (input.jump) this.jump();
    if (input.slide) this.slide();

    // Gravity and the slide timer.
    if (this.turkeyY > 0 || this.turkeyVy !== 0) {
      this.turkeyVy -= TURKEY.gravity * dt;
      this.turkeyY += this.turkeyVy * dt;
      if (this.turkeyY <= 0) {
        this.turkeyY = 0;
        this.turkeyVy = 0;
        this.jumpsUsed = 0;
      }
    }
    if (this.slideTimer > 0) {
      this.slideTimer -= dt;
      if (this.slideTimer <= 0) this.sliding = false;
    }
    if (this.invuln > 0) this.invuln -= dt;

    // The world scrolls; the turkey banks the distance.
    const metres = (this.speed * dt) / PX_PER_METRE;
    this.distance += metres;
    this.score += metres * SCORE.perMetre;
    this.farmerGap = Math.max(0, this.farmerGap - FARMER.creepPerSecond * dt);

    if (this.distance >= this.nextHazardAt && this.distance < ESCAPE_DISTANCE - 30) this.spawnHazard();
    if (this.distance >= this.nextPickupAt && this.distance < ESCAPE_DISTANCE - 10) this.spawnPickups();

    const move = this.speed * dt;
    for (const h of this.hazards) {
      h.x -= move;
      if (h.kind === 'knife') h.swing += dt * 3.2;
    }
    for (const p of this.pickups) p.x -= move;
    this.hazards = this.hazards.filter((h) => h.x + h.width > -80);
    this.pickups = this.pickups.filter((p) => p.x + p.width > -80);

    this.grabPickups();
    this.bumpHazards();

    if (this.distance >= ESCAPE_DISTANCE && !this.over) {
      this.over = 'escaped';
      this.events |= EVENT_OVER;
    }
    if (this.farmerGap <= 8 && !this.over) {
      this.over = 'caught';
      this.events |= EVENT_OVER;
    }
    return this.events;
  }

  turkeyBox() {
    const height = this.turkeyHeight;
    return {
      left: TURKEY.x,
      right: TURKEY.x + TURKEY.width,
      top: VIEW.groundY - this.turkeyY - height,
      bottom: VIEW.groundY - this.turkeyY,
    };
  }

  grabPickups() {
    const box = this.turkeyBox();
    for (const p of this.pickups) {
      if (p.taken) continue;
      const top = VIEW.groundY - p.y - p.height;
      const overlaps =
        p.x < box.right - 6 && p.x + p.width > box.left + 6 &&
        top < box.bottom && top + p.height > box.top;
      if (overlaps) {
        p.taken = true;
        if (p.kind === 'corn') {
          this.score += CORN.points;
          this.cornCollected += 1;
          this.events |= EVENT_CORN;
        } else {
          this.score += FEATHER.points;
          this.feathers += 1;
          this.events |= EVENT_FEATHER;
        }
      }
    }
  }

  bumpHazards() {
    if (this.invuln > 0) return;
    const box = this.turkeyBox();
    for (const h of this.hazards) {
      if (h.hit) continue;
      let top;
      let bottom = VIEW.groundY;
      if (h.kind === 'knife') {
        // The blade swings at head height: ducking under it is safe, standing
        // in it is not, and jumping straight into it is the worst idea of all.
        top = VIEW.groundY - HAZARDS.knife.height;
        bottom = VIEW.groundY - 40;
      } else {
        top = VIEW.groundY - h.height;
      }
      const overlaps =
        h.x < box.right - 8 && h.x + h.width > box.left + 8 &&
        top < box.bottom && bottom > box.top;
      if (overlaps) {
        h.hit = true;
        this.stumble();
        break;
      }
    }
  }

  stumble() {
    this.hearts -= 1;
    this.stumbles += 1;
    this.score = Math.max(0, this.score - SCORE.stumblePenalty);
    this.invuln = 2.0;
    this.farmerGap = Math.max(0, this.farmerGap - FARMER.stumbleGain);
    this.events |= EVENT_STUMBLE;
    if (this.hearts <= 0) {
      this.over = 'caught';
      this.events |= EVENT_OVER;
    }
  }
}

export { STEP };
