// Gobble Dash — tuning knobs, all in one place so balancing is a one-line change.
// The farmyard is 1280 wide and 480 tall; the turkey holds near x=220 while the
// world scrolls past. Distances are in metres, speeds in pixels per second.

export const VIEW = { width: 1280, height: 480, groundY: 400 };
export const STEP = 1 / 60;

// How far the turkey has to run before the forest gate (the win line).
export const ESCAPE_DISTANCE = 1000;

// The turkey: a plump bird, quicker off the ground than it looks.
export const TURKEY = {
  x: 220,
  width: 64,
  height: 58,
  slideHeight: 30,
  jumpSpeed: 820,
  gravity: 2300,
  // A second flap in the air, because a turkey that can almost fly is funnier.
  doubleJumpSpeed: 660,
};

// The farmer: he never stops, he only gets closer when you stumble.
export const FARMER = {
  width: 70,
  height: 96,
  // How far behind the turkey he starts, in pixels.
  startGap: 190,
  // Each stumble lets him close this much ground.
  stumbleGain: 62,
  // Close the gap slowly on his own, so dawdling is punished too.
  creepPerSecond: 0.8,
};

// What the run throws at you. Heights are measured from the ground up.
export const HAZARDS = {
  fence: { width: 34, height: 48, jumpable: true },
  hay: { width: 52, height: 40, jumpable: true },
  oven: { width: 78, height: 84, jumpable: true },
  // A carving knife swung from a post at head height: duck under it, don't jump into it.
  knife: { width: 30, height: 150, jumpable: false },
};

export const CORN = { width: 30, height: 34, points: 50 };
export const FEATHER = { width: 26, height: 30, points: 150 };

export const SCORE = {
  perMetre: 1,
  stumblePenalty: 25,
};

// How the run gets harder the further you get from the farm.
export const PACE = {
  startSpeed: 300,
  maxSpeed: 520,
  // Speed grows a little every 100 m.
  speedPer100m: 20,
  // Gap between hazards shrinks as the run goes on (pixels).
  gapStart: 520,
  gapEnd: 380,
};
