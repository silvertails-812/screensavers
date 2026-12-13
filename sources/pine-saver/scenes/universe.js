/* ========== CODE UNIVERSE: 은하 · 블랙홀 · 워프 ========== */
const STARS = Array.from({ length: 420 }, (_, i) => { const f = fract(Math.sin(i * 12.9898 + 1.3) * 43758.5453); return [f, fract(f * 97.31), fract(f * 13.17), fract(f * 7.73)]; });
function rg(g, x, y, r, stops) { const gr = g.createRadialGradient(x, y, 0, x, y, r); for (const s of stops) gr.addColorStop(s[0], s[1]); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); }
function starfield(g, t, n, drift) {
  const S = H;
  for (let i = 0; i < n; i++) { const s0 = STARS[i % STARS.length], x = mod(s0[0] * W + t * drift * S * (0.2 + s0[2]), W), y = s0[1] * WH, tw = 0.5 + 0.5 * Math.sin(t * (0.8 + s0[2] * 2) + i), s = S * (0.002 + 0.004 * s0[2]) * (0.6 + tw);
    g.fillStyle = `rgba(${200 + 55 * s0[3] | 0},${215 + 40 * s0[2] | 0},255,${(0.3 + 0.7 * tw).toFixed(2)})`; g.fillRect(x, y, s, s);
    if (s0[3] > 0.95) { g.fillRect(x - s * 3, y + s * 0.3, s * 7, s * 0.4); g.fillRect(x + s * 0.3, y - s * 3, s * 0.4, s * 7); } }
}
function nebulae(g, t, list) {
  const S = H;
  list.forEach((n, i) => { const x = n[0] * W + Math.sin(t * 0.04 + i) * S * 0.1, y = n[1] * WH + Math.cos(t * 0.03 + i * 2) * S * 0.08, r = n[2] * S * (1.1 + 0.08 * Math.sin(t * 0.1 + i));
    rg(g, x, y, r, [[0, `rgba(${n[3]},${n[4]})`], [1, 'rgba(0,0,0,0)']]); });
}

