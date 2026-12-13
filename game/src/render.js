// Lantern Tide painting: a dusk lagoon, a lantern-lit pier, and a wooden catch-log
// board that always shows what the day has been worth. Everything is canvas shapes.

import { DAY_SECONDS, GOAL_COINS, PIER, RARITY_COLOR, TIPS, UPGRADES, VIEW, WATER_Y } from "./config.js";
import { zoneOfX } from "./state.js";

const PANEL_X = 1002;
const INK = "#17303e";
const PAPER = "#fff3d6";

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, color, align = "left", weight = 700) {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.fillText(str, x, y);
}

function ellipse(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

// A single fish, drawn facing left (toward the pier) unless flip is set.
export function drawFish(ctx, x, y, size, fish, angle = 0, flip = false, alpha = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  if (flip) ctx.scale(-1, 1);
  ctx.globalAlpha = alpha;
  const L = 54 * size, H = 21 * size;
  // tail
  ctx.fillStyle = fish.fin;
  ctx.beginPath();
  ctx.moveTo(L * 0.42, 0);
  ctx.lineTo(L * 0.78, -H * 0.95);
  ctx.quadraticCurveTo(L * 0.62, 0, L * 0.78, H * 0.95);
  ctx.closePath();
  ctx.fill();
  // body
  const grad = ctx.createLinearGradient(0, -H, 0, H);
  grad.addColorStop(0, fish.body);
  grad.addColorStop(0.62, fish.body);
  grad.addColorStop(1, fish.belly);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(-L * 0.55, 0);
  ctx.quadraticCurveTo(-L * 0.2, -H * 1.05, L * 0.28, -H * 0.62);
  ctx.quadraticCurveTo(L * 0.55, -H * 0.2, L * 0.5, 0);
  ctx.quadraticCurveTo(L * 0.55, H * 0.2, L * 0.28, H * 0.62);
  ctx.quadraticCurveTo(-L * 0.2, H * 1.05, -L * 0.55, 0);
  ctx.fill();
  ctx.strokeStyle = "rgba(20,40,50,0.35)";
  ctx.lineWidth = 1.6 * size;
  ctx.stroke();
  // patterns, clipped to the body path just drawn
  ctx.save();
  ctx.clip();
  if (fish.pattern === "bars") {
    ctx.fillStyle = "rgba(20,40,30,0.35)";
    for (let i = 0; i < 4; i++) ctx.fillRect(-L * 0.25 + i * L * 0.18, -H, L * 0.07, H * 2);
  } else if (fish.pattern === "spots") {
    ctx.fillStyle = "rgba(255,150,120,0.8)";
    for (let i = 0; i < 9; i++) ellipse(ctx, -L * 0.35 + (i % 5) * L * 0.17, -H * 0.45 + Math.floor(i / 5) * H * 0.7, 3.2 * size, 3.2 * size, "rgba(255,150,120,0.85)");
  } else if (fish.pattern === "koi") {
    ellipse(ctx, -L * 0.18, -H * 0.3, L * 0.2, H * 0.55, "#e86a4e");
    ellipse(ctx, L * 0.22, H * 0.25, L * 0.16, H * 0.5, "#e86a4e");
    ellipse(ctx, L * 0.02, H * 0.45, L * 0.1, H * 0.35, "#f4a259");
  } else if (fish.pattern === "aurora") {
    const g2 = ctx.createLinearGradient(-L / 2, 0, L / 2, 0);
    g2.addColorStop(0, "rgba(80,255,210,0.75)");
    g2.addColorStop(0.5, "rgba(140,110,255,0.75)");
    g2.addColorStop(1, "rgba(255,120,220,0.75)");
    ctx.fillStyle = g2;
    ctx.fillRect(-L / 2, -H * 0.32, L, H * 0.5);
  } else if (fish.pattern === "plates") {
    ctx.strokeStyle = "rgba(30,45,60,0.45)";
    ctx.lineWidth = 2 * size;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.arc(-L * 0.2 + i * L * 0.18, 0, H * 0.85, -1.1, 1.1);
      ctx.stroke();
    }
  } else if (fish.pattern === "scales") {
    ctx.strokeStyle = "rgba(255,230,190,0.5)";
    ctx.lineWidth = 1.6 * size;
    for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) {
      ctx.beginPath();
      ctx.arc(-L * 0.32 + c * L * 0.16, -H * 0.45 + r * H * 0.45, H * 0.34, 0.2, Math.PI - 0.2);
      ctx.stroke();
    }
  } else if (fish.pattern === "shine") {
    ctx.fillStyle = "rgba(255,255,255,0.65)";
    ctx.fillRect(-L * 0.45, -H * 0.18, L * 0.85, H * 0.22);
  }
  ctx.restore();
  // dorsal fin
  ctx.fillStyle = fish.fin;
  ctx.beginPath();
  ctx.moveTo(-L * 0.05, -H * 0.78);
  ctx.quadraticCurveTo(L * 0.18, -H * 1.38, L * 0.34, -H * 0.55);
  ctx.quadraticCurveTo(L * 0.12, -H * 0.62, -L * 0.05, -H * 0.78);
  ctx.fill();
  // pectoral fin, gill, eye, mouth
  ctx.fillStyle = fish.fin;
  ctx.beginPath();
  ctx.moveTo(-L * 0.12, H * 0.25);
  ctx.quadraticCurveTo(L * 0.08, H * 0.95, L * 0.2, H * 0.35);
  ctx.quadraticCurveTo(L * 0.02, H * 0.18, -L * 0.12, H * 0.25);
  ctx.fill();
  ctx.strokeStyle = "rgba(20,40,50,0.4)";
  ctx.lineWidth = 2 * size;
  ctx.beginPath();
  ctx.arc(-L * 0.3, 0, H * 0.72, -1.15, 1.15);
  ctx.stroke();
  ellipse(ctx, -L * 0.4, -H * 0.22, 3.6 * size, 3.6 * size, "#10222c");
  ellipse(ctx, -L * 0.42, -H * 0.3, 1.3 * size, 1.3 * size, "#ffffff");
  ctx.strokeStyle = "rgba(20,40,50,0.55)";
  ctx.beginPath();
  ctx.arc(-L * 0.52, H * 0.12, 4.5 * size, -0.6, 1.2);
  ctx.stroke();
  ctx.restore();
}

