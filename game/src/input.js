// Keyboard and mouse: aim, hold to charge and reel, tap to hook, panels and shop.

import { UPGRADES, VIEW } from "./config.js";
import { beginCharge, buyUpgrade, hookFish, releaseCast, startDay, togglePanel } from "./state.js";
import { isMuted, setMuted, sfx } from "./audio.js";

export function attachInput(canvas, g, statusEl) {
  const toGame = (event) => {
    const rect = canvas.getBoundingClientRect();
    const scale = Math.min(rect.width / VIEW.w, rect.height / VIEW.h);
    const ox = (rect.width - VIEW.w * scale) / 2;
    const oy = (rect.height - VIEW.h * scale) / 2;
    return {
      x: (event.clientX - rect.left - ox) / scale,
      y: (event.clientY - rect.top - oy) / scale,
    };
  };

  const announce = () => {
    if (statusEl) statusEl.textContent = g.message || `Caught ${g.catchCount}, day worth ${g.dayValue} coins.`;
  };

  const press = (x, y) => {
    for (const zone of g.clickZones) {
      if (x >= zone.x && x <= zone.x + zone.w && y >= zone.y && y <= zone.y + zone.h) {
        if (zone.action === "start" || zone.action === "restart") startDay(g);
        else if (zone.action === "continue") continueAfterCatch(g);
        else if (zone.action.startsWith("buy:")) buyUpgrade(g, zone.action.slice(4));
        announce();
        return;
      }
    }
    if (g.panel) return;
    if (g.screen === "title") { startDay(g); return; }
    if (g.screen === "caught") { continueAfterCatch(g); return; }
    if (g.screen === "dayend") { startDay(g); return; }
    if (g.phase === "aim") beginCharge(g);
    else if (g.phase === "waiting" || g.phase === "bite") hookFish(g);
    else if (g.phase === "reeling" && g.hooked) g.hooked.reeling = true;
    announce();
  };

  const release = () => {
    if (g.phase === "charging") releaseCast(g);
    if (g.phase === "reeling" && g.hooked) g.hooked.reeling = false;
    announce();
  };

  canvas.addEventListener("pointermove", (event) => {
    const p = toGame(event);
    g.aimX = Math.max(340, Math.min(960, p.x));
  });
  canvas.addEventListener("pointerdown", (event) => {
    canvas.setPointerCapture(event.pointerId);
    const p = toGame(event);
    press(p.x, p.y);
  });
  canvas.addEventListener("pointerup", release);
  canvas.addEventListener("pointercancel", release);

  window.addEventListener("keydown", (event) => {
    const key = event.key.toLowerCase();
    if ([" ", "arrowleft", "arrowright", "arrowup", "arrowdown"].includes(key)) event.preventDefault();
    if (event.repeat) return;
    if (key === "m") { setMuted(!isMuted()); return; }
    if (key === "r" && g.screen !== "title") { startDay(g); announce(); return; }
    if (key === "l") { togglePanel(g, "log"); return; }
    if (key === "b") { togglePanel(g, "shop"); return; }
    if (key === "escape") { g.panel = null; return; }
    if (g.panel === "shop" && ["1", "2", "3", "4"].includes(key)) {
      buyUpgrade(g, UPGRADES[Number(key) - 1].id);
      announce();
      return;
    }
    if (key === "enter") {
      if (g.screen === "title" || g.screen === "dayend") startDay(g);
      else if (g.screen === "caught") continueAfterCatch(g);
      announce();
      return;
    }
    if (key === "arrowleft" || key === "a") g.aimX = Math.max(340, g.aimX - 28);
    if (key === "arrowright" || key === "d") g.aimX = Math.min(960, g.aimX + 28);
    if (key === " ") press(g.aimX, 500);
  });
  window.addEventListener("keyup", (event) => {
    if (event.key === " ") release();
  });
}

export function continueAfterCatch(g) {
  if (g.screen !== "caught") return;
  g.screen = g.dayLeft <= 0 ? "dayend" : "play";
  g.phase = "aim";
  g.panel = null;
  if (g.screen === "play") {
    g.message = "Cast again. The deep glow still holds rarer fish.";
    g.messageTimer = 2.8;
  }
  sfx.ui();
}
