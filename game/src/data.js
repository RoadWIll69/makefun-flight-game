// RoadWill Sky Run campaign data: every sortie, stage, weather front, refit and feat.
export const FRONTS = [
  { id: "senja", name: "SENJA FRONT", wind: 8, sky: ["#2b1055", "#7597de", "#ff9a5a", "#ffd29d"], sun: "#fff3c4", sea: "#155e75", land: "#14532d", rock: "#7c4a2d", accent: "#ff2d3f" },
  { id: "ngarai", name: "NGARAI CROSSWIND", wind: -18, sky: ["#1e1b4b", "#7c3aed", "#f97316", "#fde68a"], sun: "#ffedd5", sea: "#7c2d12", land: "#9a3412", rock: "#5b2412", accent: "#fbbf24" },
  { id: "malam", name: "NEON NIGHT FRONT", wind: 14, sky: ["#020617", "#172554", "#4c1d95", "#831843"], sun: "#e0f2fe", sea: "#0f172a", land: "#111827", rock: "#1f2937", accent: "#22d3ee" },
];
export const SORTIES = [
  { name: "01 · Pantai Senja", place: "Selat Karang", front: 0, rings: 9, par: 55, goal: "Thread 9 rings before dusk", reward: 120 },
  { name: "02 · Mercusuar", place: "Tanjung Api", front: 0, rings: 11, par: 60, goal: "Gold ring = fuel. Keep the combo", reward: 160 },
  { name: "03 · Mulut Ngarai", place: "Ngarai Merah", front: 1, rings: 11, par: 58, goal: "Near-miss the spires, spare the hull", reward: 210 },
  { name: "04 · Jembatan Angin", place: "Celah Barat", front: 1, rings: 13, par: 62, goal: "Crosswind 18 kt — correct early", reward: 260 },
  { name: "05 · Kota Neon", place: "Pelabuhan Malam", front: 2, rings: 13, par: 60, goal: "Rooftop rings between the towers", reward: 320 },
  { name: "06 · Gas Terus Final", place: "Menara RoadWill", front: 2, rings: 16, par: 70, goal: "Every ring. No brakes. TANPA REM", reward: 500 },
];
export const STAGES = SORTIES.flatMap((s, i) => [
  { sortie: i, label: "TAKEOFF RUN", detail: "Accelerate past the beacon line" },
  { sortie: i, label: "RING LINE", detail: s.goal },
]);
export const REFITS = [
  ["Nitro Bottle II", "ENGINE", "+18% boost", 90], ["Turbo Manifold", "ENGINE", "+12 kt cruise", 140],
  ["Redline ECU", "ENGINE", "Boost cools 40% faster", 220], ["Claw Winglets", "WINGS", "+20% roll rate", 80],
  ["Carbon Spar", "WINGS", "Hull +15", 150], ["Split Flaps", "WINGS", "Air brake bites harder", 120],
  ["Long Tank", "FUEL", "+30% fuel", 100], ["Gold Siphon", "FUEL", "Gold rings give double", 190],
  ["Lean Mix", "FUEL", "Burn -15%", 170], ["Glas Cockpit", "AVIONICS", "Wind arrow + ring lead", 110],
  ["Combo Keeper", "AVIONICS", "Combo survives one miss", 240], ["RoadWill Livery", "AVIONICS", "Score +10%, obviously", 60],
].map(([name, bay, effect, cost]) => ({ name, bay, effect, cost }));
export const FEATS = [
  "First Ring", "Combo x4", "Combo x8", "Near Miss", "Spire Threader", "Gold Rush",
  "Dry Tank Landing", "Untouched Hull", "Crosswind Ace", "Night Owl", "Canyon Line",
  "Rooftop Runner", "Par Breaker", "Six Sorties", "Full Refit", "TANPA REM",
];
export const CONTROLS = [
  ["← → / A D", "bank & turn"], ["↑ ↓ / W S", "climb & dive"],
  ["SHIFT", "nitro"], ["SPACE", "air brake"], ["P", "pause"], ["M", "mission map"],
];
export function seeded(seed) { let n = seed >>> 0; return () => ((n = (n * 1664525 + 1013904223) >>> 0) / 4294967296); }
export function makeCourse(sortieIndex) {
  const s = SORTIES[sortieIndex], rnd = seeded(6900 + sortieIndex * 733), items = [];
  for (let i = 0; i < s.rings; i++) {
    items.push({ kind: i % 4 === 3 ? "gold" : "ring", z: 500 + i * 620, x: (rnd() - .5) * 560, y: 90 + rnd() * 260, done: false });
    items.push({ kind: "spire", z: 800 + i * 620, x: (rnd() - .5) * 900, y: 0, h: 180 + rnd() * 300, done: false });
  }
  items.push({ kind: "runway", z: 700 + s.rings * 620, x: 0, y: 0, done: false });
  return items;
}
