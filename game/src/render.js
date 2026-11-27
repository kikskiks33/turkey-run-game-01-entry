// Everything the eye sees: a farmyard at dusk, drawn with plain canvas shapes —
// no images, no fonts from the network, so the game plays with the network off.
// The turkey, the farmer, the oven and the knife are all drawn here; the rules
// that move them live in world.js and only lend this file their numbers.
import { VIEW, TURKEY, FARMER, ESCAPE_DISTANCE } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';

const SKY_TOP = '#2e3a67';
const SKY_MID = '#e0703c';
const SKY_LOW = '#f7b267';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawSky(ctx, time) {
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW.groundY);
  sky.addColorStop(0, SKY_TOP);
  sky.addColorStop(0.55, SKY_MID);
  sky.addColorStop(1, SKY_LOW);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW.width, VIEW.groundY);
  // A low November sun, already half asleep.
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath();
  ctx.arc(1050, 120, 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 217, 138, 0.25)';
  ctx.beginPath();
  ctx.arc(1050, 120, 70, 0, Math.PI * 2);
  ctx.fill();
  // Clouds drift, slowly, like they have somewhere better to be.
  ctx.fillStyle = 'rgba(255, 235, 220, 0.5)';
  for (let i = 0; i < 3; i += 1) {
    const cx = ((i * 430 + time * 12) % (VIEW.width + 260)) - 130;
    const cy = 52 + i * 34;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 74, 17, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 44, cy + 6, 52, 13, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawFarm(ctx, distance) {
  // The barn and the trees barely move; the fence posts hurry past.
  const barnX = 880 - (distance * 6) % 1600;
  ctx.fillStyle = '#8c2f26';
  ctx.fillRect(barnX, 238, 190, 162);
  ctx.fillStyle = '#6e231d';
  ctx.beginPath();
  ctx.moveTo(barnX - 12, 242);
  ctx.lineTo(barnX + 95, 168);
  ctx.lineTo(barnX + 202, 242);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f3e3c2';
  ctx.fillRect(barnX + 74, 316, 44, 84);
  ctx.strokeStyle = '#f3e3c2';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(barnX + 74, 316);
  ctx.lineTo(barnX + 118, 400);
  ctx.moveTo(barnX + 118, 316);
  ctx.lineTo(barnX + 74, 400);
  ctx.stroke();

  ctx.fillStyle = '#3d5a2e';
  for (let i = 0; i < 4; i += 1) {
    const tx = 140 + i * 330 - ((distance * 12) % 1320);
    ctx.beginPath();
    ctx.arc(tx, 330, 52, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5d3a1a';
    ctx.fillRect(tx - 7, 330, 14, 70);
    ctx.fillStyle = '#3d5a2e';
  }

  // Fence posts rattle past along the ground line.
  ctx.fillStyle = '#7a5230';
  const offset = (distance * 20) % 90;
  for (let x = -offset; x < VIEW.width + 90; x += 90) {
    ctx.fillRect(x, VIEW.groundY - 34, 10, 34);
  }
  ctx.fillRect(0, VIEW.groundY - 30, VIEW.width, 6);
  ctx.fillRect(0, VIEW.groundY - 14, VIEW.width, 6);
}

function drawGround(ctx, distance) {
  ctx.fillStyle = '#6b4423';
  ctx.fillRect(0, VIEW.groundY, VIEW.width, VIEW.height - VIEW.groundY);
  ctx.fillStyle = '#7d5230';
  ctx.fillRect(0, VIEW.groundY, VIEW.width, 8);
  // Tufts of grass and the odd pebble, scrolling with the ground.
  const offset = (distance * 20) % 70;
  ctx.strokeStyle = '#4e7a35';
  ctx.lineWidth = 3;
  for (let x = 30 - offset; x < VIEW.width; x += 70) {
    ctx.beginPath();
    ctx.moveTo(x, VIEW.groundY + 62);
    ctx.lineTo(x - 5, VIEW.groundY + 46);
    ctx.moveTo(x + 8, VIEW.groundY + 62);
    ctx.lineTo(x + 12, VIEW.groundY + 48);
    ctx.stroke();
  }
}

/** The turkey, facing right, mid-stride. `runPhase` drives the legs. */
export function drawTurkey(ctx, x, groundY, lift, sliding, runPhase, blink) {
  const y = groundY - lift;
  const bodyY = sliding ? y - 18 : y - 30;
  ctx.save();
  ctx.translate(x, bodyY);

  // Tail feathers, fanned like a hand of cards.
  ctx.fillStyle = '#7a4a21';
  for (let i = -2; i <= 2; i += 1) {
    ctx.save();
    ctx.rotate(i * 0.32 - 0.15);
    ctx.beginPath();
    ctx.ellipse(-26, -16, 9, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = '#a0662c';
  for (let i = -1; i <= 1; i += 1) {
    ctx.save();
    ctx.rotate(i * 0.3);
    ctx.beginPath();
    ctx.ellipse(-22, -14, 7, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Legs, scissoring as it runs; tucked away while it slides.
  if (!sliding) {
    const swing = Math.sin(runPhase) * 12;
    ctx.strokeStyle = '#e8a13c';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-6, 22);
    ctx.lineTo(-6 + swing, 30 - lift * 0);
    ctx.moveTo(8, 22);
    ctx.lineTo(8 - swing, 30);
    ctx.stroke();
  }

  // The body: one very round, very worried bird.
  ctx.fillStyle = '#8b5a2b';
  ctx.beginPath();
  ctx.ellipse(0, 0, 34, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#a5713a';
  ctx.beginPath();
  ctx.ellipse(-4, 6, 26, 18, 0, 0, Math.PI * 2);
  ctx.fill();

  // Wing, tucked tight while it runs for its life.
  ctx.fillStyle = '#6e4420';
  ctx.beginPath();
  ctx.ellipse(-2, -2, 20, 12, -0.25, 0, Math.PI * 2);
  ctx.fill();

  // Head, beak, wattle and one wide eye.
  const headX = 30;
  const headY = sliding ? -16 : -28;
  ctx.fillStyle = '#c98d5f';
  ctx.beginPath();
  ctx.arc(headX, headY, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8a13c';
  ctx.beginPath();
  ctx.moveTo(headX + 10, headY - 2);
  ctx.lineTo(headX + 24, headY + 3);
  ctx.lineTo(headX + 10, headY + 6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#d9382b';
  ctx.beginPath();
  ctx.ellipse(headX + 8, headY + 10, 4, 8, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d9382b';
  ctx.beginPath();
  ctx.ellipse(headX + 2, headY - 12, 3, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  if (!blink) {
    ctx.fillStyle = '#1c1410';
    ctx.beginPath();
    ctx.arc(headX + 5, headY - 3, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(headX + 6, headY - 4, 1.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** The farmer, red-faced, overalls, pitchfork in hand, gaining on you. */
function drawFarmer(ctx, x, groundY, runPhase, close) {
  const y = groundY;
  ctx.save();
  ctx.translate(x, y);
  const swing = Math.sin(runPhase * 1.15) * 13;
  // Legs pumping.
  ctx.strokeStyle = '#3a4a6b';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-8, -46);
  ctx.lineTo(-8 + swing, 0);
  ctx.moveTo(8, -46);
  ctx.lineTo(8 - swing, 0);
  ctx.stroke();
  // Overalls and shirt.
  ctx.fillStyle = '#3a4a6b';
  roundRect(ctx, -20, -88, 40, 46, 8);
  ctx.fill();
  ctx.fillStyle = '#c94f3d';
  ctx.fillRect(-22, -96, 44, 16);
  ctx.fillStyle = '#3a4a6b';
  ctx.fillRect(-16, -96, 7, 16);
  ctx.fillRect(9, -96, 7, 16);
  // Arms, one waving a pitchfork.
  ctx.strokeStyle = '#c98d5f';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(18, -90);
  ctx.lineTo(34, -64);
  ctx.stroke();
  ctx.strokeStyle = '#8a8f98';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(34, -64);
  ctx.lineTo(52, -104);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(46, -98);
  ctx.lineTo(58, -112);
  ctx.moveTo(52, -104);
  ctx.lineTo(60, -100);
  ctx.stroke();
  // Head, straw hat, moustache, and a face that means business.
  ctx.fillStyle = '#c98d5f';
  ctx.beginPath();
  ctx.arc(0, -106, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8c96a';
  ctx.beginPath();
  ctx.ellipse(0, -116, 24, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-13, -132, 26, 16);
  ctx.fillStyle = '#5d3a1a';
  ctx.fillRect(-9, -102, 18, 4);
  ctx.fillStyle = '#1c1410';
  ctx.beginPath();
  ctx.arc(-5, -109, 1.8, 0, Math.PI * 2);
  ctx.arc(5, -109, 1.8, 0, Math.PI * 2);
  ctx.fill();
  if (close) {
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('!', 0, -142);
  }
  ctx.restore();
}

function drawFence(ctx, h) {
  ctx.fillStyle = '#8a5a30';
  ctx.fillRect(h.x, VIEW.groundY - 48, 8, 48);
  ctx.fillRect(h.x + h.width - 8, VIEW.groundY - 48, 8, 48);
  ctx.fillRect(h.x, VIEW.groundY - 44, h.width, 7);
  ctx.fillRect(h.x, VIEW.groundY - 26, h.width, 7);
}

function drawHay(ctx, h) {
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.ellipse(h.x + h.width / 2, VIEW.groundY - 20, h.width / 2, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#a67c2e';
  ctx.lineWidth = 2;
  for (let i = -1; i <= 1; i += 1) {
    ctx.beginPath();
    ctx.ellipse(h.x + h.width / 2, VIEW.groundY - 20, h.width / 2 - 8, 14 + i * 3, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function drawOven(ctx, h, time) {
  // A wood-fired oven someone left burning, door open, hungry for a turkey.
  ctx.fillStyle = '#4a4a52';
  roundRect(ctx, h.x, VIEW.groundY - h.height, h.width, h.height, 8);
  ctx.fill();
  ctx.fillStyle = '#33333a';
  ctx.fillRect(h.x + 6, VIEW.groundY - h.height - 10, h.width - 12, 12);
  const flicker = 0.75 + Math.sin(time * 9 + h.x) * 0.2;
  ctx.fillStyle = `rgba(255, ${Math.floor(120 * flicker)}, 30, 0.95)`;
  roundRect(ctx, h.x + 14, VIEW.groundY - 58, h.width - 28, 50, 6);
  ctx.fill();
  ctx.fillStyle = `rgba(255, 200, 90, ${0.5 + flicker * 0.3})`;
  roundRect(ctx, h.x + 20, VIEW.groundY - 50, h.width - 40, 34, 4);
  ctx.fill();
  // Heat shimmer: a few lazy smoke curls.
  ctx.fillStyle = 'rgba(220, 220, 220, 0.35)';
  for (let i = 0; i < 3; i += 1) {
    const sy = VIEW.groundY - h.height - 18 - ((time * 22 + i * 26) % 70);
    ctx.beginPath();
    ctx.arc(h.x + 18 + i * 20 + Math.sin(time * 2 + i) * 4, sy, 7, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('HOT!', h.x + h.width / 2, VIEW.groundY - h.height + 18);
}

function drawKnife(ctx, h) {
  // A carving knife, hung from a post and swinging at head height. Duck.
  ctx.fillStyle = '#5d3a1a';
  ctx.fillRect(h.x + h.width - 6, VIEW.groundY - 190, 8, 190);
  const sway = Math.sin(h.swing) * 26;
  ctx.save();
  ctx.translate(h.x + h.width / 2, VIEW.groundY - 150);
  ctx.rotate(Math.sin(h.swing) * 0.35);
  ctx.fillStyle = '#6e4420';
  ctx.fillRect(-5, 0, 10, 26);
  ctx.fillStyle = '#cfd6de';
  ctx.beginPath();
  ctx.moveTo(-7, 26);
  ctx.lineTo(7, 26);
  ctx.lineTo(2, 96);
  ctx.lineTo(-2, 96);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.moveTo(-4, 30);
  ctx.lineTo(0, 30);
  ctx.lineTo(-1, 80);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  // A little glint where the blade catches the sun.
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  ctx.beginPath();
  ctx.arc(h.x + sway * 0.4, VIEW.groundY - 92, 3, 0, Math.PI * 2);
  ctx.fill();
}

function drawCorn(ctx, p) {
  const y = VIEW.groundY - p.y - p.height;
  ctx.fillStyle = '#f2c230';
  ctx.beginPath();
  ctx.ellipse(p.x + 15, y + 17, 11, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d9a41f';
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.ellipse(p.x + 15, y + 8 + i * 9, 8, 3, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#4e7a35';
  ctx.beginPath();
  ctx.ellipse(p.x + 6, y + 8, 5, 12, -0.5, 0, Math.PI * 2);
  ctx.ellipse(p.x + 24, y + 8, 5, 12, 0.5, 0, Math.PI * 2);
  ctx.fill();
}

function drawFeather(ctx, p, time) {
  const y = VIEW.groundY - p.y - p.height + Math.sin(time * 3 + p.x) * 5;
  ctx.save();
  ctx.translate(p.x + 13, y + 15);
  ctx.rotate(Math.sin(time * 2) * 0.3);
  ctx.fillStyle = '#e8b64c';
  ctx.beginPath();
  ctx.ellipse(0, 0, 8, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.ellipse(0, -4, 4, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawHud(ctx, world, best) {
  ctx.fillStyle = 'rgba(20, 16, 24, 0.55)';
  roundRect(ctx, 14, 12, 300, 64, 10);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 22px sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(`SCORE ${Math.floor(world.score)}`, 28, 38);
  ctx.font = '16px sans-serif';
  ctx.fillStyle = '#ffd98a';
  ctx.fillText(`BEST ${Math.floor(best)}`, 28, 62);

  // Distance to the forest gate, with a little gate at the end.
  const barX = 330;
  const barW = 620;
  const progress = Math.min(world.distance / ESCAPE_DISTANCE, 1);
  ctx.fillStyle = 'rgba(20, 16, 24, 0.55)';
  roundRect(ctx, barX - 8, 14, barW + 16, 40, 10);
  ctx.fill();
  ctx.fillStyle = '#3d5a2e';
  roundRect(ctx, barX, 26, barW, 16, 8);
  ctx.fill();
  ctx.fillStyle = '#7ec850';
  roundRect(ctx, barX, 26, barW * progress, 16, 8);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${Math.floor(world.distance)} m / ${ESCAPE_DISTANCE} m to the forest`, barX + barW / 2, 38);
  ctx.fillStyle = '#7ec850';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText('🌲', barX + barW + 22, 42);

  // Three hearts, or however many the turkey has left.
  drawHearts(ctx, world.hearts);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText('LIVES', 990, 66);
}

/** Little hearts for the lives left; lost ones go dark. */
function drawHearts(ctx, hearts) {
  ctx.textAlign = 'left';
  for (let i = 0; i < 3; i += 1) {
    ctx.font = '28px sans-serif';
    ctx.fillText(hearts > i ? '❤️' : '🖤', 990 + i * 40, 44);
  }
}

function drawEndCard(ctx, title, lines, accent) {
  ctx.fillStyle = 'rgba(20, 12, 20, 0.72)';
  roundRect(ctx, 290, 96, 700, 288, 18);
  ctx.fill();
  ctx.strokeStyle = accent;
  ctx.lineWidth = 3;
  roundRect(ctx, 290, 96, 700, 288, 18);
  ctx.stroke();
  ctx.fillStyle = accent;
  ctx.font = 'bold 44px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, 640, 168);
  ctx.fillStyle = '#fff';
  ctx.font = '20px sans-serif';
  lines.forEach((line, i) => ctx.fillText(line, 640, 214 + i * 32));
}

export function render(ctx, world, screen, best) {
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  const time = world.time;
  drawSky(ctx, time);
  drawFarm(ctx, world.distance);
  drawGround(ctx, world.distance);

  // The forest gate waits at the end of the run.
  if (world.distance > ESCAPE_DISTANCE - 120) {
    const gateX = VIEW.width - (ESCAPE_DISTANCE - world.distance) * 20 - 40;
    ctx.fillStyle = '#3d5a2e';
    ctx.fillRect(gateX, VIEW.groundY - 150, 14, 150);
    ctx.fillRect(gateX + 110, VIEW.groundY - 150, 14, 150);
    ctx.fillStyle = '#6b8f3d';
    ctx.fillRect(gateX, VIEW.groundY - 158, 124, 14);
    ctx.fillStyle = '#ffd98a';
    ctx.font = 'bold 18px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('FOREST', gateX + 62, VIEW.groundY - 168);
  }

  for (const p of world.pickups) {
    if (p.taken) continue;
    if (p.kind === 'corn') drawCorn(ctx, p);
    else drawFeather(ctx, p, time);
  }
  for (const h of world.hazards) {
    if (h.kind === 'fence') drawFence(ctx, h);
    else if (h.kind === 'hay') drawHay(ctx, h);
    else if (h.kind === 'oven') drawOven(ctx, h, time);
    else if (h.kind === 'knife') drawKnife(ctx, h);
  }

  // The farmer trails the turkey by his gap; when he is close, you feel it.
  const farmerX = TURKEY.x - world.farmerGap;
  if (farmerX + FARMER.width > -20) {
    drawFarmer(ctx, farmerX, VIEW.groundY, time * 10, world.farmerGap < 60);
  }

  const blink = Math.floor(time * 2) % 5 === 4;
  const flashing = world.invuln > 0 && Math.floor(time * 12) % 2 === 0;
  if (!flashing) {
    drawTurkey(ctx, TURKEY.x, VIEW.groundY, world.turkeyY, world.sliding, time * 11, blink);
  }

  if (screen === SCREEN_PLAY || screen === SCREEN_OVER) drawHud(ctx, world, best);

  if (screen === SCREEN_TITLE) {
    ctx.fillStyle = 'rgba(20, 12, 20, 0.45)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    ctx.fillStyle = '#ffd98a';
    ctx.font = 'bold 64px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('GOBBLE DASH', 640, 110);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText('The Great Turkey Escape', 640, 148);
    ctx.font = '19px sans-serif';
    ctx.fillText('Thanksgiving is coming. The farmer is coming faster.', 640, 196);
    ctx.fillText('Jump the fences and the oven. Duck the carving knife.', 640, 224);
    ctx.fillText('Grab the corn. Reach the forest, 1000 m away, and live.', 640, 252);
    ctx.fillStyle = '#7ec850';
    roundRect(ctx, 445, 286, 390, 54, 12);
    ctx.fill();
    ctx.fillStyle = '#12210a';
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText('CLICK OR PRESS SPACE TO RUN', 640, 321);
    ctx.fillStyle = '#ffd98a';
    ctx.font = '16px sans-serif';
    ctx.fillText('SPACE / ↑ / CLICK — jump (twice, if you must)      ↓ — slide under the knife', 640, 372);
    ctx.fillText('Three stumbles and the farmer has you. Three hearts, one turkey, no pressure.', 640, 398);
  }

  if (screen === SCREEN_OVER && world.over === 'caught') {
    drawEndCard(ctx, 'CAUGHT!', [
      `The farmer got you at ${Math.floor(world.distance)} m.`,
      `Score ${Math.floor(world.score)}  •  Corn ${world.cornCollected}  •  Stumbles ${world.stumbles}`,
      'Thanksgiving dinner is served. Press R or click to run again.',
    ], '#d9382b');
  }
  if (screen === SCREEN_OVER && world.over === 'escaped') {
    drawEndCard(ctx, 'ESCAPED!', [
      `You made the forest — ${Math.floor(world.distance)} m, free at last.`,
      `Score ${Math.floor(world.score)}  •  Corn ${world.cornCollected}  •  Feathers ${world.feathers}`,
      'No turkey was harmed. Press R or click to run again.',
    ], '#7ec850');
  }
}