function drawSky(ctx, g) {
  const dusk = 1 - g.dayLeft / DAY_SECONDS;
  const grad = ctx.createLinearGradient(0, 0, 0, WATER_Y);
  grad.addColorStop(0, dusk > 0.6 ? "#2c3e70" : "#3a5a8c");
  grad.addColorStop(0.45, "#c96f6a");
  grad.addColorStop(0.78, "#f2a65a");
  grad.addColorStop(1, "#ffd98a");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, PANEL_X, WATER_Y);
  // sun sliding down
  const sunX = 300 + dusk * 430, sunY = 118 + dusk * 235;
  const glow = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 150);
  glow.addColorStop(0, "rgba(255,230,160,0.95)");
  glow.addColorStop(0.25, "rgba(255,190,110,0.55)");
  glow.addColorStop(1, "rgba(255,170,100,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(sunX - 160, sunY - 160, 320, 320);
  ellipse(ctx, sunX, sunY, 40, 40, "#fff0bc");
  // early stars
  if (dusk > 0.35) {
    ctx.fillStyle = `rgba(255,255,255,${(dusk - 0.35) * 1.1})`;
    for (let i = 0; i < 46; i++) {
      const sx = (i * 173) % PANEL_X, sy = (i * 97) % 210;
      ctx.fillRect(sx, sy, 2, 2);
    }
  }
  // clouds
  ctx.fillStyle = "rgba(255,214,190,0.8)";
  for (let i = 0; i < 6; i++) {
    const cx = ((i * 260 + g.time * (4 + i)) % (PANEL_X + 240)) - 120;
    const cy = 62 + (i % 3) * 52;
    ellipse(ctx, cx, cy, 74, 17, "rgba(255,214,190,0.75)");
    ellipse(ctx, cx + 44, cy + 7, 52, 13, "rgba(244,180,170,0.7)");
    ellipse(ctx, cx - 48, cy + 8, 46, 12, "rgba(244,180,170,0.65)");
  }
  // birds
  ctx.strokeStyle = "rgba(35,45,70,0.85)";
  ctx.lineWidth = 2.4;
  for (const b of g.birds) {
    const flap = Math.sin(b.flap) * 5;
    ctx.beginPath();
    ctx.moveTo(b.x - 11, b.y + flap);
    ctx.quadraticCurveTo(b.x - 3, b.y - 4, b.x, b.y);
    ctx.quadraticCurveTo(b.x + 3, b.y - 4, b.x + 11, b.y + flap);
    ctx.stroke();
  }
  // far hills and a lighthouse on the point
  ctx.fillStyle = "#4a5d7e";
  ctx.beginPath();
  ctx.moveTo(0, WATER_Y);
  ctx.quadraticCurveTo(180, 330, 420, 392);
  ctx.quadraticCurveTo(640, 322, 830, 386);
  ctx.quadraticCurveTo(930, 356, PANEL_X, 398);
  ctx.lineTo(PANEL_X, WATER_Y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#37496a";
  ctx.beginPath();
  ctx.moveTo(0, WATER_Y);
  ctx.quadraticCurveTo(260, 378, 560, 414);
  ctx.quadraticCurveTo(820, 382, PANEL_X, 420);
  ctx.lineTo(PANEL_X, WATER_Y);
  ctx.closePath();
  ctx.fill();
  const lx = 902, ly = 348;
  ctx.fillStyle = "#f4ead8";
  ctx.beginPath();
  ctx.moveTo(lx - 13, ly + 62); ctx.lineTo(lx - 8, ly); ctx.lineTo(lx + 8, ly); ctx.lineTo(lx + 13, ly + 62);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#c9554a";
  ctx.fillRect(lx - 10, ly + 16, 20, 11);
  ctx.fillRect(lx - 11, ly + 38, 22, 11);
  ellipse(ctx, lx, ly - 7, 10, 9, "#ffe9a8");
  ctx.fillStyle = "#33415e";
  ctx.beginPath();
  ctx.moveTo(lx - 13, ly - 12); ctx.lineTo(lx, ly - 26); ctx.lineTo(lx + 13, ly - 12);
  ctx.closePath(); ctx.fill();
  const beam = ctx.createLinearGradient(lx, ly - 7, lx - 330, ly + 40);
  beam.addColorStop(0, "rgba(255,233,168,0.4)");
  beam.addColorStop(1, "rgba(255,233,168,0)");
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(lx - 6, ly - 12); ctx.lineTo(lx - 340, ly + 18); ctx.lineTo(lx - 340, ly + 66); ctx.lineTo(lx - 6, ly - 2);
  ctx.closePath(); ctx.fill();
}

function drawWater(ctx, g) {
  const grad = ctx.createLinearGradient(0, WATER_Y, 0, VIEW.h);
  grad.addColorStop(0, "#2e7d8c");
  grad.addColorStop(0.35, "#1f6377");
  grad.addColorStop(1, "#123d55");
  ctx.fillStyle = grad;
  ctx.fillRect(0, WATER_Y, PANEL_X, VIEW.h - WATER_Y);
  // sun path glitter
  const dusk = 1 - g.dayLeft / DAY_SECONDS;
  const sunX = 300 + dusk * 430;
  for (let i = 0; i < 30; i++) {
    const y = WATER_Y + 12 + i * 8.6;
    const w = 18 + i * 2.1 + Math.sin(g.time * 2.4 + i * 1.7) * 10;
    const jitter = Math.sin(i * 12.9898) * 34;
    ctx.fillStyle = `rgba(255,205,130,${0.3 - i * 0.008})`;
    rr(ctx, sunX + jitter - w / 2, y, w, 3.2, 2);
    ctx.fill();
  }
  // the deep lantern glow, far right of the lagoon
  const glow = ctx.createRadialGradient(872, WATER_Y + 66, 6, 872, WATER_Y + 66, 168);
  glow.addColorStop(0, "rgba(255,214,120,0.5)");
  glow.addColorStop(1, "rgba(255,214,120,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(690, WATER_Y - 30, 320, 260);
  // zone labels, faint, like chalk on the water
  text(ctx, "REED SHALLOWS", 428, WATER_Y + 24, 13, "rgba(255,243,214,0.55)", "center", 700);
  text(ctx, "OPEN LAGOON", 648, WATER_Y + 24, 13, "rgba(255,243,214,0.55)", "center", 700);
  text(ctx, "LANTERN GLOW · DEEP", 866, WATER_Y + 24, 13, "rgba(255,233,168,0.85)", "center", 700);
  // fish shadows cruising below
  const shadowFish = { body: "#0e3448", belly: "#0e3448", fin: "#0e3448", pattern: "plain" };
  for (const sh of g.shadows) {
    const y = sh.y + Math.sin(sh.wobble) * 4;
    drawFish(ctx, sh.x, y, sh.size * 0.85, shadowFish, Math.sin(sh.wobble) * 0.05, sh.dir > 0, 0.34);
  }
  // surface sparkle lines
  ctx.strokeStyle = "rgba(210,245,245,0.35)";
  ctx.lineWidth = 2;
  for (let i = 0; i < 26; i++) {
    const x = ((i * 149 + Math.sin(g.time * 0.8 + i) * 18) % PANEL_X);
    const y = WATER_Y + 16 + (i * 53) % 240;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 26 + (i % 4) * 9, y);
    ctx.stroke();
  }
  // lily pads
  for (const [x, y, s] of [[392, 548, 1], [452, 596, 0.8], [700, 632, 0.9], [806, 574, 0.7]]) {
    ellipse(ctx, x, y + Math.sin(g.time * 1.4 + x) * 2, 30 * s, 9 * s, "#3f8f5f");
    ellipse(ctx, x - 6 * s, y - 2, 18 * s, 6 * s, "#55aa72");
  }
  ellipse(ctx, 392, 540 + Math.sin(g.time * 1.4 + 392) * 2, 7, 6, "#ffb7d5");
  // ripples and splashes
  ctx.lineWidth = 2.4;
  for (const r of g.ripples) {
    ctx.strokeStyle = `rgba(225,250,250,${r.alpha})`;
    ctx.beginPath();
    ctx.ellipse(r.x, r.y, r.r, r.r * 0.3, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = "rgba(235,252,255,0.92)";
  for (const s of g.splashes) ellipse(ctx, s.x, s.y, 3, 4.4, "rgba(235,252,255,0.92)");
}

function drawPier(ctx, g) {
  // posts into the water
  ctx.fillStyle = "#5d4230";
  for (const x of [26, 96, 166, 236, 292]) ctx.fillRect(x, PIER.deckY + 8, 15, 150);
  ctx.fillStyle = "rgba(20,50,66,0.35)";
  for (const x of [26, 96, 166, 236, 292]) ctx.fillRect(x, WATER_Y + 42, 15, 116);
  // deck planks
  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = i % 2 ? "#8a6242" : "#966e4b";
    ctx.fillRect(0, PIER.deckY + i * 0, 322, 15);
    break;
  }
  ctx.fillStyle = "#7c5638";
  ctx.fillRect(0, PIER.deckY + 13, 322, 7);
  ctx.strokeStyle = "rgba(70,45,28,0.6)";
  ctx.lineWidth = 2;
  for (let x = 18; x < 322; x += 38) {
    ctx.beginPath(); ctx.moveTo(x, PIER.deckY + 1); ctx.lineTo(x, PIER.deckY + 14); ctx.stroke();
  }
  // lantern posts with a string of paper lanterns
  for (const x of [34, 300]) {
    ctx.fillStyle = "#4c3626";
    ctx.fillRect(x - 4, 238, 8, PIER.deckY - 238);
  }
  ctx.strokeStyle = "rgba(40,30,30,0.75)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(34, 242);
  ctx.quadraticCurveTo(167, 292, 300, 242);
  ctx.stroke();
  const lanternColors = ["#ffb35c", "#ff8f6b", "#ffd166", "#ff9de2", "#8fe3b0", "#ffb35c"];
  for (let i = 0; i < 6; i++) {
    const t = (i + 0.5) / 6;
    const x = 34 + t * 266;
    const y = 242 + Math.sin(t * Math.PI) * 34 + 14;
    const sway = Math.sin(g.time * 1.6 + i * 1.3) * 3;
    const glow = ctx.createRadialGradient(x + sway, y, 2, x + sway, y, 42);
    glow.addColorStop(0, "rgba(255,200,110,0.55)");
    glow.addColorStop(1, "rgba(255,200,110,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(x + sway - 44, y - 44, 88, 88);
    ellipse(ctx, x + sway, y, 13, 16, lanternColors[i]);
    ctx.strokeStyle = "rgba(120,60,30,0.55)";
    ctx.lineWidth = 1.4;
    for (const off of [-7, 0, 7]) {
      ctx.beginPath();
      ctx.ellipse(x + sway, y, Math.abs(off) + 4, 16, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = "#7c3f21";
    ctx.fillRect(x + sway - 5, y - 19, 10, 4);
    ctx.fillRect(x + sway - 5, y + 15, 10, 4);
  }
  // bucket, tackle box, and the pier cat
  ctx.fillStyle = "#3f7d8c";
  ctx.beginPath();
  ctx.moveTo(196, PIER.deckY - 34); ctx.lineTo(238, PIER.deckY - 34);
  ctx.lineTo(232, PIER.deckY); ctx.lineTo(202, PIER.deckY);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#2e5f6b";
  ctx.fillRect(194, PIER.deckY - 40, 46, 8);
  if (g.catchCount > 0) {
    const tailFish = g.log[0] || { body: "#e08a4c", belly: "#ffd9a8", fin: "#b45f2e", pattern: "plain" };
    drawFish(ctx, 218, PIER.deckY - 44, 0.55, tailFish, -0.7);
  }
  ctx.fillStyle = "#a34a3a";
  rr(ctx, 52, PIER.deckY - 30, 58, 30, 5); ctx.fill();
  ctx.fillStyle = "#7e3629";
  ctx.fillRect(52, PIER.deckY - 32, 58, 8);
  ellipse(ctx, 81, PIER.deckY - 16, 7, 5, "#ffd166");
  drawCat(ctx, 140, PIER.deckY, g);
  // reeds at the pier foot
  ctx.strokeStyle = "#2f7a4d";
  ctx.lineWidth = 4;
  for (let i = 0; i < 9; i++) {
    const x = 318 + i * 11;
    const sway = Math.sin(g.time * 1.8 + i) * 5;
    ctx.beginPath();
    ctx.moveTo(x, WATER_Y + 66);
    ctx.quadraticCurveTo(x + sway, WATER_Y + 6, x + sway * 1.7, WATER_Y - 44 - (i % 3) * 16);
    ctx.stroke();
  }
}

function drawCat(ctx, x, deckY, g) {
  const breathe = Math.sin(g.time * 2) * 1.2;
  ellipse(ctx, x, deckY - 12 + breathe * 0.3, 24, 13, "#3b3f4a");
  ellipse(ctx, x + 20, deckY - 22 + breathe * 0.3, 12, 11, "#3b3f4a");
  ctx.fillStyle = "#3b3f4a";
  for (const off of [-8, 6]) {
    ctx.beginPath();
    ctx.moveTo(x + 20 + off - 5, deckY - 30);
    ctx.lineTo(x + 20 + off, deckY - 42);
    ctx.lineTo(x + 20 + off + 6, deckY - 30);
    ctx.closePath(); ctx.fill();
  }
  ctx.strokeStyle = "#3b3f4a";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x - 22, deckY - 10);
  ctx.quadraticCurveTo(x - 40, deckY - 26 + Math.sin(g.time * 2.6) * 5, x - 34, deckY - 44);
  ctx.stroke();
  ellipse(ctx, x + 24, deckY - 23, 2.2, 3, "#ffd166");
  ctx.strokeStyle = "rgba(255,255,255,0.6)";
  ctx.lineWidth = 1.2;
  for (const dy of [-2, 2]) {
    ctx.beginPath(); ctx.moveTo(x + 28, deckY - 18 + dy); ctx.lineTo(x + 40, deckY - 19 + dy * 2); ctx.stroke();
  }
}

function rodTip(g) {
  const bend = g.phase === "reeling" && g.hooked ? g.hooked.tension / 100 : g.phase === "charging" ? g.power * 0.45 : 0.12;
  return { x: PIER.rodTipX + bend * 34, y: PIER.rodTipY + bend * 46, bend };
}

function drawFisher(ctx, g) {
  const x = 168, feet = PIER.deckY;
  const lean = g.phase === "reeling" ? -7 : g.phase === "charging" ? -g.power * 9 : Math.sin(g.time * 1.4) * 1.6;
  // legs and boots
  ctx.strokeStyle = "#4a3b5e";
  ctx.lineWidth = 11;
  ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(x - 4, feet - 52); ctx.lineTo(x - 13, feet - 4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 8, feet - 52); ctx.lineTo(x + 20, feet - 4); ctx.stroke();
  ctx.fillStyle = "#6b3f2a";
  rr(ctx, x - 24, feet - 8, 24, 8, 3); ctx.fill();
  rr(ctx, x + 12, feet - 8, 24, 8, 3); ctx.fill();
  // coat dress
  const coat = ctx.createLinearGradient(x, feet - 132, x, feet - 44);
  coat.addColorStop(0, "#e86a5e");
  coat.addColorStop(1, "#c74b44");
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(x - 17 + lean * 0.4, feet - 126);
  ctx.quadraticCurveTo(x + 20 + lean * 0.4, feet - 122, x + 17, feet - 78);
  ctx.lineTo(x + 26, feet - 44);
  ctx.quadraticCurveTo(x, feet - 34, x - 27, feet - 44);
  ctx.lineTo(x - 19, feet - 82);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#ffd166";
  ctx.fillRect(x - 19, feet - 84, 40, 7);
  // head, hair, straw hat
  const hx = x + 3 + lean, hy = feet - 146;
  ellipse(ctx, hx, hy, 17, 19, "#f2c49b");
  ctx.fillStyle = "#4a2e22";
  ctx.beginPath();
  ctx.arc(hx - 3, hy - 4, 17, Math.PI * 0.75, Math.PI * 1.95);
  ctx.quadraticCurveTo(hx - 24, hy + 26, hx - 12, hy + 34);
  ctx.quadraticCurveTo(hx - 4, hy + 14, hx - 6, hy - 2);
  ctx.closePath(); ctx.fill();
  ellipse(ctx, hx + 9, hy - 2, 2.4, 3.2, "#26303a");
  ctx.strokeStyle = "#a85b43";
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(hx + 10, hy + 7, 5, 0.15, 1.5); ctx.stroke();
  ellipse(ctx, hx + 13, hy + 5, 4.4, 3, "rgba(244,140,120,0.65)");
  ctx.fillStyle = "#e8c87a";
  ellipse(ctx, hx, hy - 15, 31, 8, "#e8c87a");
  ctx.beginPath();
  ctx.arc(hx, hy - 15, 17, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = "#c9554a";
  ctx.fillRect(hx - 17, hy - 19, 34, 5);
  // arms to the rod grip, and the rod itself
  const tip = rodTip(g);
  const gripX = x + 34 + lean, gripY = feet - 102;
  ctx.strokeStyle = "#d95f52";
  ctx.lineWidth = 10;
  ctx.beginPath(); ctx.moveTo(x + 10 + lean, feet - 116); ctx.lineTo(gripX, gripY); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 6 + lean, feet - 108); ctx.lineTo(gripX - 12, gripY + 14); ctx.stroke();
  ellipse(ctx, gripX, gripY, 6, 6, "#f2c49b");
  ellipse(ctx, gripX - 12, gripY + 14, 6, 6, "#f2c49b");
  ctx.strokeStyle = "#5d3a20";
  ctx.lineWidth = 6.5;
  ctx.beginPath();
  ctx.moveTo(gripX - 26, gripY + 22);
  ctx.quadraticCurveTo((gripX + tip.x) / 2 + 8, (gripY + tip.y) / 2 - 26 + tip.bend * 30, tip.x, tip.y);
  ctx.stroke();
  ctx.strokeStyle = "#a8703f";
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(gripX + 18, gripY - 16);
  ctx.quadraticCurveTo((gripX + tip.x) / 2 + 8, (gripY + tip.y) / 2 - 26 + tip.bend * 30, tip.x, tip.y);
  ctx.stroke();
  // reel
  ellipse(ctx, gripX - 4, gripY + 16, 9, 9, "#8c97a5");
  ellipse(ctx, gripX - 4, gripY + 16, 4.5, 4.5, "#55626f");
  return tip;
}

function drawLineAndFish(ctx, g, tip) {
  ctx.lineCap = "round";
  if (g.phase === "aim" || g.phase === "charging") {
    const targetX = g.phase === "charging" ? 340 + g.power * 620 : g.aimX;
    const sag = 60;
    ctx.strokeStyle = "rgba(255,250,235,0.75)";
    ctx.lineWidth = 1.8;
    ctx.setLineDash([5, 6]);
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo((tip.x + targetX) / 2, Math.min(tip.y, WATER_Y) - 40 + sag * 0.2, targetX, WATER_Y);
    ctx.stroke();
    ctx.setLineDash([]);
    // cast marker rings on the water
    const pulse = 1 + Math.sin(g.time * 4) * 0.12;
    ctx.strokeStyle = "rgba(255,233,168,0.95)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(targetX, WATER_Y + 6, 30 * pulse, 10 * pulse, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(targetX, WATER_Y + 6, 15 * pulse, 5.5 * pulse, 0, 0, Math.PI * 2);
    ctx.stroke();
    const zoneName = ["Shallows: quick, small", "Open lagoon: a fair fight", "Lantern glow: deep and rare"][zoneOfX(targetX)];
    text(ctx, zoneName, targetX, WATER_Y - 26, 16, PAPER, "center", 700);
    if (g.phase === "charging") {
      const bw = 260, bx = 372, by = 640;
      ctx.fillStyle = "rgba(16,42,56,0.78)";
      rr(ctx, bx - 14, by - 34, bw + 28, 62, 12); ctx.fill();
      text(ctx, "CAST POWER", bx + bw / 2, by - 16, 15, "#ffe9a8", "center", 800);
      ctx.fillStyle = "rgba(255,255,255,0.22)";
      rr(ctx, bx, by, bw, 16, 8); ctx.fill();
      const grad = ctx.createLinearGradient(bx, 0, bx + bw, 0);
      grad.addColorStop(0, "#8fe3b0"); grad.addColorStop(0.6, "#ffd166"); grad.addColorStop(1, "#ff8f6b");
      ctx.fillStyle = grad;
      rr(ctx, bx, by, Math.max(10, bw * g.power), 16, 8); ctx.fill();
    }
    return;
  }
  if (g.phase === "casting" && g.bobber) {
    ctx.strokeStyle = "rgba(255,250,235,0.9)";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo((tip.x + g.bobber.x) / 2, Math.min(tip.y, g.bobber.y) - 26, g.bobber.x, g.bobber.y);
    ctx.stroke();
    drawBobber(ctx, g.bobber.x, g.bobber.y, g);
    return;
  }
  if ((g.phase === "waiting" || g.phase === "bite") && g.bobber) {
    const dip = g.phase === "bite" ? 13 + Math.sin(g.time * 26) * 4 : Math.sin(g.time * 2.6) * 3;
    const bx = g.bobber.x, by = WATER_Y + dip;
    ctx.strokeStyle = "rgba(255,250,235,0.9)";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo((tip.x + bx) / 2, Math.min(tip.y, by) + 46, bx, by);
    ctx.stroke();
    drawBobber(ctx, bx, by, g);
    if (g.phase === "bite") {
      const bounce = Math.abs(Math.sin(g.time * 9)) * 12;
      ctx.fillStyle = "#ffd166";
      ctx.beginPath();
      ctx.arc(bx, by - 62 - bounce, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#b4762a";
      ctx.lineWidth = 3;
      ctx.stroke();
      text(ctx, "!", bx, by - 61 - bounce, 34, "#7c3f21", "center", 900);
      text(ctx, "HOOK IT!", bx, by - 104 - bounce, 22, "#ffe9a8", "center", 900);
    }
    return;
  }
  if (g.phase === "reeling" && g.hooked) {
    const h = g.hooked;
    const mouthX = h.x - 30 * fishScale(h), mouthY = h.y - 2;
    ctx.strokeStyle = h.tension > 80 ? "rgba(255,120,100,0.98)" : "rgba(255,250,235,0.95)";
    ctx.lineWidth = h.tension > 80 ? 2.6 : 2;
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo((tip.x + mouthX) / 2, (tip.y + mouthY) / 2 + 26 - h.tension * 0.22, mouthX, mouthY);
    ctx.stroke();
    const angle = h.jump > 0 ? 0.5 * Math.sin(Math.min(1, h.jump) * Math.PI) : Math.sin(g.time * 7) * 0.14;
    drawFish(ctx, h.x, h.y, fishScale(h), h.fish, angle);
    if (h.jump > 0.25) text(ctx, h.fish.name.toUpperCase() + "!", h.x, h.y - 64, 20, "#ffe9a8", "center", 900);
    drawTension(ctx, g);
  }
}

function fishScale(h) {
  return 0.85 + Math.min(1.5, h.kg * 0.16);
}

function drawBobber(ctx, x, y, g) {
  ellipse(ctx, x, y, 10, 10, "#f4f1e6");
  ctx.save();
  ctx.beginPath(); ctx.arc(x, y, 10, 0, Math.PI * 2); ctx.clip();
  ctx.fillStyle = "#d94f3d";
  ctx.fillRect(x - 10, y - 10, 20, 10);
  ctx.restore();
  ctx.strokeStyle = "#7c3f21";
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x, y - 9); ctx.lineTo(x, y - 20); ctx.stroke();
  ellipse(ctx, x, y - 22, 3.4, 3.4, "#ffd166");
}

function drawTension(ctx, g) {
  const h = g.hooked;
  const bw = 430, bx = 292, by = 646;
  ctx.fillStyle = "rgba(16,42,56,0.82)";
  rr(ctx, bx - 16, by - 52, bw + 32, 92, 14); ctx.fill();
  text(ctx, `REELING ${h.fish.name.toUpperCase()} · ${h.kg.toFixed(1)} kg`, bx + bw / 2, by - 32, 17, PAPER, "center", 800);
  text(ctx, "LINE TENSION", bx, by - 8, 13, "#bfe6ef", "left", 800);
  text(ctx, h.surge > 0 ? "IT SURGES - EASE OFF!" : h.reeling ? "Reeling..." : "Hold SPACE / mouse to reel", bx + bw, by - 8, 14, h.surge > 0 ? "#ff9d8a" : "#ffe9a8", "right", 800);
  ctx.fillStyle = "rgba(255,255,255,0.2)";
  rr(ctx, bx, by + 2, bw, 17, 8); ctx.fill();
  const t = Math.min(1, h.tension / 100);
  const grad = ctx.createLinearGradient(bx, 0, bx + bw, 0);
  grad.addColorStop(0, "#8fe3b0"); grad.addColorStop(0.62, "#ffd166"); grad.addColorStop(0.85, "#ff8f6b"); grad.addColorStop(1, "#e63946");
  ctx.fillStyle = grad;
  rr(ctx, bx, by + 2, Math.max(10, bw * t), 17, 8); ctx.fill();
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(bx + bw * 0.82, by); ctx.lineTo(bx + bw * 0.82, by + 21); ctx.stroke();
  // distance home
  const home = 1 - h.dist / h.startDist;
  ctx.fillStyle = "rgba(255,255,255,0.18)";
  rr(ctx, bx, by + 26, bw, 8, 4); ctx.fill();
  ctx.fillStyle = "#7fd4e8";
  rr(ctx, bx, by + 26, Math.max(6, bw * Math.max(0, Math.min(1, home))), 8, 4); ctx.fill();
}

function coinIcon(ctx, x, y, r = 9) {
  ellipse(ctx, x, y, r, r, "#ffd166");
  ellipse(ctx, x, y, r * 0.68, r * 0.68, "#f4b942");
  text(ctx, "c", x, y + 0.5, r * 1.15, "#8a5a12", "center", 900);
}

function drawHud(ctx, g) {
  ctx.fillStyle = "rgba(14,38,52,0.82)";
  rr(ctx, 16, 14, 700, 56, 14); ctx.fill();
  ctx.strokeStyle = "rgba(255,217,138,0.5)";
  ctx.lineWidth = 2;
  rr(ctx, 16, 14, 700, 56, 14); ctx.stroke();
  text(ctx, "LANTERN TIDE", 34, 34, 23, "#ffe9a8", "left", 900);
  text(ctx, "one dusk on the pier", 34, 56, 13, "#bfe6ef", "left", 600);
  // catch count, counted loud and clear
  drawFish(ctx, 268, 42, 0.62, { body: "#7fd4e8", belly: "#e8fbff", fin: "#3f8fb5", pattern: "shine" });
  text(ctx, `CAUGHT ${g.catchCount}`, 306, 34, 21, "#ffffff", "left", 900);
  text(ctx, `${g.casts} casts · ${g.lostCount} lost`, 306, 56, 13, "#bfe6ef", "left", 600);
  coinIcon(ctx, 470, 34, 10);
  text(ctx, `${g.coins} coins`, 488, 34, 20, "#ffd166", "left", 900);
  text(ctx, `worth ${g.dayValue}/${GOAL_COINS}`, 488, 56, 13, "#ffe9a8", "left", 700);
  // dusk clock
  const frac = Math.max(0, g.dayLeft / DAY_SECONDS);
  const mins = Math.floor(g.dayLeft / 60), secs = Math.floor(g.dayLeft % 60);
  text(ctx, `DUSK ${mins}:${String(secs).padStart(2, "0")}`, 700, 34, 20, frac < 0.18 ? "#ff9d8a" : "#ffffff", "right", 900);
  ctx.fillStyle = "rgba(255,255,255,0.2)";
  rr(ctx, 616, 50, 84, 8, 4); ctx.fill();
  ctx.fillStyle = frac < 0.18 ? "#ff8f6b" : "#ffb35c";
  rr(ctx, 616, 50, Math.max(5, 84 * frac), 8, 4); ctx.fill();

  if (g.messageTimer > 0 && g.message && g.screen === "play") {
    ctx.font = "700 18px Georgia, serif";
    const w = Math.min(760, ctx.measureText(g.message).width + 44);
    ctx.fillStyle = "rgba(14,38,52,0.85)";
    rr(ctx, (PANEL_X - w) / 2, 84, w, 40, 12); ctx.fill();
    text(ctx, g.message, PANEL_X / 2, 104, 18, PAPER, "center", 700);
  }
  // controls strip
  ctx.fillStyle = "rgba(14,38,52,0.72)";
  rr(ctx, 16, VIEW.h - 42, 724, 32, 10); ctx.fill();
  text(ctx, "Mouse aim · hold SPACE/click cast + reel · L log · B shop · M mute · R new day", 30, VIEW.h - 26, 15, "#d8f2f2", "left", 700);
  for (const f of g.floaters) {
    ctx.globalAlpha = Math.min(1, f.life);
    text(ctx, f.text, f.x, f.y, 26, f.color, "center", 900);
    ctx.globalAlpha = 1;
  }
}

function drawPanel(ctx, g) {
  const x = PANEL_X, w = VIEW.w - PANEL_X;
  const wood = ctx.createLinearGradient(x, 0, VIEW.w, 0);
  wood.addColorStop(0, "#6d4a30");
  wood.addColorStop(0.12, "#7c5638");
  wood.addColorStop(1, "#5d3f28");
  ctx.fillStyle = wood;
  ctx.fillRect(x, 0, w, VIEW.h);
  ctx.strokeStyle = "rgba(50,32,18,0.55)";
  ctx.lineWidth = 2;
  for (let px = x + 46; px < VIEW.w; px += 46) {
    ctx.beginPath(); ctx.moveTo(px, 0); ctx.lineTo(px, VIEW.h); ctx.stroke();
  }
  ctx.fillStyle = "#4c3626";
  ctx.fillRect(x, 0, 6, VIEW.h);
  // paper log pinned to the board
  ctx.fillStyle = PAPER;
  rr(ctx, x + 18, 16, w - 36, 398, 10); ctx.fill();
  ctx.strokeStyle = "#d8c49a";
  rr(ctx, x + 18, 16, w - 36, 398, 10); ctx.stroke();
  ellipse(ctx, x + w / 2, 28, 8, 8, "#c9554a");
  text(ctx, "CATCH LOG", x + w / 2, 54, 26, INK, "center", 900);
  text(ctx, `${g.catchCount} fish counted today`, x + w / 2, 80, 16, "#7a5c33", "center", 700);
  ctx.strokeStyle = "#d8c49a";
  ctx.beginPath(); ctx.moveTo(x + 34, 96); ctx.lineTo(x + w - 34, 96); ctx.stroke();
  if (g.log.length === 0) {
    text(ctx, "Nothing yet.", x + w / 2, 150, 18, "#8a7350", "center", 700);
    text(ctx, "The first cast is", x + w / 2, 182, 16, "#8a7350", "center", 600);
    text(ctx, "the hardest.", x + w / 2, 206, 16, "#8a7350", "center", 600);
  }
  g.log.slice(0, 5).forEach((entry, i) => {
    const y = 126 + i * 48;
    drawFish(ctx, x + 58, y, 0.62, entry);
    text(ctx, entry.name, x + 96, y - 9, entry.name.length > 15 ? 14.5 : 16.5, INK, "left", 800);
    text(ctx, `${entry.kg.toFixed(1)} kg · ${entry.rarity}`, x + 96, y + 12, 13.5, "#7a5c33", "left", 600);
    coinIcon(ctx, x + w - 74, y, 8);
    text(ctx, `${entry.coins}`, x + w - 38, y, 18, "#8a5a12", "right", 900);
  });
  const totalY = 382;
  ctx.strokeStyle = "#d8c49a";
  ctx.beginPath(); ctx.moveTo(x + 34, totalY - 18); ctx.lineTo(x + w - 34, totalY - 18); ctx.stroke();
  text(ctx, "DAY'S WORTH", x + 34, totalY + 2, 16, INK, "left", 900);
  coinIcon(ctx, x + w - 96, totalY + 2, 9);
  text(ctx, `${g.dayValue}`, x + w - 38, totalY + 2, 24, "#8a5a12", "right", 900);
  // goal progress
  const frac = Math.min(1, g.dayValue / GOAL_COINS);
  ctx.fillStyle = "rgba(122,92,51,0.25)";
  rr(ctx, x + 34, totalY + 18, w - 68, 10, 5); ctx.fill();
  ctx.fillStyle = g.won ? "#55aa72" : "#f4b942";
  rr(ctx, x + 34, totalY + 18, Math.max(8, (w - 68) * frac), 10, 5); ctx.fill();

  // mini shop under the log
  text(ctx, "TACKLE SHOP", x + w / 2, 444, 21, "#ffe9a8", "center", 900);
  text(ctx, "press B or click to buy", x + w / 2, 468, 13.5, "#e8cfa8", "center", 600);
  UPGRADES.forEach((up, i) => {
    const y = 492 + i * 52;
    const tier = g.upgrades[up.id];
    const price = tier >= 3 ? null : up.prices[tier];
    const afford = price !== null && g.coins >= price;
    ctx.fillStyle = afford ? "rgba(255,243,214,0.96)" : "rgba(255,243,214,0.72)";
    rr(ctx, x + 18, y - 22, w - 36, 44, 9); ctx.fill();
    text(ctx, up.name, x + 34, y - 8, 16.5, INK, "left", 800);
    for (let p = 0; p < 3; p++) ellipse(ctx, x + 42 + p * 18, y + 11, 6, 6, p < tier ? "#55aa72" : "rgba(122,92,51,0.3)");
    if (price === null) text(ctx, "MAX", x + w - 38, y, 17, "#3f8f5f", "right", 900);
    else {
      coinIcon(ctx, x + w - 76, y, 8);
      text(ctx, `${price}`, x + w - 38, y, 18, afford ? "#8a5a12" : "#a08a68", "right", 900);
    }
    g.clickZones.push({ x: x + 18, y: y - 22, w: w - 36, h: 44, action: "buy:" + up.id });
  });
}

function panelBox(ctx, w, h) {
  const x = (PANEL_X - w) / 2, y = (VIEW.h - h) / 2;
  ctx.fillStyle = "rgba(10,30,42,0.55)";
  ctx.fillRect(0, 0, PANEL_X, VIEW.h);
  ctx.fillStyle = PAPER;
  rr(ctx, x, y, w, h, 18); ctx.fill();
  ctx.strokeStyle = "#c9a86a";
  ctx.lineWidth = 3;
  rr(ctx, x, y, w, h, 18); ctx.stroke();
  return { x, y };
}

function drawShopOverlay(ctx, g) {
  const { x, y } = panelBox(ctx, 640, 520);
  text(ctx, "THE TACKLE SHOP", x + 320, y + 48, 32, INK, "center", 900);
  text(ctx, "Old Bram mends nets and sells luck by the tier.", x + 320, y + 82, 16, "#7a5c33", "center", 600);
  coinIcon(ctx, x + 252, y + 116, 10);
  text(ctx, `${g.coins} coins in your purse`, x + 272, y + 116, 19, "#8a5a12", "left", 900);
  UPGRADES.forEach((up, i) => {
    const ry = y + 152 + i * 76;
    const tier = g.upgrades[up.id];
    const price = tier >= 3 ? null : up.prices[tier];
    ctx.fillStyle = "rgba(122,92,51,0.1)";
    rr(ctx, x + 36, ry - 32, 568, 66, 12); ctx.fill();
    text(ctx, `${i + 1}. ${up.name}`, x + 58, ry - 12, 21, INK, "left", 900);
    text(ctx, up.blurb, x + 58, ry + 14, 15.5, "#7a5c33", "left", 600);
    for (let p = 0; p < 3; p++) ellipse(ctx, x + 330 + p * 24, ry, 8, 8, p < tier ? "#55aa72" : "rgba(122,92,51,0.3)");
    if (price === null) text(ctx, "MAX TIER", x + 576, ry, 18, "#3f8f5f", "right", 900);
    else {
      const afford = g.coins >= price;
      ctx.fillStyle = afford ? "#55aa72" : "#b9a888";
      rr(ctx, x + 452, ry - 22, 124, 44, 10); ctx.fill();
      text(ctx, `BUY ${price}c`, x + 514, ry, 18, "#ffffff", "center", 900);
      g.clickZones.push({ x: x + 452, y: ry - 22, w: 124, h: 44, action: "buy:" + up.id });
    }
  });
  text(ctx, "Keys 1-4 buy · B or Esc closes · the dusk clock pauses here", x + 320, y + 486, 15.5, "#7a5c33", "center", 700);
}

function drawLogOverlay(ctx, g) {
  const { x, y } = panelBox(ctx, 620, 540);
  text(ctx, "CATCH LOG", x + 310, y + 48, 32, INK, "center", 900);
  text(ctx, `${g.catchCount} fish counted · the day is worth ${g.dayValue} coins`, x + 310, y + 82, 17, "#7a5c33", "center", 700);
  if (g.log.length === 0) text(ctx, "An empty page. The lagoon is waiting.", x + 310, y + 200, 19, "#8a7350", "center", 700);
  g.log.slice(0, 8).forEach((entry, i) => {
    const ry = y + 126 + i * 44;
    drawFish(ctx, x + 84, ry, 0.66, entry);
    text(ctx, entry.name, x + 132, ry, 19, INK, "left", 800);
    text(ctx, `${entry.kg.toFixed(1)} kg`, x + 380, ry, 17, "#7a5c33", "left", 700);
    text(ctx, entry.rarity.toUpperCase(), x + 462, ry, 14, "#8a5a12", "left", 800);
    coinIcon(ctx, x + 540, ry, 8);
    text(ctx, `${entry.coins}`, x + 582, ry, 18, "#8a5a12", "right", 900);
  });
  text(ctx, "L or Esc closes · the dusk clock pauses here", x + 310, y + 506, 15.5, "#7a5c33", "center", 700);
}

function drawTitle(ctx, g) {
  ctx.fillStyle = "rgba(12,32,48,0.42)";
  ctx.fillRect(0, 0, PANEL_X, VIEW.h);
  const bob = Math.sin(g.time * 1.6) * 5;
  text(ctx, "LANTERN TIDE", PANEL_X / 2, 150 + bob, 76, "#ffe9a8", "center", 900);
  text(ctx, "one dusk, one pier, and the fish of Lantern Cove", PANEL_X / 2, 204 + bob, 21, PAPER, "center", 700);
  const { x, y } = { x: PANEL_X / 2 - 300, y: 244 };
  ctx.fillStyle = "rgba(255,243,214,0.96)";
  rr(ctx, x, y, 600, 252, 16); ctx.fill();
  const lines = [
    "Mina owes the lantern guild 320 coins by dark.",
    "Aim with the mouse, hold to charge, release to cast.",
    "Far casts reach the deep lantern glow, where rare fish wait.",
    "When the bell rings, hook at once. Then reel in bursts:",
    "a red tension bar means the line is about to snap.",
    "Every catch is counted in the log and priced in coins.",
    "Spend them in the tackle shop for a better rod and lure.",
  ];
  lines.forEach((line, i) => text(ctx, line, PANEL_X / 2, y + 42 + i * 30, 17.5, INK, "center", i === 0 ? 800 : 600));
  const pulse = 1 + Math.sin(g.time * 3.4) * 0.03;
  ctx.save();
  ctx.translate(PANEL_X / 2, 566);
  ctx.scale(pulse, pulse);
  ctx.fillStyle = "#c9554a";
  rr(ctx, -168, -30, 336, 60, 30); ctx.fill();
  text(ctx, "CAST THE FIRST LINE", 0, 1, 22, "#ffffff", "center", 900);
  ctx.restore();
  g.clickZones.push({ x: PANEL_X / 2 - 168, y: 536, w: 336, h: 60, action: "start" });
  text(ctx, "Enter or click to begin", PANEL_X / 2, 632, 16, PAPER, "center", 700);
}

function drawCaught(ctx, g) {
  const entry = g.lastCatch;
  if (!entry) return;
  ctx.fillStyle = "rgba(12,32,48,0.38)";
  ctx.fillRect(0, 0, PANEL_X, VIEW.h);
  const { x, y } = panelBox(ctx, 560, 430);
  text(ctx, "CAUGHT!", x + 280, y + 52, 40, INK, "center", 900);
  text(ctx, `catch number ${g.catchCount} in today's log`, x + 280, y + 90, 17, "#7a5c33", "center", 700);
  const swim = Math.sin(g.time * 3) * 8;
  drawFish(ctx, x + 280, y + 196 + swim * 0.4, 2.5, entry, Math.sin(g.time * 3) * 0.06);
  text(ctx, entry.name, x + 280, y + 282, 32, INK, "center", 900);
  text(ctx, `${entry.kg.toFixed(1)} kg · ${entry.rarity.toUpperCase()}`, x + 280, y + 318, 18, "#7a5c33", "center", 800);
  coinIcon(ctx, x + 222, y + 356, 11);
  text(ctx, `worth ${entry.coins} coins · day total ${g.dayValue}`, x + 242, y + 356, 19, "#8a5a12", "left", 900);
  ctx.fillStyle = "#55aa72";
  rr(ctx, x + 150, y + 380, 260, 0, 1); ctx.fill();
  g.clickZones.push({ x, y, w: 560, h: 430, action: "continue" });
  text(ctx, "Enter or click to cast again", x + 280, y + 404, 16, "#7a5c33", "center", 700);
}

function drawDayEnd(ctx, g) {
  ctx.fillStyle = "rgba(10,26,44,0.6)";
  ctx.fillRect(0, 0, PANEL_X, VIEW.h);
  const { x, y } = panelBox(ctx, 620, 500);
  text(ctx, g.won ? "THE LANTERNS ARE LIT!" : "DARK FALLS ON THE COVE", x + 310, y + 56, 34, INK, "center", 900);
  text(ctx, g.won
    ? "Mina paid the guild in full, and the cove glows for her."
    : `The guild wanted ${GOAL_COINS} coins. The tide will turn tomorrow.`,
    x + 310, y + 96, 17, "#7a5c33", "center", 700);
  const rows = [
    ["Fish caught and counted", `${g.catchCount}`],
    ["Casts made", `${g.casts}`],
    ["Fish lost", `${g.lostCount}`],
    ["Best catch", g.best ? `${g.best.name}, ${g.best.kg.toFixed(1)} kg (${g.best.coins}c)` : "none"],
    ["Coins left in purse", `${g.coins}`],
  ];
  rows.forEach(([label, value], i) => {
    const ry = y + 150 + i * 44;
    text(ctx, label, x + 70, ry, 19, INK, "left", 700);
    text(ctx, value, x + 550, ry, 19, "#8a5a12", "right", 900);
  });
  ctx.strokeStyle = "#d8c49a";
  ctx.beginPath(); ctx.moveTo(x + 70, y + 372); ctx.lineTo(x + 550, y + 372); ctx.stroke();
  text(ctx, "WHAT THE DAY WAS WORTH", x + 70, y + 404, 20, INK, "left", 900);
  coinIcon(ctx, x + 452, y + 404, 11);
  text(ctx, `${g.dayValue} coins`, x + 550, y + 404, 26, "#8a5a12", "right", 900);
  ctx.fillStyle = "#c9554a";
  rr(ctx, x + 170, y + 434, 280, 48, 24); ctx.fill();
  text(ctx, "FISH ANOTHER DUSK", x + 310, y + 458, 19, "#ffffff", "center", 900);
  g.clickZones.push({ x: x + 170, y: y + 434, w: 280, h: 48, action: "restart" });
}

export function render(ctx, g) {
  g.clickZones = [];
  drawSky(ctx, g);
  drawWater(ctx, g);
  drawPier(ctx, g);
  const tip = drawFisher(ctx, g);
  drawLineAndFish(ctx, g, tip);
  drawHud(ctx, g);
  drawPanel(ctx, g);
  if (g.screen === "title") drawTitle(ctx, g);
  if (g.screen === "caught") drawCaught(ctx, g);
  if (g.screen === "dayend") drawDayEnd(ctx, g);
  if (g.panel === "shop") drawShopOverlay(ctx, g);
  if (g.panel === "log") drawLogOverlay(ctx, g);
}