/* --- 나선 은하 --- */
const GAL = (() => {
  const a = [];
  for (let k = 0; k < 4; k++) { const major = k < 2, n = major ? 560 : 240, base = major ? k * Math.PI : Math.PI / 2 + (k - 2) * Math.PI;
    for (let j = 0; j < n; j++) { const h1 = fract(Math.sin((k * 1000 + j) * 12.9898) * 43758.5453), h2 = fract(h1 * 91.7), h3 = fract(h1 * 317.1), r = 0.05 + 0.95 * Math.pow(j / n, 0.8), sp = (major ? 0.5 : 0.7) * (0.25 + r * 0.6);
      const th = base + Math.log(1 + r * 9) * 2.2 + (h2 - 0.5) * sp, rr = r + (h3 - 0.5) * 0.06;
      let c; if (h1 > 0.95 && r > 0.3) c = 'rgba(255,90,190,.95)'; else if (r < 0.25) c = `rgba(255,${235 - r * 300 | 0},${190 - r * 400 | 0},.55)`; else c = `rgba(${110 + h1 * 90 | 0},${150 + h1 * 60 | 0},255,${(0.35 + 0.3 * h3).toFixed(2)})`;
      a.push({ r: rr, th, s: H * (0.011 + 0.016 * h2) * (major ? 1 : 0.75) * (h1 > 0.95 ? 1.8 : 1), c, dust: major && j % 3 === 0 }); } }
  return a;
})();
function sceneGalaxy(g, t) {
  const S = H; g.fillStyle = 'rgb(2,2,10)'; g.fillRect(0, 0, W, WH);
  g.globalCompositeOperation = 'lighter';
  nebulae(g, t, [[0.12, 0.25, 0.5, '160,40,150', 0.22], [0.88, 0.7, 0.55, '30,90,200', 0.22], [0.75, 0.15, 0.4, '20,160,160', 0.16]]);
  starfield(g, t, 300, 0.003);
  const cx0 = refM.x + refM.w * 0.5, cy0 = refM.y + refM.h * 0.52, R = S * 0.66, tilt = -0.36, sq = 0.5 + 0.05 * Math.sin(t * 0.05), ct = Math.cos(tilt), st = Math.sin(tilt), rot = t * 0.07;
  rg(g, cx0, cy0, R * 1.15, [[0, 'rgba(120,80,210,.28)'], [0.5, 'rgba(60,40,140,.12)'], [1, 'rgba(0,0,0,0)']]);
  const P = (r, a) => { const x = Math.cos(a) * r * R, y = Math.sin(a) * r * R * sq; return [cx0 + x * ct - y * st, cy0 + x * st + y * ct]; };
  for (const p of GAL) { const q = P(p.r, p.th + rot); g.fillStyle = p.c; g.fillRect(q[0] - p.s / 2, q[1] - p.s / 2, p.s, p.s); }
  g.globalCompositeOperation = 'source-over'; g.fillStyle = 'rgba(0,0,0,.42)';
  for (const p of GAL) if (p.dust && p.r > 0.18) { const q = P(p.r * 0.97, p.th + rot - 0.16); g.fillRect(q[0] - p.s * 0.6, q[1] - p.s * 0.4, p.s * 1.2, p.s * 0.8); }
  g.globalCompositeOperation = 'lighter';
  rg(g, cx0, cy0, R * 0.3, [[0, 'rgba(255,252,235,1)'], [0.15, 'rgba(255,215,140,.7)'], [0.5, 'rgba(255,140,70,.25)'], [1, 'rgba(255,100,50,0)']]);
  // 위성 은하
  { const a = t * 0.05 + 2, sx = cx0 + Math.cos(a) * R * 1.35, sy = cy0 - R * 0.55 + Math.sin(a) * R * 0.12; rg(g, sx, sy, S * 0.09, [[0, 'rgba(220,230,255,.9)'], [0.4, 'rgba(140,160,255,.35)'], [1, 'rgba(0,0,0,0)']]); }
  // 유성
  for (let k = 0; k < 2; k++) { const per = 11 + k * 7, u = mod(t + k * 5, per) / per; if (u > 0.18) continue; const p = u / 0.18, x = lerp(W * (0.1 + 0.5 * k), W * (0.4 + 0.5 * k), p), y = lerp(WH * 0.05, WH * 0.4, p), len = S * 0.25;
    const lg = g.createLinearGradient(x, y, x - len, y - len * 0.9); lg.addColorStop(0, 'rgba(255,255,255,.95)'); lg.addColorStop(1, 'rgba(150,200,255,0)'); g.strokeStyle = lg; g.lineWidth = S * 0.006; g.beginPath(); g.moveTo(x, y); g.lineTo(x - len, y - len * 0.9); g.stroke(); }
  g.globalCompositeOperation = 'source-over';
}

