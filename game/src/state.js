// Lantern Tide rules: one dusk on the pier. Aim, charge, cast, wait for the bite,
// hook on the bell, then reel against a surging fish without snapping the line.
// Every catch is counted in the log and priced in coins; the shop sells better tackle.

import { DAY_SECONDS, FISH, GOAL_COINS, PIER, RARITY_WEIGHT, UPGRADES, WATER_Y } from "./config.js";
import { makeRng } from "./random.js";
import { sfx } from "./audio.js";

export function newGame(seed) {
  const rng = makeRng(seed);
  const g = {
    seed, rng,
    screen: "title",          // title | play | caught | dayend
    phase: "aim",             // aim | charging | casting | waiting | bite | reeling | landed
    time: 0,                  // seconds since boot, for animation
    dayLeft: DAY_SECONDS,
    aimX: 640,                // where the cast marker floats on the water
    power: 0, powerDir: 1,
    bobber: null,             // {x, y, vx, vy, landed}
    waitTimer: 0, biteTimer: 0, nibbleTimer: 0,
    hooked: null,             // {fish, kg, coins, dist, tension, surge, surgeTimer, x, y, jump}
    catchCount: 0,
    coins: 0,                 // spendable, in the purse
    dayValue: 0,              // everything the log says today was worth
    log: [],                  // newest first: {name, kg, coins, rarity, body, fin, pattern}
    best: null,
    upgrades: { rod: 0, line: 0, lure: 0, lantern: 0 },
    panel: null,              // null | "log" | "shop"
    message: "", messageTimer: 0,
    ripples: [], splashes: [], floaters: [],
    shadows: [],              // fish silhouettes cruising under the surface
    birds: [],
    casts: 0, hookedCount: 0, lostCount: 0,
    won: false,
    clickZones: [],           // filled by the renderer each frame: {x,y,w,h,action}
  };
  for (let i = 0; i < 9; i++) g.shadows.push(spawnShadow(g, true));
  for (let i = 0; i < 5; i++) g.birds.push({ x: rng.range(0, 1280), y: rng.range(60, 170), v: rng.range(14, 30), flap: rng.range(0, 6) });
  return g;
}

function spawnShadow(g, anywhere = false) {
  const rng = g.rng;
  const zone = rng.int(0, 2);
  const x = anywhere ? rng.range(330, 980) : (rng.chance(0.5) ? 320 : 990);
  return {
    x, y: WATER_Y + 46 + zone * 62 + rng.range(-16, 26),
    dir: x < 700 ? 1 : -1,
    speed: rng.range(16, 42),
    size: rng.range(0.55, 1.35),
    wobble: rng.range(0, 6.28),
    zone,
  };
}

export function zoneOfX(x) {
  if (x < 545) return 0;
  if (x < 765) return 1;
  return 2;
}

export function startDay(g) {
  const fresh = newGame(g.seed + g.casts + 1);
  Object.assign(g, fresh, { screen: "play", phase: "aim" });
  say(g, "Aim with the mouse. Hold SPACE or the mouse to charge your cast.");
}

export function say(g, text, seconds = 3.2) {
  g.message = text;
  g.messageTimer = seconds;
}

function addRipple(g, x, y, big = false) {
  g.ripples.push({ x, y, r: big ? 10 : 5, max: big ? 74 : 40, alpha: 0.75 });
}

function addSplash(g, x, y, n = 16, power = 1) {
  for (let i = 0; i < n; i++) {
    g.splashes.push({
      x, y,
      vx: g.rng.range(-70, 70) * power,
      vy: g.rng.range(-190, -60) * power,
      life: g.rng.range(0.35, 0.8),
    });
  }
}

function addFloater(g, x, y, text, color = "#ffe9a8") {
  g.floaters.push({ x, y, text, color, life: 1.8 });
}

// ---- casting ---------------------------------------------------------------

export function beginCharge(g) {
  if (g.screen !== "play" || g.phase !== "aim" || g.panel) return;
  g.phase = "charging";
  g.power = 0;
  g.powerDir = 1;
}

export function releaseCast(g) {
  if (g.phase !== "charging") return;
  const targetX = 340 + g.power * 620;              // power decides how far it flies
  const flight = 0.85;
  g.bobber = {
    x: PIER.rodTipX, y: PIER.rodTipY,
    vx: (targetX - PIER.rodTipX) / flight,
    vy: (WATER_Y - PIER.rodTipY) / flight - 0.5 * 620 * flight,
    landed: false, targetX,
  };
  g.phase = "casting";
  g.casts++;
  sfx.cast();
}

function landBobber(g) {
  const b = g.bobber;
  b.landed = true;
  b.y = WATER_Y;
  g.phase = "waiting";
  const lure = g.upgrades.lure, lantern = g.upgrades.lantern;
  g.waitTimer = g.rng.range(2.2, 5.2) - lantern * 0.55 - lure * 0.3;
  g.nibbleTimer = g.rng.range(0.8, 1.6);
  addRipple(g, b.x, WATER_Y + 4, true);
  addSplash(g, b.x, WATER_Y, 12, 0.8);
  sfx.splash();
  const zone = zoneOfX(b.x);
  say(g, zone === 2 ? "Into the lantern glow. Something big stirs below..."
    : zone === 1 ? "A good cast into open water. Watch the bobber."
    : "In the reed shallows. Small fish, quick bites.", 2.6);
}

