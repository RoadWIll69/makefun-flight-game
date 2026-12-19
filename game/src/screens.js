// Title, mission map, refit bay, logbook and debrief screens.
import { SORTIES, STAGES, REFITS, FEATS, FRONTS, CONTROLS } from "./data.js";
import { drawFlight, drawAircraft, W, H } from "./scene.js";
import { panel, text } from "./hud.js";
export function backdrop(c, st) { drawFlight(c, st, FRONTS[st.sortie > 3 ? 2 : st.sortie > 1 ? 1 : 0]); c.fillStyle = "#02061766"; c.fillRect(0, 0, W, H); }
export function drawTitle(c, st) {
  backdrop(c, st);
  c.save(); c.translate(640, 150); c.rotate(-.03);
  const g = c.createLinearGradient(0, -60, 0, 45); g.addColorStop(0, "#fff"); g.addColorStop(.45, "#fda4af"); g.addColorStop(1, "#dc2626");
  c.font = "italic 900 92px system-ui"; c.textAlign = "center"; c.lineWidth = 12; c.strokeStyle = "#180202"; c.strokeText("ROADWILL", 0, 0); c.fillStyle = g; c.fillText("ROADWILL", 0, 0);
  text(c, "S K Y   R U N", 0, 58, 42, "#fff", "center", 900); c.restore();
  text(c, "GAS TERUS — TANPA REM", 640, 252, 20, "#fde68a", "center", 900);
  text(c, "6 SORTIES · 12 STAGES · 3 WEATHER FRONTS · 12 REFITS · 16 FEATS", 640, 286, 17, "#e2e8f0", "center", 900);
  panel(c, 390, 600, 500, 92, .88);
  text(c, "ENTER  mission map      R  refit bay      L  logbook", 640, 638, 18, "#fff", "center", 900);
  text(c, "Arrows/WASD fly · SHIFT nitro · SPACE air brake", 640, 670, 15, "#fda4af", "center");
}
export function drawMap(c, st) {
  c.fillStyle = "#071426"; c.fillRect(0, 0, W, H);
  // chart: sea, islands, canyon, city
  const g = c.createLinearGradient(0, 0, W, 0); g.addColorStop(0, "#0c4a6e"); g.addColorStop(.48, "#7c2d12"); g.addColorStop(1, "#170b33"); c.fillStyle = g; c.fillRect(0, 90, W, 470);
  c.strokeStyle = "#ffffff18"; for (let x = 0; x < W; x += 64) { c.beginPath(); c.moveTo(x, 90); c.lineTo(x, 560); c.stroke(); }
  for (let y = 90; y < 560; y += 64) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
  c.fillStyle = "#166534"; [[130, 420, 150, 55], [310, 300, 115, 42], [430, 460, 90, 34]].forEach(([x, y, a, b]) => { c.beginPath(); c.ellipse(x, y, a, b, -.3, 0, 7); c.fill(); });
  c.strokeStyle = "#f59e0b"; c.lineWidth = 16; c.beginPath(); c.moveTo(520, 540); c.bezierCurveTo(620, 400, 560, 280, 700, 150); c.stroke();
  c.fillStyle = "#0f172a"; for (let i = 0; i < 34; i++) { const x = 900 + (i * 53) % 330, h = 45 + (i * 37) % 130; c.fillRect(x, 520 - h, 28, h); c.fillStyle = i % 2 ? "#22d3ee" : "#f43f5e"; c.fillRect(x + 5, 530 - h, 18, 4); c.fillStyle = "#0f172a"; }
  text(c, "MISSION MAP — KEPULAUAN ROADWILL", 42, 58, 34, "#fff", "left", 900);
  text(c, "6 sorties · 12 stages · 3 weather fronts", 1238, 58, 18, "#fda4af", "right", 900);
  const pts = [[130, 420], [335, 292], [535, 445], [675, 220], [900, 390], [1135, 190]];
  c.strokeStyle = "#fff"; c.lineWidth = 4; c.setLineDash([10, 10]); c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); c.setLineDash([]);
  pts.forEach(([x, y], i) => { const on = i === st.sortie;
    c.fillStyle = on ? "#ff2d3f" : i < st.cleared ? "#22c55e" : "#0f172a"; c.strokeStyle = "#fff"; c.lineWidth = on ? 6 : 3;
    c.beginPath(); c.arc(x, y, on ? 34 : 26, 0, 7); c.fill(); c.stroke();
    text(c, i < st.cleared ? "✓" : i + 1, x, y + 9, 26, "#fff", "center", 900);
    panel(c, x - 82, y + 42, 164, 42, .86); text(c, SORTIES[i].place, x, y + 69, 14, "#fff", "center", 900); });
  const s = SORTIES[st.sortie]; panel(c, 42, 582, 1196, 112, .94);
  text(c, s.name.toUpperCase(), 72, 626, 28, "#fff", "left", 900);
  text(c, `${s.goal}   ·   ${s.rings} rings   ·   par ${s.par}s   ·   wind ${FRONTS[s.front].wind} kt   ·   reward ${s.reward} cr`, 72, 666, 18, "#fde68a");
  text(c, "← → choose     ENTER fly     R refit     L logbook", 1205, 626, 17, "#67e8f9", "right", 900);
  drawAircraft(c, { bank: -.25, boost: true }, pts[st.sortie][0], pts[st.sortie][1] - 78, .34);
}
export function drawRefit(c, st) {
  c.fillStyle = "#12060d"; c.fillRect(0, 0, W, H);
  const g = c.createRadialGradient(330, 330, 30, 330, 330, 430); g.addColorStop(0, "#7f1d1d"); g.addColorStop(1, "#12060d"); c.fillStyle = g; c.fillRect(0, 0, 680, H);
  text(c, "REFIT BAY", 42, 62, 38, "#fff", "left", 900);
  text(c, `CREDITS ${st.credits} cr   ·   ${st.owned.size}/12 fitted`, 1238, 62, 19, "#fde68a", "right", 900);
  drawAircraft(c, { bank: 0, boost: false }, 320, 355, 1.12);
  panel(c, 70, 560, 500, 118, .9);
  text(c, "RW-69  “GAS TERUS”", 95, 598, 24, "#fff", "left", 900);
  text(c, "Cruise 286 kt · Nitro 412 kt · Hull 115 · Tank 130%", 95, 632, 16, "#fda4af");
  text(c, "Red-neon ring racer, claw livery, no brakes fitted*", 95, 660, 14, "#94a3b8");
  REFITS.forEach((r, i) => { const x = 625 + (i % 2) * 310, y = 96 + Math.floor(i / 2) * 94, own = st.owned.has(i), on = i === st.cursor;
    panel(c, x, y, 292, 80, on ? .98 : .82); if (on) { c.strokeStyle = "#fde047"; c.lineWidth = 3; c.beginPath(); c.roundRect(x, y, 292, 80, 14); c.stroke(); }
    text(c, r.bay, x + 16, y + 24, 11, "#67e8f9", "left", 900);
    text(c, own ? "✓ FITTED" : `${r.cost} cr`, x + 276, y + 24, 12, own ? "#4ade80" : "#fde68a", "right", 900);
    text(c, r.name, x + 16, y + 50, 18, "#fff", "left", 900); text(c, r.effect, x + 16, y + 72, 13, "#cbd5e1"); });
  text(c, "Arrows choose · ENTER fit refit · M map · L logbook        *air brake is not a brake. Probably.", 640, 704, 14, "#94a3b8", "center");
}
export function drawLogbook(c, st) {
  c.fillStyle = "#07111f"; c.fillRect(0, 0, W, H);
  text(c, "LOGBOOK — 16 FEATS", 42, 62, 36, "#fff", "left", 900);
  text(c, `${st.feats.size}/16 earned · ${st.cleared}/6 sorties cleared`, 1238, 62, 18, "#fde68a", "right", 900);
  FEATS.forEach((f, i) => { const x = 42 + (i % 4) * 306, y = 100 + Math.floor(i / 4) * 112, got = st.feats.has(i);
    panel(c, x, y, 286, 92, .9); c.fillStyle = got ? "#f59e0b" : "#1e293b"; c.beginPath(); c.arc(x + 44, y + 46, 27, 0, 7); c.fill();
    text(c, got ? "★" : "☆", x + 44, y + 57, 30, got ? "#451a03" : "#64748b", "center", 900);
    text(c, f, x + 84, y + 42, 18, got ? "#fff" : "#94a3b8", "left", 900);
    text(c, got ? "EARNED" : "still out there", x + 84, y + 68, 13, got ? "#4ade80" : "#64748b"); });
  panel(c, 42, 570, 1196, 104, .92); text(c, "CAMPAIGN", 70, 606, 16, "#67e8f9", "left", 900);
  text(c, STAGES.map((s, i) => i % 2 ? "" : `${i / 2 + 1}. ${SORTIES[s.sortie].place}`).filter(Boolean).join("      "), 70, 646, 17, "#e2e8f0");
  text(c, "M mission map · R refit bay", 640, 704, 15, "#94a3b8", "center");
}
export function drawDebrief(c, st) {
  backdrop(c, st); panel(c, 340, 120, 600, 470, .94);
  text(c, st.won ? "SORTIE CLEAR!" : "RUN ENDED", 640, 190, 46, st.won ? "#4ade80" : "#fca5a5", "center", 900);
  text(c, SORTIES[st.sortie].name, 640, 232, 20, "#fda4af", "center", 900);
  [["Score", st.score.toLocaleString()], ["Rings", `${st.rings}/${SORTIES[st.sortie].rings}`], ["Best combo", `×${st.best}`], ["Hull", `${Math.round(st.hull)}%`], ["Credits", `+${st.earned || 0} cr`]]
    .forEach(([k, v], i) => { text(c, k, 440, 300 + i * 48, 19, "#94a3b8"); text(c, v, 840, 300 + i * 48, 24, "#fff", "right", 900); });
  text(c, "ENTER next sortie · R refit · M map", 640, 560, 17, "#67e8f9", "center", 900);
}
export function drawPause(c) {
  c.fillStyle = "#020617aa"; c.fillRect(0, 0, W, H); panel(c, 440, 190, 400, 330, .96);
  text(c, "PAUSED", 640, 260, 42, "#fff", "center", 900);
  CONTROLS.forEach(([k, v], i) => { text(c, k, 490, 320 + i * 34, 16, "#fde68a", "left", 900); text(c, v, 650, 320 + i * 34, 16, "#e2e8f0"); });
}
