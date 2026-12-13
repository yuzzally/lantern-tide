// Lantern Tide boot: size the canvas to the window, run the dusk, paint every frame.

import { VIEW } from "./config.js";
import { newGame, update } from "./state.js";
import { render } from "./render.js";
import { attachInput } from "./input.js";
import { applyShot } from "./shots.js";
import { seedFromUrl } from "./random.js";

const canvas = document.getElementById("game");
const statusEl = document.getElementById("status");
const ctx = canvas.getContext("2d");

const g = newGame(seedFromUrl());
const shot = new URLSearchParams(location.search).get("shot");
const staged = applyShot(g, shot);
window.__game = g;

attachInput(canvas, g, statusEl);

function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.floor(window.innerWidth * dpr);
  canvas.height = Math.floor(window.innerHeight * dpr);
}
window.addEventListener("resize", resize);
resize();

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!staged) update(g, dt);
  const scale = Math.min(canvas.width / VIEW.w, canvas.height / VIEW.h);
  const ox = (canvas.width - VIEW.w * scale) / 2;
  const oy = (canvas.height - VIEW.h * scale) / 2;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = "#0b2233";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(scale, 0, 0, scale, ox, oy);
  render(ctx, g);
  if (staged) window.__shotReady = true;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
