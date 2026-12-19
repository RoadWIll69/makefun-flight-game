// Lit cockpit instruments: speed, altitude, heading tape, fuel, hull, combo, wind.
export function panel(c, x, y, w, h, a = .78) {
  c.fillStyle = `rgba(2,6,23,${a})`; c.strokeStyle = "#f43f5e88"; c.lineWidth = 1.5;
  c.beginPath(); c.roundRect(x, y, w, h, 14); c.fill(); c.stroke();
}
export function text(c, s, x, y, size = 20, col = "#fff", align = "left", weight = 800) {
  c.fillStyle = col; c.font = `${weight} ${size}px system-ui`; c.textAlign = align; c.fillText(s, x, y);
}
function gauge(c, x, y, r, value, max, label, unit, col) {
  c.fillStyle = "#020617dd"; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
  c.strokeStyle = "#475569"; c.lineWidth = 3; c.stroke();
  for (let i = 0; i <= 10; i++) { const a = Math.PI * .75 + i * Math.PI * 1.5 / 10;
    c.strokeStyle = i > 7 ? "#ef4444" : "#cbd5e1"; c.lineWidth = i % 5 ? 2 : 4;
    c.beginPath(); c.moveTo(x + Math.cos(a) * (r - 12), y + Math.sin(a) * (r - 12)); c.lineTo(x + Math.cos(a) * (r - 4), y + Math.sin(a) * (r - 4)); c.stroke(); }
  const a = Math.PI * .75 + Math.min(1, value / max) * Math.PI * 1.5;
  c.strokeStyle = col; c.lineWidth = 5; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * (r - 18), y + Math.sin(a) * (r - 18)); c.stroke();
  c.fillStyle = "#e2e8f0"; c.beginPath(); c.arc(x, y, 7, 0, 7); c.fill();
  text(c, Math.round(value), x, y + r * .58, 25, "#fff", "center", 900);
  text(c, `${label} ${unit}`, x, y + r * .82, 11, "#94a3b8", "center", 900);
}
function bar(c, x, y, w, label, v, col) {
  text(c, label, x, y, 12, "#cbd5e1", "left", 900);
  c.fillStyle = "#1e293b"; c.beginPath(); c.roundRect(x + 58, y - 12, w, 14, 7); c.fill();
  c.fillStyle = v < 28 ? "#ef4444" : col; c.beginPath(); c.roundRect(x + 58, y - 12, w * Math.max(0, Math.min(1, v / 100)), 14, 7); c.fill();
  text(c, `${Math.round(v)}%`, x + 66 + w, y, 13, "#fff");
}
export function drawHUD(c, st, sortie, front) {
  panel(c, 22, 18, 360, 76); text(c, "ROADWILL SKY RUN", 42, 50, 24, "#fff", "left", 900);
  text(c, `${sortie.name}  ·  ${front.name}`, 42, 78, 15, "#fda4af", "left", 800);
  panel(c, 898, 18, 360, 76);
  text(c, `SCORE ${st.score.toLocaleString()}`, 1238, 50, 26, "#fff", "right", 900);
  text(c, `RINGS ${st.rings}/${sortie.rings}   TIME ${Math.max(0, st.time).toFixed(1)}s`, 1238, 79, 16, "#fde68a", "right", 900);
  // heading tape
  panel(c, 465, 16, 350, 52, .68);
  for (let d = -40; d <= 40; d += 10) { const h = ((Math.round(st.heading / 10) * 10 + d) % 360 + 360) % 360, x = 640 + d * 3.6 - (st.heading % 10) * 3.6;
    c.strokeStyle = "#cbd5e1"; c.beginPath(); c.moveTo(x, 48); c.lineTo(x, 60); c.stroke();
    text(c, h === 0 ? "N" : h === 90 ? "E" : h === 180 ? "S" : h === 270 ? "W" : String(h / 10).padStart(2, "0"), x, 42, 13, "#e2e8f0", "center", 900); }
  c.fillStyle = "#ff2d3f"; c.beginPath(); c.moveTo(640, 66); c.lineTo(630, 52); c.lineTo(650, 52); c.fill();
  gauge(c, 105, 590, 82, st.speed, 420, "SPEED", "KT", "#f43f5e");
  gauge(c, 1175, 590, 82, st.alt * 4, 2000, "ALT", "FT", "#22d3ee");
  panel(c, 205, 625, 335, 72);
  bar(c, 228, 652, 165, "FUEL", st.fuel, "#f59e0b"); bar(c, 228, 684, 165, "HULL", st.hull, "#22c55e");
  panel(c, 755, 625, 300, 72);
  text(c, `WIND ${front.wind > 0 ? "→" : "←"} ${Math.abs(front.wind)} KT`, 780, 654, 18, "#67e8f9", "left", 900);
  text(c, st.boost ? "NITRO ▰▰▰▰▰" : "NITRO READY · SHIFT", 780, 684, 15, st.boost ? "#fb923c" : "#94a3b8", "left", 900);
  // attitude ladder + reticle
  c.save(); c.translate(640, 365); c.rotate(-st.bank * .35); c.strokeStyle = "#a5f3fc99"; c.lineWidth = 2;
  [-60, -30, 30, 60].forEach(y => { c.beginPath(); c.moveTo(-75, y); c.lineTo(-28, y); c.moveTo(28, y); c.lineTo(75, y); c.stroke(); }); c.restore();
  c.strokeStyle = "#fff"; c.lineWidth = 3; c.beginPath(); c.arc(640, 365, 17, 0, 7); c.stroke();
  c.beginPath(); c.moveTo(598, 365); c.lineTo(620, 365); c.moveTo(660, 365); c.lineTo(682, 365); c.stroke();
  if (st.combo > 1) { c.save(); c.translate(640, 128); c.rotate(-.035);
    text(c, `COMBO ×${st.combo}`, 0, 0, 38, "#fde047", "center", 900);
    text(c, st.message || "GAS TERUS!", 0, 30, 16, "#fff", "center", 900); c.restore(); }
  if (st.hull < 45) { panel(c, 520, 650, 240, 38, .85); text(c, "⚠ HULL WARNING", 640, 676, 17, "#fca5a5", "center", 900); }
}