/* --- 블랙홀 --- */
function sceneHole(g, t) {
  const S = H; g.fillStyle = 'rgb(1,1,6)'; g.fillRect(0, 0, W, WH);
  const cx0 = refM.x + refM.w * 0.5, cy0 = refM.y + refM.h * 0.5, R = S * 0.12;
  g.globalCompositeOperation = 'lighter';
  nebulae(g, t, [[0.15, 0.3, 0.6, '90,30,140', 0.2], [0.85, 0.75, 0.6, '30,50,140', 0.2]]);
  rg(g, cx0, cy0, S * 0.9, [[0, 'rgba(255,140,50,.28)'], [0.35, 'rgba(180,60,30,.12)'], [1, 'rgba(0,0,0,0)']]);
  // 빨려 드는 별빛(궤도 줄무늬)
  g.lineCap = 'round';
  for (let i = 0; i < 300; i++) { const s0 = STARS[i], d = S * (0.32 + 1.5 * Math.pow(s0[0], 0.8)), w = 0.9 / Math.pow(d / S, 1.4), a = s0[1] * R2 + t * w * 0.35, sq = 0.3 + 0.5 * s0[2];
    const x = cx0 + Math.cos(a) * d, y = cy0 + Math.sin(a) * d * sq, x2 = cx0 + Math.cos(a - w * 0.12) * d, y2 = cy0 + Math.sin(a - w * 0.12) * d * sq;
    g.strokeStyle = `rgba(${200 + 55 * s0[3] | 0},${190 + 50 * s0[2] | 0},255,${(0.35 + 0.5 * s0[3]).toFixed(2)})`; g.lineWidth = S * (0.002 + 0.004 * s0[2]); g.beginPath(); g.moveTo(x2, y2); g.lineTo(x, y); g.stroke(); }
  // 제트
  for (const sgn of [-1, 1]) { const fl = 0.7 + 0.3 * Math.sin(t * 7 + sgn), lg = g.createLinearGradient(cx0, cy0, cx0, cy0 + sgn * S * 0.75); lg.addColorStop(0, `rgba(150,200,255,${0.55 * fl})`); lg.addColorStop(1, 'rgba(80,120,255,0)'); g.fillStyle = lg;
    g.beginPath(); g.moveTo(cx0 - R * 0.12, cy0); g.lineTo(cx0 + R * 0.12, cy0); g.lineTo(cx0 + R * 0.5, cy0 + sgn * S * 0.75); g.lineTo(cx0 - R * 0.5, cy0 + sgn * S * 0.75); g.fill(); }
  const disk = (front) => {
    g.save(); g.beginPath(); if (front) g.rect(cx0 - S * 4, cy0, S * 8, S * 4); else g.rect(cx0 - S * 4, cy0 - S * 4, S * 8, S * 4); g.clip();
    for (let k = 0; k < 15; k++) { const rr = R * (1.55 + k * 0.34), u = k / 14, lg = g.createLinearGradient(cx0 - rr, 0, cx0 + rr, 0);
      lg.addColorStop(0, `rgba(255,${245 - u * 110 | 0},${215 - u * 180 | 0},${(0.95 - u * 0.45).toFixed(2)})`); lg.addColorStop(1, `rgba(255,${140 - u * 80 | 0},${50 - u * 40 | 0},${(0.45 - u * 0.3).toFixed(2)})`);
      g.strokeStyle = lg; g.lineWidth = R * 0.27; g.setLineDash([R * (0.7 + u * 1.6), R * (0.22 + u * 0.4)]); g.lineDashOffset = -t * R * 6 / (1 + k * 0.45);
      g.beginPath(); g.ellipse(cx0, cy0, rr, rr * 0.19, 0, 0, R2); g.stroke(); }
    g.setLineDash([]); g.restore();
  };
  disk(false);
  // 중력 렌즈로 휘어 보이는 원반의 뒷면(위·아래 고리)
  for (let k = 0; k < 9; k++) { const rr = R * (1.12 + k * 0.1), u = k / 8;
    g.strokeStyle = `rgba(255,${230 - u * 90 | 0},${170 - u * 130 | 0},${(0.85 - u * 0.6).toFixed(2)})`; g.lineWidth = R * 0.09; g.setLineDash([R * 0.5, R * 0.12]); g.lineDashOffset = t * R * 3;
    g.beginPath(); g.arc(cx0, cy0, rr, Math.PI * 1.02, Math.PI * 1.98); g.stroke();
    if (k < 4) { g.globalAlpha = 0.5; g.beginPath(); g.arc(cx0, cy0, rr * 0.98, Math.PI * 0.08, Math.PI * 0.92); g.stroke(); g.globalAlpha = 1; } }
  g.setLineDash([]);
  g.globalCompositeOperation = 'source-over';
  g.fillStyle = '#000'; g.beginPath(); g.arc(cx0, cy0, R, 0, R2); g.fill();
  g.globalCompositeOperation = 'lighter';
  g.strokeStyle = 'rgba(255,245,220,.95)'; g.lineWidth = R * 0.07; g.beginPath(); g.arc(cx0, cy0, R * 1.04, 0, R2); g.stroke();
  disk(true);
  // 원반 위 잔해
  for (let i = 0; i < 40; i++) { const s0 = STARS[i + 300], rr = R * (1.7 + 4 * s0[0]), a = s0[1] * R2 + t * 2.2 / (rr / R), x = cx0 + Math.cos(a) * rr, y = cy0 + Math.sin(a) * rr * 0.19; if (Math.sin(a) < 0 && Math.abs(x - cx0) < R * 1.1) continue;
    g.fillStyle = 'rgba(255,250,220,.95)'; g.fillRect(x, y, S * 0.006, S * 0.004); }
  g.globalCompositeOperation = 'source-over';
}

