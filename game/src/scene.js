// Pseudo-3D chase view: sky, sea/islands/canyon/city, rings, spires, runway, aircraft.
import { seeded } from "./data.js";
export const W = 1280, H = 720;
function poly(c, pts, fill) { c.fillStyle = fill; c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fill(); }
export function project(st, x, y, z) {
  const d = Math.max(30, z - st.dist), s = 620 / d;
  return { x: W / 2 + (x - st.x) * s, y: 408 - (y - st.alt * .55) * s + st.pitch * 40, s, d };
}
export function drawSky(c, st, front) {
  const g = c.createLinearGradient(0, 0, 0, 430);
  front.sky.forEach((col, i) => g.addColorStop(i / 3, col));
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  if (front.id === "malam") { const r = seeded(42); c.fillStyle = "#e2e8f0"; for (let i = 0; i < 180; i++) c.fillRect(r() * W, r() * 300, 2, 2); }
  const sx = 880 - st.heading * 2, sy = front.id === "malam" ? 105 : 330;
  const glow = c.createRadialGradient(sx, sy, 5, sx, sy, 190);
  glow.addColorStop(0, front.sun); glow.addColorStop(.25, front.id === "malam" ? "#93c5fd55" : "#fdba7488"); glow.addColorStop(1, "#0000");
  c.fillStyle = glow; c.fillRect(sx - 200, sy - 200, 400, 400);
  c.fillStyle = front.sun; c.beginPath(); c.arc(sx, sy, front.id === "malam" ? 34 : 58, 0, 7); c.fill();
  c.fillStyle = front.id === "malam" ? "#1e293bcc" : "#7c2d1266";
  for (let i = 0; i < 9; i++) { const x = ((i * 173 - st.dist * .03) % 1400 + 1400) % 1400 - 60, y = 70 + (i % 4) * 55;
    c.beginPath(); c.ellipse(x, y, 95, 15, 0, 0, 7); c.ellipse(x + 55, y + 8, 70, 12, 0, 0, 7); c.fill(); }
}
export function drawGround(c, st, front) {
  // distant ridge / skyline
  const r = seeded(front.id.length * 99); c.fillStyle = front.id === "malam" ? "#0b1120" : "#43140799";
  c.beginPath(); c.moveTo(0, 415);
  for (let x = 0; x <= W; x += 64) c.lineTo(x, 415 - (front.id === "malam" ? 35 + r() * 115 : 25 + r() * 75));
  c.lineTo(W, 415); c.fill();
  if (front.id === "malam") { const q = seeded(7); for (let i = 0; i < 260; i++) { c.fillStyle = ["#22d3ee", "#f0f", "#fde68a"][i % 3]; c.fillRect(q() * W, 300 + q() * 110, 3, 4); } }
  // perspective ground strips
  for (let i = 26; i >= 0; i--) {
    const z1 = st.dist + i * 180, z2 = z1 + 180, band = Math.floor(z1 / 180) % 2;
    const a = project(st, st.x - 2600, 0, z1), b = project(st, st.x + 2600, 0, z1);
    const d = project(st, st.x + 2600, 0, z2), e = project(st, st.x - 2600, 0, z2);
    let col = front.sea;
    if (front.id === "senja") col = band ? "#155e75" : "#0e7490";
    if (front.id === "ngarai") col = band ? "#7c2d12" : "#9a3412";
    if (front.id === "malam") col = band ? "#0f172a" : "#111c33";
    poly(c, [[a.x, a.y], [b.x, b.y], [d.x, d.y], [e.x, e.y]], col);
    // shoreline / canyon floor ribbon / city avenue
    const off = Math.sin(z1 / 1400) * 500;
    const p = [project(st, off - 420, 2, z1), project(st, off + 420, 2, z1), project(st, Math.sin(z2 / 1400) * 500 + 420, 2, z2), project(st, Math.sin(z2 / 1400) * 500 - 420, 2, z2)];
    poly(c, p.map(v => [v.x, v.y]), front.id === "senja" ? (band ? "#166534" : "#15803d") : front.id === "ngarai" ? "#c2410c" : "#1e293b");
    if (front.id === "malam") { c.strokeStyle = band ? "#22d3ee" : "#e879f9"; c.lineWidth = Math.max(1, a.s * 3); c.beginPath(); c.moveTo(p[0].x, p[0].y); c.lineTo(p[3].x, p[3].y); c.moveTo(p[1].x, p[1].y); c.lineTo(p[2].x, p[2].y); c.stroke(); }
    if (front.id === "senja" && i % 3 === 0) { c.fillStyle = "#fef3c7aa"; c.fillRect(a.x + (i * 137 % 700), a.y, 36 * a.s + 4, 2); }
  }
}
export function drawScenery(c, st, front) {
  const items = [];
  for (let k = Math.floor(st.dist / 360); k < Math.floor(st.dist / 360) + 18; k++) {
    const r = seeded(k * 31 + 5); items.push({ z: k * 360 + 180, side: k % 2 ? 1 : -1, r: r(), h: 160 + r() * 330 });
  }
  items.reverse().forEach(o => {
    const x = o.side * (650 + o.r * 500), base = project(st, x, 0, o.z), top = project(st, x, o.h, o.z);
    if (base.d < 60) return; const w = 190 * base.s;
    if (front.id === "malam") {
      c.fillStyle = "#0b1224"; c.fillRect(base.x - w / 2, top.y, w, base.y - top.y);
      c.strokeStyle = o.side > 0 ? "#22d3ee" : "#f43f5e"; c.lineWidth = 2; c.strokeRect(base.x - w / 2, top.y, w, base.y - top.y);
      const q = seeded(o.z); for (let i = 0; i < 42; i++) { c.fillStyle = i % 3 ? "#fde68a" : "#67e8f9"; c.fillRect(base.x - w / 2 + q() * w, top.y + q() * (base.y - top.y), Math.max(2, 6 * base.s), Math.max(2, 4 * base.s)); }
    } else if (front.id === "ngarai") {
      poly(c, [[base.x - w, base.y], [base.x - w * .45, top.y], [base.x + w * .35, top.y + 20 * base.s], [base.x + w, base.y]], "#5b2412");
      poly(c, [[base.x - w * .45, top.y], [base.x, top.y + 55 * base.s], [base.x + w * .2, base.y], [base.x - w * .2, base.y]], "#8a3b16");
      c.strokeStyle = "#f59e0b88"; for (let i = 1; i < 5; i++) { const y = top.y + (base.y - top.y) * i / 5; c.beginPath(); c.moveTo(base.x - w * .7, y); c.lineTo(base.x + w * .65, y - 12 * base.s); c.stroke(); }
    } else {
      poly(c, [[base.x - w, base.y], [base.x - w * .3, top.y + 60 * base.s], [base.x + w * .25, top.y], [base.x + w, base.y]], "#14532d");
      poly(c, [[base.x - w, base.y], [base.x + w, base.y], [base.x + w * .7, base.y + 18 * base.s], [base.x - w * .7, base.y + 18 * base.s]], "#fde68a");
      c.fillStyle = "#052e16"; const q = seeded(o.z + 3);
      for (let i = 0; i < 16; i++) { const tx = base.x + (q() - .5) * w * 1.3, ty = base.y - q() * (base.y - top.y) * .75; c.beginPath(); c.arc(tx, ty, Math.max(2, 16 * base.s), 0, 7); c.fill(); }
    }
  });
}
export function drawCourse(c, st, front) {
  [...st.course].filter(o => o.z > st.dist - 100 && o.z < st.dist + 5200).reverse().forEach(o => {
    if (o.kind === "spire") { const b = project(st, o.x, 0, o.z), t = project(st, o.x, o.h, o.z), w = 38 * b.s; if (b.d < 430) return;
      poly(c, [[b.x - w, b.y], [t.x, t.y], [b.x + w, b.y]], front.id === "malam" ? "#164e63" : "#451a03");
      c.fillStyle = "#ff2d3f"; c.beginPath(); c.arc(t.x, t.y, Math.max(3, 9 * b.s), 0, 7); c.fill(); return; }
    if (o.kind === "runway") { const p = [[-180, o.z], [180, o.z], [180, o.z + 900], [-180, o.z + 900]].map(([x, z]) => project(st, x, 3, z));
      poly(c, p.map(v => [v.x, v.y]), "#111827"); c.strokeStyle = "#f8fafc"; c.lineWidth = 3; c.setLineDash([18, 14]);
      const a = project(st, 0, 4, o.z), b = project(st, 0, 4, o.z + 900); c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke(); c.setLineDash([]); return; }
    const p = project(st, o.x, o.y, o.z), rad = 125 * p.s, next = st.course.find(v => (v.kind === "ring" || v.kind === "gold") && !v.done) === o;
    c.save(); c.shadowBlur = next ? 28 : 10; c.shadowColor = o.kind === "gold" ? "#fbbf24" : "#ff2d3f";
    c.strokeStyle = o.done ? "#22c55e66" : o.kind === "gold" ? "#fbbf24" : next ? "#ff2d3f" : "#fda4af";
    c.lineWidth = Math.max(3, 13 * p.s); c.beginPath(); c.ellipse(p.x, p.y, rad, rad * .92, 0, 0, 7); c.stroke();
    c.strokeStyle = "#fff"; c.lineWidth = Math.max(1, 3 * p.s); c.setLineDash([10 * p.s + 3, 12 * p.s + 4]); c.beginPath(); c.ellipse(p.x, p.y, rad * .86, rad * .79, 0, 0, 7); c.stroke(); c.restore();
    if (next && rad > 18) { c.fillStyle = "#fff"; c.font = `900 ${Math.max(12, 30 * p.s)}px system-ui`; c.textAlign = "center"; c.fillText(o.kind === "gold" ? "FUEL" : "▼", p.x, p.y - rad - 12); }
  });
}
export function drawAircraft(c, st, cx = 640, cy = 565, scale = 1) {
  c.save(); c.translate(cx, cy); c.rotate(st.bank * .45); c.scale(scale, scale);
  if (st.boost) { const g = c.createLinearGradient(0, 45, 0, 190); g.addColorStop(0, "#fff"); g.addColorStop(.3, "#f59e0b"); g.addColorStop(1, "#dc262600");
    poly(c, [[-24, 42], [0, 185], [24, 42]], g); poly(c, [[-150, 35], [-132, 125], [-112, 35]], g); poly(c, [[112, 35], [132, 125], [150, 35]], g); }
  // swept wings, red over carbon, claw stripes
  poly(c, [[-28, -5], [-255, 58], [-238, 82], [-95, 55], [-30, 38]], "#7f1d1d");
  poly(c, [[28, -5], [255, 58], [238, 82], [95, 55], [30, 38]], "#991b1b");
  poly(c, [[-35, 2], [-220, 55], [-205, 66], [-40, 30]], "#dc2626");
  poly(c, [[35, 2], [220, 55], [205, 66], [40, 30]], "#ef4444");
  c.strokeStyle = "#fff"; c.lineWidth = 5;
  [-1, 1].forEach(s => { for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(s * (150 + i * 24), 35 + i * 5); c.lineTo(s * (132 + i * 24), 70 + i * 4); c.stroke(); } });
  // tailplanes + fin
  poly(c, [[-18, 42], [-105, 82], [-92, 96], [-15, 70]], "#450a0a"); poly(c, [[18, 42], [105, 82], [92, 96], [15, 70]], "#7f1d1d");
  poly(c, [[-7, 18], [0, -62], [16, 45], [4, 58]], "#b91c1c");
  c.fillStyle = "#fff"; c.font = "900 17px system-ui"; c.textAlign = "center"; c.fillText("W", 3, -12);
  // fuselage with spine highlight and canopy
  const body = c.createLinearGradient(-45, 0, 45, 0); body.addColorStop(0, "#450a0a"); body.addColorStop(.38, "#dc2626"); body.addColorStop(.55, "#fecaca"); body.addColorStop(.72, "#ef4444"); body.addColorStop(1, "#450a0a");
  c.fillStyle = body; c.beginPath(); c.moveTo(0, -178); c.bezierCurveTo(28, -120, 43, -30, 38, 48); c.bezierCurveTo(30, 82, -30, 82, -38, 48); c.bezierCurveTo(-43, -30, -28, -120, 0, -178); c.fill();
  const glass = c.createLinearGradient(-20, -130, 25, -35); glass.addColorStop(0, "#e0f2fe"); glass.addColorStop(.35, "#0369a1"); glass.addColorStop(1, "#020617");
  c.fillStyle = glass; c.beginPath(); c.ellipse(0, -82, 22, 58, 0, 0, 7); c.fill();
  c.strokeStyle = "#bae6fd"; c.lineWidth = 2; c.stroke();
  c.fillStyle = "#ffffffcc"; c.beginPath(); c.ellipse(-7, -104, 5, 28, -.15, 0, 7); c.fill();
  c.fillStyle = "#111827"; [-132, 132].forEach(x => { c.beginPath(); c.ellipse(x, 38, 20, 13, 0, 0, 7); c.fill(); c.fillStyle = "#f97316"; c.beginPath(); c.arc(x, 38, 7, 0, 7); c.fill(); c.fillStyle = "#111827"; });
  c.beginPath(); c.ellipse(0, 66, 25, 14, 0, 0, 7); c.fill(); c.fillStyle = "#fb923c"; c.beginPath(); c.arc(0, 66, 9, 0, 7); c.fill();
  c.fillStyle = "#fff"; c.font = "italic 900 19px system-ui"; c.fillText("69", 0, 22);
  c.fillStyle = "#22c55e"; c.beginPath(); c.arc(250, 64, 6, 0, 7); c.fill(); c.fillStyle = "#ff2d3f"; c.beginPath(); c.arc(-250, 64, 6, 0, 7); c.fill();
  c.restore();
}
export function drawFlight(c, st, front) { drawSky(c, st, front); drawGround(c, st, front); drawScenery(c, st, front); drawCourse(c, st, front); drawAircraft(c, st, 640 + st.bank * 35, 565 - st.pitch * 18); }
