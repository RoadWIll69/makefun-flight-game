// Flight model, input, scoring, campaign flow and deterministic screenshot scenes.
import { SORTIES, FRONTS, REFITS, makeCourse } from "./data.js";
import { drawFlight } from "./scene.js";
import { drawHUD } from "./hud.js";
import { drawTitle, drawMap, drawRefit, drawLogbook, drawDebrief, drawPause } from "./screens.js";
const c = document.getElementById("game").getContext("2d");
const st = { mode: "title", sortie: 0, cleared: 2, credits: 640, cursor: 0, owned: new Set([0, 3, 6, 11]), feats: new Set([0, 1, 3, 5, 8, 12]),
  dist: 0, x: 0, alt: 230, speed: 286, bank: 0, pitch: 0, heading: 42, fuel: 82, hull: 94, score: 0, rings: 0, combo: 0, best: 0, time: 55, boost: false, course: makeCourse(0), message: "", won: false, earned: 0 };
const keys = {}; let audio;
function beep(f, d = .12, type = "sine") { try { audio ||= new AudioContext(); const o = audio.createOscillator(), g = audio.createGain();
  o.type = type; o.frequency.value = f; g.gain.setValueAtTime(.08, audio.currentTime); g.gain.exponentialRampToValueAtTime(.001, audio.currentTime + d);
  o.connect(g).connect(audio.destination); o.start(); o.stop(audio.currentTime + d); } catch {} }
export function startSortie(i) { const s = SORTIES[i];
  Object.assign(st, { mode: "fly", sortie: i, dist: 0, x: 0, alt: 230, speed: 270, bank: 0, pitch: 0, heading: 30 + i * 47,
    fuel: st.owned.has(6) ? 100 : 86, hull: 100, score: 0, rings: 0, combo: 0, best: 0, time: s.par, course: makeCourse(i), message: "GAS TERUS!", won: false, earned: 0 }); }
function finish(won) { st.won = won; st.mode = "debrief"; st.earned = won ? SORTIES[st.sortie].reward + st.rings * 8 : st.rings * 5;
  st.credits += st.earned; if (won) st.cleared = Math.max(st.cleared, st.sortie + 1);
  if (st.best >= 4) st.feats.add(1); if (st.hull > 95) st.feats.add(7); if (st.cleared >= 6) st.feats.add(13); beep(won ? 880 : 140, .35, "triangle"); }
export function stepFlight(dt) {
  const s = SORTIES[st.sortie], front = FRONTS[s.front];
  const roll = (keys.ArrowRight || keys.d ? 1 : 0) - (keys.ArrowLeft || keys.a ? 1 : 0);
  const climb = (keys.ArrowUp || keys.w ? 1 : 0) - (keys.ArrowDown || keys.s ? 1 : 0);
  st.bank += (roll * .85 - st.bank) * Math.min(1, dt * 6); st.pitch += (climb - st.pitch) * Math.min(1, dt * 5);
  st.boost = !!(keys.Shift && st.fuel > 2);
  const target = st.boost ? 412 : keys[" "] ? 168 : 286 - st.pitch * 28;
  st.speed += (target - st.speed) * Math.min(1, dt * 1.7);
  st.x += (st.bank * 430 + front.wind * 3.2) * dt; st.alt = Math.max(45, Math.min(470, st.alt + st.pitch * 190 * dt));
  st.heading = (st.heading + st.bank * 14 * dt + 360) % 360; st.dist += st.speed * 2.5 * dt;
  st.time -= dt; st.fuel -= dt * (st.boost ? 2.4 : .85) * (st.owned.has(8) ? .85 : 1);
  st.course.forEach(o => { if (o.done || Math.abs(o.z - st.dist) > 35) return;
    if (o.kind === "ring" || o.kind === "gold") { const hit = Math.hypot(o.x - st.x, o.y - st.alt) < 145; o.done = true;
      if (hit) { st.rings++; st.combo++; st.best = Math.max(st.best, st.combo); st.score += (o.kind === "gold" ? 350 : 200) * Math.max(1, st.combo);
        st.time += 2.2; if (o.kind === "gold") st.fuel = Math.min(100, st.fuel + (st.owned.has(7) ? 36 : 20)); st.message = o.kind === "gold" ? "FUEL + COMBO!" : "CLEAN RING!"; beep(620 + st.combo * 60); }
      else if (!st.owned.has(10)) { st.combo = 0; st.message = "RING MISSED"; } }
    if (o.kind === "spire") { o.done = true; const gap = Math.abs(o.x - st.x);
      if (gap < 75 && st.alt < o.h) { st.hull -= 22; st.combo = 0; st.message = "SPIRE STRIKE!"; beep(90, .3, "sawtooth"); }
      else if (gap < 190 && st.alt < o.h + 60) { st.combo++; st.score += 180 * st.combo; st.message = "NEAR MISS +180"; st.feats.add(3); beep(980); } }
    if (o.kind === "runway") finish(st.rings >= Math.ceil(s.rings * .6)); });
  if (st.time <= 0 || st.fuel <= 0 || st.hull <= 0) finish(false);
}
function render() { const s = SORTIES[st.sortie];
  if (st.mode === "fly" || st.mode === "pause") { drawFlight(c, st, FRONTS[s.front]); drawHUD(c, st, s, FRONTS[s.front]); if (st.mode === "pause") drawPause(c); }
  else if (st.mode === "map") drawMap(c, st); else if (st.mode === "refit") drawRefit(c, st);
  else if (st.mode === "logbook") drawLogbook(c, st); else if (st.mode === "debrief") drawDebrief(c, st); else drawTitle(c, st); }
