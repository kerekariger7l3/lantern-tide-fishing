// All drawing: dawn harbor, fisher, fish, line, HUD, log, shop, panels.
import { VIEW, WATER_Y, FLOOR_Y, ROD_TIP, LOG_X, QUOTA_COINS, DAY_SECONDS, SHOP, COLORS } from './config.js';
import { W, quotaMet } from './world.js';
import { clamp } from './random.js';
import { isMuted } from './audio.js';

const FONT = '"Trebuchet MS", "Segoe UI", Verdana, sans-serif';

function text(ctx, str, x, y, size, color, align, bold) {
  ctx.font = (bold === false ? '' : 'bold ') + size + 'px ' + FONT;
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}

function panel(ctx, x, y, w, h, radius) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius || 14);
  ctx.fillStyle = COLORS.panel;
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = COLORS.panelEdge;
  ctx.stroke();
}

function skyAndSea(ctx) {
  const dayFrac = W.phase === 'start' ? 0.12 : 1 - W.dayLeft / DAY_SECONDS;
  const sky = ctx.createLinearGradient(0, 0, 0, WATER_Y);
  sky.addColorStop(0, dayFrac > 0.8 ? '#3a4a7a' : '#7fb2d9');
  sky.addColorStop(0.55, '#f7c98b');
  sky.addColorStop(1, '#ffe3ae');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW.w, WATER_Y);

  // Low sun with glow, sinking as the day runs out.
  const sunX = 830;
  const sunY = 118 + dayFrac * 34;
  const glow = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, 130);
  glow.addColorStop(0, 'rgba(255, 214, 120, 0.95)');
  glow.addColorStop(0.35, 'rgba(255, 180, 90, 0.45)');
  glow.addColorStop(1, 'rgba(255, 180, 90, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(sunX - 140, 0, 280, WATER_Y);
  ctx.beginPath();
  ctx.arc(sunX, sunY, 30, 0, Math.PI * 2);
  ctx.fillStyle = '#ffdf8e';
  ctx.fill();

  // Distant hills and a striped lighthouse.
  ctx.fillStyle = '#5d7d8c';
  ctx.beginPath();
  ctx.moveTo(430, WATER_Y);
  ctx.quadraticCurveTo(560, 92, 700, WATER_Y);
  ctx.quadraticCurveTo(900, 78, 1040, WATER_Y);
  ctx.lineTo(430, WATER_Y);
  ctx.fill();
  ctx.fillStyle = '#47616e';
  ctx.beginPath();
  ctx.moveTo(920, WATER_Y);
  ctx.quadraticCurveTo(1060, 100, 1280, WATER_Y);
  ctx.lineTo(1280, WATER_Y);
  ctx.fill();
  const lx = 916;
  ctx.fillStyle = '#f4f0e6';
  ctx.fillRect(lx, 58, 20, 100);
  ctx.fillStyle = '#d64541';
  ctx.fillRect(lx, 76, 20, 15);
  ctx.fillRect(lx, 106, 20, 15);
  ctx.fillRect(lx - 3, 48, 26, 12);
  ctx.fillStyle = '#ffe9a3';
  ctx.beginPath();
  ctx.arc(lx + 10, 54, 6, 0, Math.PI * 2);
  ctx.fill();
  const beam = ctx.createLinearGradient(lx, 54, lx - 240, 110);
  beam.addColorStop(0, 'rgba(255, 233, 163, 0.35)');
  beam.addColorStop(1, 'rgba(255, 233, 163, 0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(lx + 4, 50);
  ctx.lineTo(lx - 240, 92);
  ctx.lineTo(lx - 240, 128);
  ctx.lineTo(lx + 4, 60);
  ctx.fill();

  // Layered water: bright surface, deepening bands.
  const sea = ctx.createLinearGradient(0, WATER_Y, 0, VIEW.h);
  sea.addColorStop(0, '#2e9db8');
  sea.addColorStop(0.3, '#1c7d9c');
  sea.addColorStop(0.65, '#125e82');
  sea.addColorStop(1, '#0a4066');
  ctx.fillStyle = sea;
  ctx.fillRect(0, WATER_Y, VIEW.w, VIEW.h - WATER_Y);

  // Sun path sparkle on the surface: short broken glints, not rungs.
  ctx.strokeStyle = 'rgba(255, 226, 150, 0.55)';
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  for (let i = 0; i < 30; i++) {
    const y = WATER_Y + 6 + i * 6.4;
    const spread = 30 + i * 6;
    const seedOff = Math.sin(i * 12.9898) * 0.5;
    const cx = sunX + seedOff * spread + Math.sin(W.time * 2.4 + i * 1.7) * 10;
    const len = 12 + ((i * 29) % 26);
    ctx.beginPath();
    ctx.moveTo(cx - len / 2, y);
    ctx.lineTo(cx + len / 2, y);
    ctx.stroke();
  }
  // Gentle wave lines across the surface.
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.lineWidth = 2.5;
  for (let row = 0; row < 3; row++) {
    ctx.beginPath();
    for (let x = 250; x <= 1280; x += 16) {
      const y = WATER_Y + 3 + row * 9 + Math.sin(x * 0.045 + W.time * 2.2 + row) * 2.4;
      if (x === 250) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  // Light rays slanting into the depths.
  ctx.fillStyle = 'rgba(180, 235, 255, 0.07)';
  for (let i = 0; i < 5; i++) {
    const x = 420 + i * 140 + Math.sin(W.time * 0.5 + i) * 12;
    ctx.beginPath();
    ctx.moveTo(x, WATER_Y);
    ctx.lineTo(x + 46, WATER_Y);
    ctx.lineTo(x + 130, FLOOR_Y);
    ctx.lineTo(x + 40, FLOOR_Y);
    ctx.fill();
  }
  seabed(ctx);
}

function seabed(ctx) {
  ctx.fillStyle = '#c9b183';
  ctx.beginPath();
  ctx.moveTo(0, FLOOR_Y + 8);
  for (let x = 0; x <= VIEW.w; x += 64) {
    ctx.quadraticCurveTo(x + 32, FLOOR_Y - 6 + Math.sin(x * 0.02) * 5, x + 64, FLOOR_Y + 6);
  }
  ctx.lineTo(VIEW.w, VIEW.h);
  ctx.lineTo(0, VIEW.h);
  ctx.fill();
  // Rocks.
  ctx.fillStyle = '#5c6b72';
  for (const [x, w, h] of [[352, 74, 30], [612, 96, 38], [880, 70, 26], [1180, 90, 34]]) {
    ctx.beginPath();
    ctx.ellipse(x, FLOOR_Y + 8, w / 2, h / 2, 0, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#75858c';
    ctx.beginPath();
    ctx.ellipse(x - w / 6, FLOOR_Y - h / 4, w / 4, h / 3.4, -0.3, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#5c6b72';
  }
  // Seaweed swaying.
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  for (let i = 0; i < 14; i++) {
    const x = 330 + i * 68 + ((i * 37) % 23);
    const hgt = 52 + ((i * 53) % 58);
    ctx.strokeStyle = i % 2 ? '#1f8a5b' : '#27a56e';
    ctx.beginPath();
    ctx.moveTo(x, FLOOR_Y + 10);
    ctx.quadraticCurveTo(
      x + Math.sin(W.time * 1.4 + i * 1.3) * 13, FLOOR_Y - hgt / 2,
      x + Math.sin(W.time * 1.4 + i * 1.3 + 0.7) * 20, FLOOR_Y - hgt);
    ctx.stroke();
  }
  // Bubbles rising.
  ctx.strokeStyle = 'rgba(220, 245, 255, 0.65)';
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 22; i++) {
    const x = 340 + ((i * 173) % 640);
    const rise = (W.time * (14 + (i % 5) * 5) + i * 61) % 250;
    const y = FLOOR_Y - rise;
    if (y < WATER_Y + 14) continue;
    ctx.beginPath();
    ctx.arc(x + Math.sin(W.time * 3 + i) * 4, y, 2.4 + (i % 3), 0, Math.PI * 2);
    ctx.stroke();
  }
}

function dockAndFisher(ctx) {
  // Wooden dock on posts.
  ctx.fillStyle = '#6e4a2f';
  for (const x of [26, 108, 190, 262]) ctx.fillRect(x, WATER_Y - 6, 15, 120);
  ctx.fillStyle = '#8a5a36';
  ctx.fillRect(0, WATER_Y - 22, 300, 20);
  ctx.fillStyle = '#a06a3e';
  for (let x = 4; x < 300; x += 42) ctx.fillRect(x, WATER_Y - 22, 36, 7);
  ctx.strokeStyle = 'rgba(60, 36, 18, 0.55)';
  ctx.lineWidth = 2;
  for (let x = 40; x < 300; x += 42) {
    ctx.beginPath(); ctx.moveTo(x, WATER_Y - 22); ctx.lineTo(x, WATER_Y - 2); ctx.stroke();
  }
  // Little boat bobbing beside the dock.
  const bob = Math.sin(W.time * 1.8) * 3;
  ctx.fillStyle = '#b8452e';
  ctx.beginPath();
  ctx.moveTo(28, WATER_Y + 16 + bob);
  ctx.lineTo(168, WATER_Y + 16 + bob);
  ctx.lineTo(142, WATER_Y + 44 + bob);
  ctx.lineTo(56, WATER_Y + 44 + bob);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8f3120';
  ctx.fillRect(28, WATER_Y + 12 + bob, 140, 8);
  ctx.fillStyle = '#f4e3c2';
  ctx.fillRect(86, WATER_Y - 2 + bob, 30, 16);

  // Lantern post with warm glow (brighter with lantern oil).
  const glowR = 46 + W.upgrades.oil * 26;
  const lg = ctx.createRadialGradient(66, 92, 3, 66, 92, glowR);
  lg.addColorStop(0, 'rgba(255, 196, 86, 0.85)');
  lg.addColorStop(1, 'rgba(255, 196, 86, 0)');
  ctx.fillStyle = lg;
  ctx.fillRect(66 - glowR, 92 - glowR, glowR * 2, glowR * 2);
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(62, 92, 8, WATER_Y - 92 - 18);
  ctx.fillStyle = '#2e2a26';
  ctx.fillRect(54, 76, 24, 30);
  ctx.fillStyle = '#ffd76e';
  ctx.fillRect(58, 80, 16, 22);

  // The fisher: coat, hat, arms to the rod.
  const fx = 238;
  const fy = WATER_Y - 22;
  const lean = W.phase === 'charge' ? -6 : W.phase === 'reel' ? 5 : 0;
  ctx.strokeStyle = '#33566b';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(fx - 4, fy - 34); ctx.lineTo(fx - 12, fy); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(fx + 6, fy - 34); ctx.lineTo(fx + 16, fy); ctx.stroke();
  ctx.fillStyle = '#e8a13a';
  ctx.beginPath();
  ctx.roundRect(fx - 17 + lean * 0.4, fy - 66, 36, 42, 12);
  ctx.fill();
  ctx.fillStyle = '#c47f24';
  ctx.fillRect(fx - 17 + lean * 0.4, fy - 36, 36, 7);
  ctx.beginPath();
  ctx.arc(fx + 2 + lean * 0.6, fy - 78, 14, 0, Math.PI * 2);
  ctx.fillStyle = '#f0bd93';
  ctx.fill();
  ctx.fillStyle = '#b8452e';
  ctx.beginPath();
  ctx.ellipse(fx + 2 + lean * 0.6, fy - 88, 23, 6.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(fx - 10 + lean * 0.6, fy - 102, 24, 14);
  // Arms reaching to the rod grip.
  ctx.strokeStyle = '#e8a13a';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(fx + 12 + lean * 0.4, fy - 66);
  ctx.lineTo(272, fy - 52);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(fx + 10 + lean * 0.4, fy - 56);
  ctx.lineTo(258, fy - 42);
  ctx.stroke();
  // Rod, bending under tension.
  const bend = W.phase === 'reel' ? W.tension * 0.22 : W.phase === 'charge' ? W.power * 0.08 : 4;
  ctx.strokeStyle = '#5a3d22';
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(252, fy - 38);
  ctx.quadraticCurveTo(292, fy - 74 + bend * 0.5, ROD_TIP.x, ROD_TIP.y + bend);
  ctx.stroke();
  return { x: ROD_TIP.x, y: ROD_TIP.y + bend };
}

export function drawFish(ctx, fish, scale) {
  const sp = fish.sp;
  const s = (scale || 1) * sp.size;
  const wag = Math.sin(fish.phase) * 0.35;
  ctx.save();
  ctx.translate(fish.x, fish.y);
  ctx.scale(fish.dir * s, s);
  const long = sp.id === 'eel' ? 1.7 : sp.id === 'puffer' ? 0.8 : 1;
  const tall = sp.id === 'puffer' ? 1.25 : sp.id === 'eel' ? 0.5 : 1;
  // Tail.
  ctx.fillStyle = sp.fin;
  ctx.save();
  ctx.translate(-30 * long, 0);
  ctx.rotate(wag);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(-22, -15 * tall);
  ctx.lineTo(-17, 0);
  ctx.lineTo(-22, 15 * tall);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  // Body.
  const grad = ctx.createLinearGradient(0, -18 * tall, 0, 18 * tall);
  grad.addColorStop(0, sp.body);
  grad.addColorStop(1, sp.belly);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.ellipse(0, 0, 34 * long, 17 * tall, 0, 0, Math.PI * 2);
  ctx.fill();
  // Pattern.
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(0, 0, 34 * long, 17 * tall, 0, 0, Math.PI * 2);
  ctx.clip();
  if (sp.pattern === 'spots') {
    ctx.fillStyle = 'rgba(255, 246, 227, 0.9)';
    for (const [x, y, r] of [[-14, -6, 7], [2, 4, 9], [14, -8, 6], [-2, -11, 5]]) {
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    }
  } else if (sp.pattern === 'stripe' || sp.pattern === 'bands') {
    ctx.fillStyle = sp.fin;
    for (let i = 0; i < 4; i++) ctx.fillRect(-22 * long + i * 13 * long, -18 * tall, 5, 36 * tall);
  } else if (sp.pattern === 'scales') {
    ctx.strokeStyle = 'rgba(122, 79, 20, 0.55)';
    ctx.lineWidth = 2;
    for (let r = 0; r < 3; r++) {
      for (let i = 0; i < 5; i++) {
        ctx.beginPath();
        ctx.arc(-20 + i * 11 + (r % 2) * 5, -9 + r * 9, 6, 0, Math.PI);
        ctx.stroke();
      }
    }
  } else if (sp.pattern === 'stars') {
    ctx.fillStyle = '#c47f24';
    for (const [x, y] of [[-14, -7], [0, 6], [13, -5], [-4, -12], [8, 10]]) {
      ctx.beginPath(); ctx.arc(x, y, 3.4, 0, Math.PI * 2); ctx.fill();
    }
    ctx.strokeStyle = 'rgba(160, 110, 30, 0.8)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 24, Math.sin(a) * 14);
      ctx.lineTo(Math.cos(a) * 31, Math.sin(a) * 19);
      ctx.stroke();
    }
  } else if (sp.pattern === 'glow') {
    ctx.fillStyle = 'rgba(140, 240, 255, 0.95)';
    for (let i = 0; i < 5; i++) {
      ctx.beginPath(); ctx.arc(-20 + i * 10, 6, 2.8, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.restore();
  // Dorsal + side fins.
  ctx.fillStyle = sp.fin;
  ctx.beginPath();
  ctx.moveTo(-8, -15 * tall);
  ctx.quadraticCurveTo(4, -27 * tall, 14, -14 * tall);
  ctx.closePath();
  ctx.fill();
  ctx.save();
  ctx.translate(4, 6);
  ctx.rotate(0.5 + wag * 0.5);
  ctx.beginPath();
  ctx.ellipse(0, 7, 6, 11, 0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Eye and mouth.
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(21 * long, -5, 5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#10222e';
  ctx.beginPath(); ctx.arc(22.5 * long, -5, 2.7, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(16, 34, 46, 0.7)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(30 * long, 3, 4.5, 0.4, 2.2);
  ctx.stroke();
  // Lanternfish lure.
  if (sp.id === 'lantern') {
    ctx.strokeStyle = '#0b3a4a';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(16, -14);
    ctx.quadraticCurveTo(34, -30, 44, -18);
    ctx.stroke();
    const pulse = 0.75 + Math.sin(W.time * 5) * 0.25;
    const lg = ctx.createRadialGradient(44, -16, 1, 44, -16, 20 * pulse);
    lg.addColorStop(0, 'rgba(170, 250, 255, 0.95)');
    lg.addColorStop(1, 'rgba(170, 250, 255, 0)');
    ctx.fillStyle = lg;
    ctx.fillRect(20, -40, 48, 48);
    ctx.fillStyle = '#c8fbff';
    ctx.beginPath(); ctx.arc(44, -16, 4.5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function lineAndBobber(ctx, tip) {
  const b = W.bobber;
  const hooked = W.hooked;
  ctx.strokeStyle = 'rgba(255, 250, 235, 0.92)';
  ctx.lineWidth = 2.2;
  if (hooked) {
    // Taut line straight to the fish's mouth, shaking with tension.
    const shake = (W.tension / 100) * 3;
    const mx = hooked.x + hooked.dir * 30 * hooked.sp.size;
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo(
      (tip.x + mx) / 2, (tip.y + hooked.y) / 2 + 14 - W.tension * 0.12
        + Math.sin(W.time * 30) * shake * 0.4,
      mx, hooked.y);
    ctx.stroke();
    return;
  }
  if (!b) {
    // Idle line dangling from the rod tip.
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo(tip.x + 16, tip.y + 42, tip.x + 10, WATER_Y + 4);
    ctx.stroke();
    drawBobber(ctx, tip.x + 10, WATER_Y + 4);
    return;
  }
  ctx.beginPath();
  ctx.moveTo(tip.x, tip.y);
  const sag = W.phase === 'flying' ? 6 : 34;
  ctx.quadraticCurveTo((tip.x + b.x) / 2, Math.max(tip.y, b.y) + sag, b.x, b.y);
  ctx.stroke();
  drawBobber(ctx, b.x, b.y);
  if (W.phase === 'wait' || W.phase === 'bite') {
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = 2;
    const r = 12 + Math.sin(W.time * 3) * 4;
    ctx.beginPath();
    ctx.ellipse(b.x, WATER_Y + 3, r + 10, 4.5, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  if (W.phase === 'bite') {
    text(ctx, '!', b.x, b.y - 44, 52, COLORS.red, 'center');
    ctx.strokeStyle = COLORS.paper;
    ctx.lineWidth = 2;
    ctx.strokeText('!', b.x, b.y - 44);
  }
}

function drawBobber(ctx, x, y) {
  ctx.fillStyle = '#e23b2e';
  ctx.beginPath(); ctx.arc(x, y, 8, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#fff6e3';
  ctx.beginPath(); ctx.arc(x, y, 8, 0, Math.PI); ctx.fill();
  ctx.fillStyle = '#10222e';
  ctx.fillRect(x - 1.6, y - 15, 3.2, 8);
}

function splashes(ctx) {
  for (const s of W.splashes) {
    const p = s.t / 0.9;
    ctx.strokeStyle = 'rgba(255,255,255,' + (0.85 * (1 - p)).toFixed(2) + ')';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(s.x, s.y + 2, 8 + p * (s.big ? 52 : 30), 3 + p * 8, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = 'rgba(230, 248, 255,' + (0.9 * (1 - p)).toFixed(2) + ')';
    for (let i = 0; i < (s.big ? 9 : 5); i++) {
      const a = -Math.PI / 2 + (i - 4) * 0.32;
      const d = p * (s.big ? 44 : 26);
      ctx.beginPath();
      ctx.arc(s.x + Math.cos(a) * d, s.y + Math.sin(a) * d + p * p * 26, 2.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function aimGuide(ctx, tip) {
  if (W.phase !== 'aim' && W.phase !== 'charge') return;
  const power = W.phase === 'charge' ? W.power : 55;
  const targetX = 400 + (power / 100) * 562;
  ctx.fillStyle = 'rgba(255, 246, 227, 0.9)';
  for (let i = 1; i <= 11; i++) {
    const t = i / 12;
    const x = tip.x + (targetX - tip.x) * t;
    const y = tip.y + (WATER_Y - tip.y) * t - Math.sin(t * Math.PI) * (46 + W.angle * 1.5);
    ctx.beginPath();
    ctx.arc(x, y, 3.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = COLORS.gold;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(targetX, WATER_Y + 3, 20, 6, 0, 0, Math.PI * 2);
  ctx.stroke();
  if (W.phase === 'charge') {
    // Power bar under the HUD strip.
    panel(ctx, 600, 68, 300, 40, 10);
    text(ctx, 'POWER', 618, 89, 19, COLORS.paper);
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    ctx.fillRect(702, 78, 182, 20);
    ctx.fillStyle = W.power > 82 ? COLORS.red : COLORS.gold;
    ctx.fillRect(702, 78, 182 * (W.power / 100), 20);
  }
}

function hud(ctx) {
  // Top strip sits right of the fisher so the dock scene stays visible.
  panel(ctx, 292, 10, 668, 52, 12);
  const mins = Math.floor(W.dayLeft / 60);
  const secs = Math.floor(W.dayLeft % 60);
  const clock = mins + ':' + String(secs).padStart(2, '0');
  text(ctx, '☀ ' + clock, 312, 32, 27, W.dayLeft < 30 ? COLORS.red : COLORS.paper);
  text(ctx, '🐟 Caught ' + W.catches.length, 438, 32, 25, COLORS.paper);
  text(ctx, '◉ ' + W.coins + ' coins', 624, 32, 25, COLORS.gold);
  text(ctx, 'Quota ' + QUOTA_COINS, 812, 32, 25, quotaMet() ? COLORS.green : COLORS.paper);
  // Quota progress bar along the bottom edge of the strip.
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.fillRect(306, 50, 640, 7);
  ctx.fillStyle = quotaMet() ? COLORS.green : COLORS.gold;
  ctx.fillRect(306, 50, 640 * clamp(W.coins / QUOTA_COINS, 0, 1), 7);
  if (W.phase === 'start' || W.phase === 'end') return;
  const up = 'Bait Lv' + W.upgrades.bait + ' · Line Lv' + W.upgrades.line
    + ' · Oil Lv' + W.upgrades.oil + (isMuted() ? ' · muted' : '');
  ctx.font = 'bold 17px ' + FONT;
  const uw = ctx.measureText(up).width + 28;
  ctx.fillStyle = 'rgba(8, 32, 46, 0.78)';
  ctx.beginPath(); ctx.roundRect(292, 68, uw, 30, 9); ctx.fill();
  text(ctx, up, 306, 84, 17, 'rgba(255,246,227,0.95)');
}

function dayLog(ctx) {
  const x = LOG_X;
  panel(ctx, x, 10, 256, 460, 14);
  text(ctx, 'DAY LOG', x + 128, 36, 26, COLORS.gold, 'center');
  text(ctx, 'what the day is worth', x + 128, 60, 15, 'rgba(255,246,227,0.8)', 'center', false);
  ctx.strokeStyle = 'rgba(255,201,77,0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x + 16, 76); ctx.lineTo(x + 240, 76); ctx.stroke();
  if (W.catches.length === 0) {
    text(ctx, 'No catches yet.', x + 128, 112, 19, COLORS.paper, 'center');
    text(ctx, 'Cast out and hook one!', x + 128, 140, 17, 'rgba(255,246,227,0.8)', 'center', false);
  } else {
    const rows = W.catches.slice(-8);
    rows.forEach((c, i) => {
      const y = 100 + i * 34;
      ctx.fillStyle = c.color;
      ctx.beginPath(); ctx.arc(x + 24, y, 9, 0, Math.PI * 2); ctx.fill();
      text(ctx, c.name, x + 40, y, c.name.length > 13 ? 14 : 17, COLORS.paper);
      text(ctx, c.kg.toFixed(1) + 'kg', x + 198, y, 15, 'rgba(255,246,227,0.85)', 'right');
      text(ctx, '+' + c.value, x + 242, y, 19, COLORS.gold, 'right');
    });
  }
  const totalY = 392;
  ctx.strokeStyle = 'rgba(255,201,77,0.5)';
  ctx.beginPath(); ctx.moveTo(x + 16, totalY - 22); ctx.lineTo(x + 240, totalY - 22); ctx.stroke();
  text(ctx, 'Caught: ' + W.catches.length + ' fish', x + 18, totalY, 20, COLORS.paper);
  text(ctx, 'Day worth: ' + W.coins + ' / ' + QUOTA_COINS, x + 18, totalY + 30, 21,
    quotaMet() ? COLORS.green : COLORS.gold);
  text(ctx, quotaMet() ? '★ QUOTA MET ★' : 'Quota: earn ' + QUOTA_COINS + ' coins',
    x + 128, totalY + 58, 18, quotaMet() ? COLORS.green : 'rgba(255,246,227,0.85)', 'center');
}

function tensionMeter(ctx) {
  if (W.phase !== 'reel' || !W.hooked) return;
  const x = 330;
  const y = 392;
  const w = 620;
  panel(ctx, x - 16, y - 64, w + 32, 130, 14);
  text(ctx, 'REELING: ' + W.hooked.sp.name + ' · ' + W.hooked.kg.toFixed(1) + ' kg',
    x + w / 2, y - 44, 24, COLORS.paper, 'center');
  // Tension track with green zone.
  ctx.fillStyle = '#274b5e';
  ctx.fillRect(x, y - 8, w, 26);
  ctx.fillStyle = 'rgba(61, 220, 132, 0.85)';
  ctx.fillRect(x + w * 0.35, y - 8, w * 0.4, 26);
  ctx.fillStyle = 'rgba(255, 90, 78, 0.9)';
  ctx.fillRect(x + w * 0.88, y - 8, w * 0.12, 26);
  text(ctx, 'SLACK', x + 8, y + 5, 15, COLORS.paper);
  text(ctx, 'GREEN = FAST', x + w * 0.55, y + 5, 16, '#0b3a24', 'center');
  text(ctx, 'SNAP!', x + w - 8, y + 5, 15, '#ffffff', 'right');
  const nx = x + (W.tension / 100) * w;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(nx, y - 12);
  ctx.lineTo(nx - 10, y - 27);
  ctx.lineTo(nx + 10, y - 27);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(nx - 3, y - 10, 6, 30);
  // Progress to the dock.
  text(ctx, 'To dock', x, y + 40, 17, COLORS.paper);
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.fillRect(x + 86, y + 30, w - 86, 18);
  ctx.fillStyle = COLORS.gold;
  ctx.fillRect(x + 86, y + 30, (w - 86) * (W.progress / 100), 18);
  text(ctx, Math.round(W.progress) + '%', x + w - 8, y + 40, 18, COLORS.ink, 'right');
  // Name tag floating over the hooked fish.
  const f = W.hooked;
  const label = f.sp.name + ' on the line!';
  ctx.font = 'bold 21px ' + FONT;
  const tw = ctx.measureText(label).width + 26;
  const lx = clamp(f.x - tw / 2, 306, 1000 - tw);
  const ly = Math.max(96, f.y - 64);
  panel(ctx, lx, ly - 19, tw, 38, 10);
  text(ctx, label, lx + tw / 2, ly, 21, COLORS.gold, 'center');
}

function shopPanel(ctx) {
  if (!W.shopOpen) return;
  panel(ctx, 300, 96, 640, 300, 18);
  text(ctx, 'HARBOR SHOP', 620, 134, 34, COLORS.gold, 'center');
  text(ctx, 'You have ' + W.coins + ' coins · press 1 / 2 / 3 to buy · B to close',
    620, 166, 19, COLORS.paper, 'center', false);
  SHOP.forEach((item, i) => {
    const y = 214 + i * 58;
    const level = W.upgrades[item.id];
    const maxed = level >= item.max;
    const afford = W.coins >= item.cost;
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.beginPath(); ctx.roundRect(332, y - 25, 576, 50, 10); ctx.fill();
    text(ctx, item.key, 362, y, 26, COLORS.gold, 'center');
    text(ctx, item.name + '  Lv ' + level + '/' + item.max, 396, y - 9, 22, COLORS.paper);
    text(ctx, item.blurb, 396, y + 15, 16, 'rgba(255,246,227,0.8)', 'left', false);
    text(ctx, maxed ? 'MAX' : item.cost + ' coins', 888, y, 23,
      maxed ? COLORS.green : afford ? COLORS.gold : COLORS.red, 'right');
  });
}

function banner(ctx) {
  if (W.bannerT <= 0 || !W.banner || W.phase === 'start' || W.phase === 'end') return;
  ctx.font = 'bold 25px ' + FONT;
  const tw = ctx.measureText(W.banner).width + 44;
  const x = clamp(620 - tw / 2, 16, 1000 - tw);
  panel(ctx, x, 104, tw, 48, 12);
  text(ctx, W.banner, x + tw / 2, 129, 25, COLORS.paper, 'center');
}

function hintLine(ctx) {
  if (W.phase === 'start' || W.phase === 'end' || W.shopOpen) return;
  let hint = '';
  if (W.phase === 'aim') hint = '↑↓ aim · HOLD Space / mouse to charge · B shop · P pause';
  else if (W.phase === 'charge') hint = 'Release to cast!';
  else if (W.phase === 'wait') hint = 'Wait for the bite… (click to reel back in)';
  else if (W.phase === 'bite') hint = 'BITE! Press Space / click NOW to hook it!';
  else if (W.phase === 'reel') hint = 'HOLD to reel · RELEASE to ease tension · stay in the GREEN';
  else if (W.phase === 'caught') hint = 'Sold at the dock! Press B for the shop.';
  if (!hint) return;
  ctx.font = 'bold 20px ' + FONT;
  const tw = ctx.measureText(hint).width + 36;
  ctx.fillStyle = 'rgba(8, 32, 46, 0.78)';
  ctx.beginPath(); ctx.roundRect(620 - tw / 2, 440, tw, 34, 10); ctx.fill();
  text(ctx, hint, 620, 458, 20, COLORS.paper, 'center');
}

function startScreen(ctx) {
  panel(ctx, 302, 66, 618, 366, 20);
  text(ctx, 'LANTERN TIDE', 611, 114, 60, COLORS.gold, 'center');
  text(ctx, 'One dawn. One rod. Earn ' + QUOTA_COINS + ' coins before dusk.',
    611, 154, 23, COLORS.paper, 'center');
  const lines = [
    '↑ ↓  aim your cast',
    'HOLD Space / mouse — charge power, release to cast',
    'When the bobber dips and “!” pops — press Space to HOOK',
    'HOLD to reel, RELEASE to ease — keep tension in the GREEN',
    'Red tension snaps the line · slack lets the fish escape',
    'B — harbor shop: better bait, strong line, lantern oil',
    'R restart · P pause · M mute',
  ];
  lines.forEach((line, i) => {
    text(ctx, line, 611, 194 + i * 29, 20, i === 2 || i === 3 ? COLORS.gold : COLORS.paper,
      'center', i >= 2 && i <= 3);
  });
  const pulse = 0.75 + Math.sin(W.time * 4) * 0.25;
  ctx.globalAlpha = pulse;
  text(ctx, '▶  Press Space or click to start fishing', 611, 194 + lines.length * 29 + 8,
    25, COLORS.green, 'center');
  ctx.globalAlpha = 1;
}

function endScreen(ctx) {
  panel(ctx, 262, 66, 700, 382, 20);
  const met = quotaMet();
  text(ctx, met ? '★ QUOTA MET! ★' : 'DUSK AT THE HARBOR', 612, 104, 44,
    met ? COLORS.green : COLORS.gold, 'center');
  text(ctx, met
    ? 'The lanterns are lit and the day paid off.'
    : 'The day is done — the quota slipped away this time.',
    612, 140, 21, COLORS.paper, 'center', false);
  const rows = W.catches.slice(0, 7);
  if (rows.length === 0) {
    text(ctx, 'No fish caught today.', 612, 180, 24, COLORS.paper, 'center');
  }
  rows.forEach((c, i) => {
    const y = 174 + i * 30;
    ctx.fillStyle = c.color;
    ctx.beginPath(); ctx.arc(360, y, 10, 0, Math.PI * 2); ctx.fill();
    text(ctx, c.name, 384, y, 22, COLORS.paper);
    text(ctx, c.kg.toFixed(1) + ' kg', 640, y, 20, 'rgba(255,246,227,0.85)');
    text(ctx, '+' + c.value + ' coins', 856, y, 22, COLORS.gold, 'right');
  });
  if (W.catches.length > 7) {
    text(ctx, '…and ' + (W.catches.length - 7) + ' more in the log',
      612, 174 + 7 * 30, 18, 'rgba(255,246,227,0.8)', 'center', false);
  }
  const best = W.catches.reduce((a, c) => (!a || c.value > a.value ? c : a), null);
  const ty = 410;
  ctx.strokeStyle = 'rgba(255,201,77,0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(320, ty - 34); ctx.lineTo(904, ty - 34); ctx.stroke();
  text(ctx, 'Caught ' + W.catches.length + ' fish · Day worth ' + W.coins + ' / ' + QUOTA_COINS + ' coins',
    612, ty - 8, 25, met ? COLORS.green : COLORS.paper, 'center');
  text(ctx, (best ? 'Best fish: ' + best.name + ' (+' + best.value + ') · ' : '')
    + 'Press R or click to fish another day', 612, ty + 24, 20, COLORS.gold, 'center');
}

export function render(ctx) {
  skyAndSea(ctx);
  for (const f of W.fishes) {
    if (f !== W.hooked) drawFish(ctx, f, 1);
  }
  const tip = dockAndFisher(ctx);
  aimGuide(ctx, tip);
  lineAndBobber(ctx, tip);
  if (W.hooked) drawFish(ctx, W.hooked, 1.18);
  splashes(ctx);
  hud(ctx);
  dayLog(ctx);
  tensionMeter(ctx);
  banner(ctx);
  hintLine(ctx);
  shopPanel(ctx);
  if (W.phase === 'start') startScreen(ctx);
  if (W.phase === 'end') endScreen(ctx);
  if (W.paused) {
    ctx.fillStyle = 'rgba(6, 24, 36, 0.55)';
    ctx.fillRect(0, 0, VIEW.w, VIEW.h);
    text(ctx, 'PAUSED — press P to resume', 640, 240, 40, COLORS.paper, 'center');
  }
}