/* --- 워프 --- */
function sceneWarp(g, t) {
  const S = H; g.fillStyle = 'rgb(2,3,12)'; g.fillRect(0, 0, W, WH);
  const cx0 = refM.x + refM.w * 0.5 + Math.sin(t * 0.3) * S * 0.08, cy0 = refM.y + refM.h * 0.5 + Math.cos(t * 0.23) * S * 0.05, ph = 0.22 * (t - 1.5 * Math.cos(t * 0.4)), surge = 1 + 0.6 * Math.sin(t * 0.4);
  g.globalCompositeOperation = 'lighter';
  rg(g, cx0, cy0, S * 0.55, [[0, 'rgba(210,230,255,.75)'], [0.12, 'rgba(120,140,255,.4)'], [0.5, 'rgba(90,40,180,.15)'], [1, 'rgba(0,0,0,0)']]);
  // 터널 고리
  for (let k = 0; k < 9; k++) { const z = fract(k / 9 + ph * 0.6), d = Math.pow(z, 2.4) * S * 1.9; g.strokeStyle = `rgba(150,90,255,${(0.35 * z).toFixed(2)})`; g.lineWidth = S * (0.003 + 0.01 * z);
    g.beginPath(); g.ellipse(cx0, cy0, d * 1.25, d, 0, 0, R2); g.stroke(); }
  g.lineCap = 'round';
  const COL = ['255,255,255', '140,230,255', '255,120,230', '180,160,255'];
  for (let i = 0; i < 420; i++) { const s0 = STARS[i], ang = s0[0] * R2, sp = 0.5 + s0[2], z = fract(s0[1] + ph * sp), len = (0.03 + 0.05 * sp) * surge;
    const d0 = Math.pow(z, 2.4) * S * 1.9, d1 = Math.pow(Math.max(0, z - len), 2.4) * S * 1.9, ca = Math.cos(ang) * 1.25, sa = Math.sin(ang);
    g.strokeStyle = `rgba(${COL[(s0[3] * 4) | 0]},${Math.min(1, z * 1.4).toFixed(2)})`; g.lineWidth = S * (0.002 + 0.007 * z);
    g.beginPath(); g.moveTo(cx0 + ca * d1, cy0 + sa * d1); g.lineTo(cx0 + ca * d0, cy0 + sa * d0); g.stroke(); }
  // 지나가는 행성
  { const per = 26, u = mod(t, per) / per, z = Math.pow(u, 3), d = z * S * 2.2, x = cx0 + d * 1.1, y = cy0 - d * 0.45, r = S * (0.01 + 0.5 * z);
    if (u < 0.97) { g.globalCompositeOperation = 'source-over'; const pg = g.createRadialGradient(x - r * 0.4, y - r * 0.4, r * 0.1, x, y, r); pg.addColorStop(0, 'rgb(150,240,255)'); pg.addColorStop(0.6, 'rgb(40,90,200)'); pg.addColorStop(1, 'rgb(10,10,40)'); g.fillStyle = pg; g.beginPath(); g.arc(x, y, r, 0, R2); g.fill(); } }
  g.globalCompositeOperation = 'source-over';
}

const SCN = [sceneGalaxy, sceneHole, sceneWarp];
const TINT = [[150, 175, 255], [255, 190, 110], [180, 140, 255]];
const SCN_NAME = ['GALAXY', 'BLACK HOLE', 'HYPERSPACE'];
const HUD = [
  t => ['distance', (2.537 - t * 0.00002).toFixed(5) + ' Mly'],
  t => ['event horizon', (11.8 + Math.sin(t * 0.3) * 0.2).toFixed(2) + ' AU'],
  t => ['velocity', 'c x ' + (9.4 + 2.2 * Math.sin(t * 0.4)).toFixed(2)],
];
const RAIN0 = 0.1;
const CODE = `# [universe]  stars = spiral(arms=2, pitch=12.4deg)
G, C          = 6.674e-11, 299_792_458
ARMS, TWIST   = 2, 2.2
R_S = 2 * G * M / C**2               # schwarzschild radius

def spiral_arm(r, k):
    theta = k * pi + log(1 + 9 * r) * TWIST
    return polar(r, theta + omega * t)

def lens(ray, mass):
    b = impact(ray)                  # impact parameter
    return ray.bend(4 * G * mass / (C**2 * b))

def warp(stars, z):
    for s in stars:
        s.z = (s.z + v * dt) % 1.0   # streak toward camera
        draw_line(s.prev, project(s))

# the sky is mostly empty -- and that is the point
`;