function pickFish(g) {
  const zone = zoneOfX(g.bobber.x);
  const lure = g.upgrades.lure;
  const pool = FISH.filter((f) => f.zone === zone || (zone === 2 && f.zone === 1 && g.rng.chance(0.25)));
  let total = 0;
  const weights = pool.map((f) => {
    let w = RARITY_WEIGHT[f.rarity];
    if (f.rarity === "rare") w *= 1 + lure * 0.9;
    if (f.rarity === "legendary") w *= 1 + lure * 1.6;
    total += w;
    return w;
  });
  let roll = g.rng.next() * total;
  let fish = pool[0];
  for (let i = 0; i < pool.length; i++) {
    roll -= weights[i];
    if (roll <= 0) { fish = pool[i]; break; }
  }
  const kg = Math.round(g.rng.range(fish.kg[0], fish.kg[1]) * 10) / 10;
  const sizeBonus = 0.7 + 0.6 * ((kg - fish.kg[0]) / Math.max(0.1, fish.kg[1] - fish.kg[0]));
  const coins = Math.max(2, Math.round(fish.coins * sizeBonus));
  return { fish, kg, coins };
}

function startBite(g) {
  g.phase = "bite";
  g.biteTimer = 0.95;                       // the hook window
  g.pending = pickFish(g);
  addRipple(g, g.bobber.x, WATER_Y + 4, true);
  addSplash(g, g.bobber.x, WATER_Y, 10, 0.7);
  sfx.bell();
  say(g, "The bell rings! Hook it - SPACE or click!", 1.2);
}

export function hookFish(g) {
  if (g.phase === "bite" && g.pending) {
    const { fish, kg, coins } = g.pending;
    g.hooked = {
      fish, kg, coins,
      dist: Math.max(80, (g.bobber.x - PIER.x - 60) * 0.72),   // metres-ish left to reel
      startDist: Math.max(80, (g.bobber.x - PIER.x - 60) * 0.72),
      tension: 34,
      surge: 0, surgeTimer: g.rng.range(0.7, 1.6),
      x: g.bobber.x, y: WATER_Y + 26,
      jump: 0, jumpTimer: g.rng.range(0.5, 1.4),
      reeling: false,
    };
    g.phase = "reeling";
    g.hookedCount++;
    g.pending = null;
    addSplash(g, g.hooked.x, WATER_Y, 22, 1.1);
    sfx.hook();
    say(g, `Hooked! A ${fish.name}. Hold to reel, ease off when it surges.`, 3);
    return true;
  }
  if (g.phase === "waiting") {
    // Struck too early: the fish spooks and the cast is wasted.
    g.phase = "aim";
    g.bobber = null;
    say(g, "Too soon - you spooked it. Cast again.", 2.4);
    sfx.plip();
    return true;
  }
  return false;
}

function landFish(g) {
  const h = g.hooked;
  const entry = {
    name: h.fish.name, kg: h.kg, coins: h.coins, rarity: h.fish.rarity,
    body: h.fish.body, belly: h.fish.belly, fin: h.fish.fin, pattern: h.fish.pattern,
  };
  g.log.unshift(entry);
  g.catchCount++;
  g.coins += h.coins;
  g.dayValue += h.coins;
  if (!g.best || h.coins > g.best.coins) g.best = entry;
  g.lastCatch = entry;
  g.hooked = null;
  g.bobber = null;
  g.phase = "landed";
  g.screen = "caught";
  addSplash(g, PIER.x + 150, WATER_Y, 30, 1.3);
  addFloater(g, PIER.x + 170, WATER_Y - 130, `+${h.coins} coins`);
  sfx.catchFish(h.fish.rarity === "rare" || h.fish.rarity === "legendary");
  if (g.dayValue >= GOAL_COINS) g.won = true;
}

function loseFish(g, reason) {
  g.hooked = null;
  g.bobber = null;
  g.pending = null;
  g.phase = "aim";
  g.lostCount++;
  say(g, reason, 3);
  sfx.snap();
}

// ---- shop ------------------------------------------------------------------

export function buyUpgrade(g, id) {
  const def = UPGRADES.find((u) => u.id === id);
  const tier = g.upgrades[id];
  if (!def || tier >= 3) { sfx.denied(); return false; }
  const price = def.prices[tier];
  if (g.coins < price) {
    say(g, `Not enough coins for ${def.name} tier ${tier + 1} (${price}).`, 2.6);
    sfx.denied();
    return false;
  }
  g.coins -= price;
  g.upgrades[id]++;
  say(g, `${def.name} upgraded to tier ${tier + 1}. ${def.blurb}.`, 3);
  sfx.buy();
  return true;
}