addEventListener("keydown", e => { keys[e.key] = true; if (["ArrowUp", "ArrowDown", " "].includes(e.key)) e.preventDefault();
  const k = e.key.toLowerCase();
  if (k === "m" && st.mode !== "fly") st.mode = "map"; if (k === "r" && st.mode !== "fly") st.mode = "refit";
  if (k === "l" && st.mode !== "fly") st.mode = "logbook"; if (k === "p" && (st.mode === "fly" || st.mode === "pause")) st.mode = st.mode === "fly" ? "pause" : "fly";
  if (st.mode === "map") { if (e.key === "ArrowRight") st.sortie = Math.min(5, st.sortie + 1); if (e.key === "ArrowLeft") st.sortie = Math.max(0, st.sortie - 1); }
  if (st.mode === "refit") { if (e.key === "ArrowRight") st.cursor = Math.min(11, st.cursor + 1); if (e.key === "ArrowLeft") st.cursor = Math.max(0, st.cursor - 1);
    if (e.key === "ArrowDown") st.cursor = Math.min(11, st.cursor + 2); if (e.key === "ArrowUp") st.cursor = Math.max(0, st.cursor - 2); }
  if (e.key === "Enter") { if (st.mode === "title") st.mode = "map";
    else if (st.mode === "map") startSortie(st.sortie);
    else if (st.mode === "debrief") startSortie(Math.min(5, st.sortie + 1));
    else if (st.mode === "refit" && !st.owned.has(st.cursor) && st.credits >= REFITS[st.cursor].cost) { st.credits -= REFITS[st.cursor].cost; st.owned.add(st.cursor); beep(760); } } });
addEventListener("keyup", e => keys[e.key] = false);
document.getElementById("game").addEventListener("pointermove", e => { if (st.mode === "fly") { st.bank = (e.offsetX / 1280 - .5) * 1.4; st.pitch = (.5 - e.offsetY / 720) * 1.2; } });
// deterministic screenshot scenes, real renders of the game above
const shot = new URLSearchParams(location.search).get("shot");
function pose(sortie, dist, extra) { startSortie(sortie); Object.assign(st, { dist, score: 18400, rings: 6, combo: 6, best: 6, speed: 398, boost: true, bank: -.32, pitch: .18, fuel: 74, hull: 88, time: 31.4, message: "NEAR MISS +180" }, extra);
  st.course.forEach(o => { if (o.z < dist) o.done = true; });
  const n = st.course.find(o => (o.kind === "ring" || o.kind === "gold") && !o.done);
  if (n) { st.x = n.x * .55; st.alt = n.y + 18; } }
if (shot === "coast") pose(1, 2420, { heading: 77 });
else if (shot === "canyon") pose(3, 3040, { hull: 42, combo: 8, score: 26900, message: "SPIRE THREADER!" });
else if (shot === "night") pose(5, 3660, { combo: 9, rings: 11, score: 41750, message: "TANPA REM!" });
else if (shot === "map") { st.mode = "map"; st.sortie = 3; }
else if (shot === "refit") { st.mode = "refit"; st.cursor = 4; }
else if (shot === "logbook") st.mode = "logbook";
else if (shot === "title") pose(0, 1600, {}), st.mode = "title";
let last = performance.now();
function loop(now) { const dt = Math.min(.05, (now - last) / 1000); last = now;
  if (!shot && st.mode === "fly") stepFlight(dt); render(); requestAnimationFrame(loop); }
requestAnimationFrame(loop);
