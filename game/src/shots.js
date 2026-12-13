// Deterministic staging for the four entry screenshots (?shot=cover|bite|shop|caught).
// Each scene is a real game state, posed so the required elements read at a glance:
// water, a taut line, a fish on the end of it, a counted catch, and the log/shop.

import { FISH, WATER_Y } from "./config.js";

const byId = (id) => FISH.find((f) => f.id === id);

function logEntry(id, kg, coins) {
  const f = byId(id);
  return { name: f.name, kg, coins, rarity: f.rarity, body: f.body, belly: f.belly, fin: f.fin, pattern: f.pattern };
}

function seedLog(g) {
  g.log = [
    logEntry("koi", 4.6, 118),
    logEntry("pike", 3.4, 69),
    logEntry("trout", 2.1, 41),
    logEntry("bream", 1.8, 24),
    logEntry("perch", 1.1, 12),
    logEntry("sprat", 0.5, 7),
    logEntry("minnow", 0.3, 16),
  ];
  g.catchCount = 7;
  g.casts = 9;
  g.lostCount = 1;
  g.coins = 96;
  g.dayValue = 287;
  g.best = g.log[0];
  g.dayLeft = 118;
}

export function applyShot(g, name) {
  if (!name) return false;
  seedLog(g);
  g.screen = "play";
  g.panel = null;
  g.time = 12.4;
  if (name === "cover") {
    // Mid-fight: a Moon Koi leaping on a taut line, tension bar hot, log and shop beside.
    const fish = byId("koi");
    g.phase = "reeling";
    g.hooked = {
      fish, kg: 5.2, coins: 142,
      dist: 430, startDist: 760,
      tension: 68, surge: 1, surgeTimer: 9,
      x: 638, y: WATER_Y - 48,
      jump: 0.82, jumpTimer: 9, reeling: true,
    };
    g.bobber = null;
    g.message = "A Moon Koi on the line! Ease off while it surges.";
    g.messageTimer = 9;
    for (let i = 0; i < 26; i++) {
      g.splashes.push({ x: 590 + (i * 37) % 110, y: WATER_Y - 6 - (i * 23) % 44, vx: 0, vy: 0, life: 9 });
    }
    for (let i = 0; i < 4; i++) g.ripples.push({ x: 646, y: WATER_Y + 6, r: 18 + i * 20, max: 110, alpha: 0.72 - i * 0.14 });
  } else if (name === "bite") {
    g.phase = "bite";
    g.biteTimer = 9;
    g.bobber = { x: 824, y: WATER_Y, vx: 0, vy: 0, landed: true, targetX: 824 };
    g.pending = { fish: byId("aurora"), kg: 6.1, coins: 340 };
    g.message = "The bell rings in the lantern glow. Hook it!";
    g.messageTimer = 9;
    for (let i = 0; i < 5; i++) g.ripples.push({ x: 824, y: WATER_Y + 5, r: 12 + i * 15, max: 90, alpha: 0.7 - i * 0.11 });
  } else if (name === "shop") {
    g.phase = "aim";
    g.aimX = 700;
    g.panel = "shop";
    g.upgrades = { rod: 2, line: 1, lure: 2, lantern: 1 };
    g.coins = 164;
  } else if (name === "caught") {
    const entry = logEntry("aurora", 6.4, 356);
    g.log.unshift(entry);
    g.catchCount = 8;
    g.dayValue = 643;
    g.coins = 452;
    g.won = true;
    g.best = entry;
    g.lastCatch = entry;
    g.screen = "caught";
    g.phase = "landed";
    g.dayLeft = 64;
  } else if (name === "title") {
    g.screen = "title";
    g.log = [];
    g.catchCount = 0;
    g.coins = 0;
    g.dayValue = 0;
    g.casts = 0;
  }
  return true;
}