export function togglePanel(g, panel) {
  if (g.screen !== "play" && g.screen !== "caught") return;
  g.panel = g.panel === panel ? null : panel;
  sfx.ui();
}

// ---- the tick --------------------------------------------------------------

export function update(g, dt) {
  g.time += dt;
  if (g.messageTimer > 0) g.messageTimer -= dt;

  for (const r of g.ripples) { r.r += dt * 46; r.alpha = Math.max(0, 0.75 * (1 - r.r / r.max)); }
  g.ripples = g.ripples.filter((r) => r.r < r.max);
  for (const s of g.splashes) { s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 520 * dt; s.life -= dt; }
  g.splashes = g.splashes.filter((s) => s.life > 0);
  for (const f of g.floaters) { f.y -= dt * 34; f.life -= dt; }
  g.floaters = g.floaters.filter((f) => f.life > 0);

  for (const sh of g.shadows) {
    sh.x += sh.dir * sh.speed * dt;
    sh.wobble += dt * 3;
    if (g.phase === "waiting" && g.bobber && Math.abs(sh.x - g.bobber.x) < 190) {
      sh.dir = sh.x < g.bobber.x ? 1 : -1;      // curious fish drift toward the lure
    }
    if (sh.x < 300 || sh.x > 1000) Object.assign(sh, spawnShadow(g));
  }
  for (const b of g.birds) {
    b.x += b.v * dt; b.flap += dt * 7;
    if (b.x > 1340) { b.x = -40; b.y = g.rng.range(60, 170); }
  }

  if (g.screen !== "play" || g.panel) return;

  g.dayLeft -= dt;
  if (g.dayLeft <= 0) {
    g.dayLeft = 0;
    g.screen = "dayend";
    g.panel = null;
    sfx.dusk();
    return;
  }

  if (g.phase === "charging") {
    g.power += g.powerDir * dt * 0.85;
    if (g.power >= 1) { g.power = 1; g.powerDir = -1; }
    if (g.power <= 0) { g.power = 0; g.powerDir = 1; }
  }

  if (g.phase === "casting" && g.bobber) {
    const b = g.bobber;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.vy += 620 * dt;
    if (b.y >= WATER_Y && b.vy > 0) landBobber(g);
  }

  if (g.phase === "waiting") {
    g.waitTimer -= dt;
    g.nibbleTimer -= dt;
    if (g.nibbleTimer <= 0) {
      g.nibbleTimer = g.rng.range(0.7, 1.5);
      addRipple(g, g.bobber.x + g.rng.range(-14, 14), WATER_Y + 4);
      sfx.plip();
    }
    if (g.waitTimer <= 0) startBite(g);
  }

  if (g.phase === "bite") {
    g.biteTimer -= dt;
    if (Math.random() < dt * 6) addRipple(g, g.bobber.x, WATER_Y + 4);
    if (g.biteTimer <= 0) {
      g.pending = null;
      g.phase = "waiting";
      g.waitTimer = g.rng.range(1.6, 3.4);
      say(g, "It stole the bait and slipped away. Wait for the next bite.", 2.6);
    }
  }

  if (g.phase === "reeling" && g.hooked) {
    const h = g.hooked;
    const rod = 1 + g.upgrades.rod * 0.32;
    const line = 1 - g.upgrades.line * 0.16;

    h.surgeTimer -= dt;
    if (h.surgeTimer <= 0) {
      h.surge = h.surge > 0 ? 0 : g.rng.range(0.7, 1.25);
      h.surgeTimer = h.surge > 0 ? g.rng.range(0.7, 1.5) : g.rng.range(0.9, 2.0);
      if (h.surge > 0) addSplash(g, h.x, WATER_Y, 14, 1);
    }
    h.jumpTimer -= dt;
    if (h.jumpTimer <= 0) {
      h.jump = 1;
      h.jumpTimer = g.rng.range(1.2, 2.6);
      addSplash(g, h.x, WATER_Y, 18, 1.15);
      sfx.splash();
    }
    if (h.jump > 0) h.jump = Math.max(0, h.jump - dt * 1.5);

    if (h.reeling) {
      const gain = (26 + h.fish.pull * 16 + h.surge * 40) * line;
      h.tension += gain * dt;
      h.dist -= (118 * rod - h.surge * 40) * dt;
      if (Math.random() < dt * 14) sfx.reelClick();
      if (h.tension > 82 && Math.random() < dt * 4) sfx.strain();
    } else {
      h.tension -= 68 * dt;
      h.dist += h.surge * 30 * dt;               // it runs while you rest
    }
    h.tension = Math.max(0, Math.min(112, h.tension));
    h.dist = Math.max(0, h.dist);
    h.x = PIER.x + 90 + h.dist / 0.72;
    h.y = WATER_Y + 24 - Math.sin(Math.min(1, h.jump) * Math.PI) * 96;

    if (h.tension >= 100) { loseFish(g, "Snap! The line gave way. Reel in shorter bursts."); return; }
    if (h.dist > h.startDist + 260) { loseFish(g, "It ran to the deep and shook the hook free."); return; }
    if (h.dist <= 4) landFish(g);
  }
}
