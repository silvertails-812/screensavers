/* ========== CODE EARTH: 궤도의 지구 · 도시 야경 · 오로라 ========== */
const STARS = Array.from({ length: 420 }, (_, i) => { const f = fract(Math.sin(i * 12.9898 + 4.1) * 43758.5453); return [f, fract(f * 97.31), fract(f * 13.17), fract(f * 7.73)]; });
function rg(g, x, y, r, stops) { const gr = g.createRadialGradient(x, y, 0, x, y, r); for (const s of stops) gr.addColorStop(s[0], s[1]); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); }
function starfield(g, t, n, yMax) {
  const S = H;
  for (let i = 0; i < n; i++) { const s0 = STARS[i % STARS.length], x = s0[0] * W, y = s0[1] * WH * yMax, tw = 0.5 + 0.5 * Math.sin(t * (0.8 + s0[2] * 2) + i), s = S * (0.002 + 0.004 * s0[2]) * (0.6 + tw);
    g.fillStyle = `rgba(230,240,255,${(0.25 + 0.75 * tw).toFixed(2)})`; g.fillRect(x, y, s, s); }
}

/* --- 대륙 지도(대략) --- */
const LANDP = [
  [[-168, 66], [-162, 70], [-140, 70], [-120, 72], [-95, 74], [-80, 72], [-62, 60], [-56, 52], [-66, 45], [-70, 42], [-76, 35], [-81, 31], [-80, 25], [-82, 28], [-84, 30], [-90, 29], [-97, 27], [-97, 21], [-92, 18], [-88, 21], [-87, 16], [-83, 10], [-79, 8], [-82, 7], [-86, 12], [-92, 15], [-105, 20], [-112, 30], [-117, 32], [-124, 40], [-124, 48], [-131, 55], [-140, 60], [-152, 58], [-165, 60]],
  [[-55, 60], [-44, 60], [-20, 70], [-18, 80], [-40, 83], [-60, 82], [-72, 78], [-60, 70]],
  [[-80, 8], [-72, 12], [-62, 10], [-52, 5], [-35, -5], [-38, -13], [-40, -22], [-48, -26], [-53, -34], [-58, -38], [-65, -42], [-66, -55], [-72, -52], [-75, -45], [-72, -30], [-71, -18], [-76, -14], [-81, -5], [-80, 0]],
  [[-10, 36], [-9, 43], [-2, 44], [-5, 48], [2, 51], [8, 54], [10, 58], [5, 62], [15, 69], [28, 71], [40, 67], [60, 69], [70, 73], [90, 76], [110, 77], [130, 72], [150, 71], [170, 70], [180, 66], [175, 62], [163, 60], [160, 54], [156, 51], [143, 52], [140, 48], [135, 43], [130, 42], [128, 40], [125, 40], [121, 39], [122, 37], [119, 35], [121, 32], [122, 30], [121, 24], [110, 20], [108, 12], [104, 9], [100, 13], [98, 8], [100, 3], [103, 1], [101, 6], [98, 16], [94, 17], [90, 22], [86, 20], [80, 15], [78, 8], [73, 17], [70, 22], [66, 25], [57, 25], [56, 27], [50, 30], [48, 29], [51, 25], [56, 24], [59, 22], [52, 16], [44, 12], [42, 16], [35, 28], [34, 32], [36, 36], [28, 37], [26, 40], [23, 36], [20, 40], [16, 38], [18, 40], [13, 45], [12, 44], [16, 41], [12, 38], [8, 44], [3, 43], [-1, 37], [-6, 36]],
  [[-17, 15], [-17, 21], [-13, 28], [-6, 36], [10, 37], [20, 32], [32, 31], [34, 28], [38, 18], [43, 12], [51, 12], [42, -1], [40, -11], [35, -24], [27, -34], [20, -35], [17, -29], [12, -17], [13, -6], [9, 0], [9, 4], [-5, 5], [-13, 8]],
  [[114, -22], [122, -18], [130, -12], [137, -12], [142, -11], [146, -19], [153, -26], [150, -37], [141, -38], [135, -34], [131, -31], [115, -34]],
  [[130, 31], [136, 34], [141, 41], [142, 45], [140, 38], [132, 33]],
  [[-5, 50], [1, 51], [0, 54], [-3, 58], [-6, 57], [-4, 54]],
  [[44, -25], [50, -15], [49, -12], [44, -17]],
  [[126, 34.5], [129.4, 35.2], [129.5, 37.5], [128.4, 38.6], [125, 40], [124.7, 38], [126.5, 37.5], [126.3, 35]],
  [[95, 5], [106, -6], [115, -8], [118, -3], [117, 4], [110, 1], [104, -2]],
  [[131, -1], [141, -3], [150, -10], [141, -9], [134, -4]],
  [[167, -46], [174, -41], [178, -38], [172, -34], [168, -44]],
];
const LAND = (() => {
  const inP = (x, y, P) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
  const m = new Uint8Array(180 * 90);
  for (let j = 0; j < 90; j++) for (let i = 0; i < 180; i++) { const lon = -179 + i * 2, lat = -89 + j * 2; m[j * 180 + i] = lat < -66 ? 2 : LANDP.some(P => inP(lon, lat, P)) ? 1 : 0; }
  return m;
})();
function sceneOrbit(g, t) {
  const S = H; g.fillStyle = 'rgb(1,2,8)'; g.fillRect(0, 0, W, WH);
  starfield(g, t, 260, 1);
  const gx = refM.x + refM.w * 0.5, gy = refM.y + refM.h * 0.52, Rg = S * 0.37, lon0 = t * 0.13 - 2.0, roll = 0.38, cr = Math.cos(roll), sr = Math.sin(roll);
  const Lx = -0.72, Ly = 0.3, Lz = 0.62;
  g.globalCompositeOperation = 'lighter';
  rg(g, gx, gy, Rg * 1.25, [[0.78, 'rgba(40,120,255,0)'], [0.8, 'rgba(70,160,255,.55)'], [0.86, 'rgba(40,110,255,.2)'], [1, 'rgba(0,0,0,0)']]);
  g.globalCompositeOperation = 'source-over';
  g.fillStyle = 'rgb(2,6,20)'; g.beginPath(); g.arc(gx, gy, Rg, 0, R2); g.fill();
  const st = 3, D = Math.PI / 180, ps = Rg * st * D * 1.25;
  for (let lat = -88.5; lat < 90; lat += st) { const cl = Math.cos(lat * D), sl = Math.sin(lat * D), j = Math.min(89, Math.max(0, ((lat + 89) / 2) | 0));
    for (let lon = -180; lon < 180; lon += st) { const a = lon * D + lon0, x = cl * Math.sin(a), y = sl, z = cl * Math.cos(a); if (z <= 0.02) continue;
      const X = x * cr - y * sr, Y = x * sr + y * cr, lit = Math.max(0, X * Lx + Y * Ly + z * Lz), land = LAND[j * 180 + (((lon + 179) / 2) | 0) % 180];
      const cloud = Math.sin(lon * 0.09 + lat * 0.05 + t * 0.06) * Math.sin(lat * 0.13 - lon * 0.04 + 1.3) + 0.35 * Math.sin(lon * 0.23 - t * 0.04 + lat * 0.17);
      let r, gg, b;
      if (land === 2) { r = 225; gg = 235; b = 250; }
      else if (land) { const dry = Math.abs(Math.abs(lat) - 24) < 9 ? 1 : 0; r = dry ? 190 : 60 + Math.abs(lat); gg = dry ? 160 : 150 - Math.abs(lat) * 0.6; b = dry ? 90 : 60; if (Math.abs(lat) > 60) { r = 200; gg = 210; b = 220; } }
      else { r = 28; gg = 105; b = 215; }
      const sh = 0.08 + 0.92 * lit; r *= sh; gg *= sh; b *= sh;
      if (cloud > 0.55) { const c = Math.min(1, (cloud - 0.55) * 2.2) * 0.85, cv2 = 240 * (0.06 + 0.94 * lit); r = lerp(r, cv2, c); gg = lerp(gg, cv2, c); b = lerp(b, cv2 + 10, c); }
      else if (land === 1 && lit < 0.12 && (hash(lon + 500, lat + 500, 7) % 100) < 42) { const k = 1 - lit / 0.12, f = 0.6 + 0.4 * Math.sin(t * 2 + lon); r = lerp(r, 255, k * f); gg = lerp(gg, 190, k * f); b = lerp(b, 90, k * f); }
      if (!land && lit > 0.82) { const sp = (lit - 0.82) * 5; r += 160 * sp; gg += 170 * sp; b += 160 * sp; }
      g.fillStyle = `rgb(${r | 0},${gg | 0},${b | 0})`; g.fillRect(gx + X * Rg - ps / 2, gy - Y * Rg - ps / 2, ps, ps); } }
  // 해 뜨는 가장자리
  g.globalCompositeOperation = 'lighter';
  { const sx = gx + Lx * Rg * 1.02, sy = gy - Ly * Rg * 1.02; rg(g, sx, sy, S * 0.4, [[0, 'rgba(255,250,230,.8)'], [0.06, 'rgba(255,220,150,.3)'], [0.4, 'rgba(255,160,80,.05)'], [1, 'rgba(0,0,0,0)']]);
    g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = S * 0.004; g.beginPath(); g.moveTo(sx - S * 0.25, sy); g.lineTo(sx + S * 0.25, sy); g.moveTo(sx, sy - S * 0.12); g.lineTo(sx, sy + S * 0.12); g.stroke(); }
  // 달 · 위성
  { const a = t * 0.11 + 1, mx = gx + Math.cos(a) * Rg * 2.3, my = gy + Math.sin(a) * Rg * 0.35, front = Math.sin(a) > 0;
    const drawMoon = () => { const mg = g.createRadialGradient(mx + Rg * 0.05, my - Rg * 0.05, 1, mx, my, Rg * 0.17); mg.addColorStop(0, 'rgb(240,240,235)'); mg.addColorStop(1, 'rgb(70,70,80)'); g.fillStyle = mg; g.beginPath(); g.arc(mx, my, Rg * 0.17, 0, R2); g.fill(); };
    g.globalCompositeOperation = 'source-over'; if (front || Math.hypot(mx - gx, my - gy) > Rg * 1.17) drawMoon();
    const b = t * 0.55, ix = gx + Math.cos(b) * Rg * 1.18, iy = gy + Math.sin(b) * Rg * 0.42 - Math.cos(b) * Rg * 0.25;
    if (Math.sin(b) > -0.2 || Math.hypot(ix - gx, iy - gy) > Rg) { g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(255,255,255,.95)'; g.fillRect(ix - S * 0.012, iy - S * 0.003, S * 0.024, S * 0.006); g.fillStyle = 'rgba(120,180,255,.9)'; g.fillRect(ix - S * 0.004, iy - S * 0.01, S * 0.008, S * 0.02);
      for (let k = 1; k < 10; k++) { const bb = b - k * 0.03; g.fillStyle = `rgba(150,220,255,${(0.5 - k * 0.05).toFixed(2)})`; g.fillRect(gx + Math.cos(bb) * Rg * 1.18, gy + Math.sin(bb) * Rg * 0.42 - Math.cos(bb) * Rg * 0.25, S * 0.004, S * 0.004); } } }
  g.globalCompositeOperation = 'source-over';
}

/* --- 도시 야경 --- */
const CITY = (() => {
  const L = []; const S0 = 1000;
  for (let l = 0; l < 3; l++) { const b = []; let x = 0, i = 0;
    while (x < S0 * 4.2) { const h1 = fract(Math.sin((l * 977 + i) * 12.9898) * 43758.5453), h2 = fract(h1 * 91.7), h3 = fract(h1 * 37.3), w = S0 * (0.05 + 0.07 * h2) * (1 + l * 0.25), hh = S0 * ([0.22, 0.32, 0.42][l] + [0.2, 0.3, 0.35][l] * h1 * h1);
      b.push({ x, w, h: hh, top: h3 < 0.25 ? 1 : h3 < 0.45 ? 2 : 0, neon: h3 > 0.82 ? ['255,60,200', '60,230,255', '255,200,60'][i % 3] : null, seed: i * 31 + l * 7 }); x += w + S0 * (0.004 + 0.02 * h3); i++; }
    L.push({ b, span: x }); }
  return L;
})();
function sceneCity(g, t) {
  const S = H, k = S / 1000, base = WH * 0.8;
  let gr = g.createLinearGradient(0, 0, 0, base); gr.addColorStop(0, 'rgb(10,6,34)'); gr.addColorStop(0.45, 'rgb(48,22,96)'); gr.addColorStop(0.75, 'rgb(150,50,130)'); gr.addColorStop(1, 'rgb(255,120,90)'); g.fillStyle = gr; g.fillRect(0, 0, W, base);
  starfield(g, t, 120, 0.45);
  g.globalCompositeOperation = 'lighter';
  { const mx = refM.x + refM.w * 0.78, my = refM.y + S * 0.18; rg(g, mx, my, S * 0.28, [[0, 'rgba(255,240,220,.35)'], [1, 'rgba(0,0,0,0)']]); g.fillStyle = 'rgb(255,245,225)'; g.beginPath(); g.arc(mx, my, S * 0.055, 0, R2); g.fill();
    g.globalCompositeOperation = 'source-over'; g.fillStyle = 'rgba(30,14,60,.9)'; g.beginPath(); g.arc(mx + S * 0.022, my - S * 0.012, S * 0.05, 0, R2); g.fill(); g.globalCompositeOperation = 'lighter'; }
  // 서치라이트
  for (let i = 0; i < 3; i++) { const x0 = W * (0.2 + 0.3 * i), a = -Math.PI / 2 + Math.sin(t * 0.35 + i * 2.1) * 0.55, len = S * 1.2, sp = 0.05;
    const lg = g.createLinearGradient(x0, base, x0 + Math.cos(a) * len, base + Math.sin(a) * len); lg.addColorStop(0, 'rgba(180,200,255,.32)'); lg.addColorStop(1, 'rgba(180,200,255,0)'); g.fillStyle = lg;
    g.beginPath(); g.moveTo(x0, base); g.lineTo(x0 + Math.cos(a - sp) * len, base + Math.sin(a - sp) * len); g.lineTo(x0 + Math.cos(a + sp) * len, base + Math.sin(a + sp) * len); g.fill(); }
  g.globalCompositeOperation = 'source-over';
  const BODY = ['rgb(92,56,150)', 'rgb(46,30,92)', 'rgb(16,12,34)'], EDGE = ['rgba(200,150,255,.55)', 'rgba(140,110,240,.7)', 'rgba(255,90,200,.8)'], WIN = [0.35, 0.6, 1], SPD = [0.012, 0.025, 0.05];
  CITY.forEach((layer, l) => { const off = mod(t * S * SPD[l], layer.span * k);
    for (let rep = 0; rep < 2; rep++) for (const bd of layer.b) {
      const x = bd.x * k - off + rep * layer.span * k, w = bd.w * k, h = bd.h * k, y = base - h; if (x > W || x + w < 0) continue;
      g.fillStyle = BODY[l]; g.fillRect(x, y, w, h); g.strokeStyle = EDGE[l]; g.lineWidth = S * 0.003; g.beginPath(); g.moveTo(x, base); g.lineTo(x, y); g.lineTo(x + w, y); g.lineTo(x + w, base); g.stroke(); g.fillStyle = BODY[l];
      if (bd.top === 1) { g.fillRect(x + w * 0.45, y - S * 0.06, w * 0.1, S * 0.06); if (Math.sin(t * 3 + bd.seed) > 0.2) { g.fillStyle = 'rgb(255,40,40)'; g.fillRect(x + w * 0.42, y - S * 0.068, w * 0.16, S * 0.012); } }
      else if (bd.top === 2) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + w / 2, y - w * 0.4); g.lineTo(x + w, y); g.fill(); }
      const ww = S * 0.009 * (1 + l * 0.2), wh = S * 0.012 * (1 + l * 0.2), gx2 = ww * 2, gy2 = wh * 2, tk = Math.floor(t * 0.5);
      for (let wy = y + wh; wy < base - wh * 2; wy += gy2) for (let wx = x + ww * 0.8; wx < x + w - ww * 1.2; wx += gx2) {
        const hv = hash(bd.seed, (wx - x) / gx2 | 0, (wy - y) / gy2 | 0) % 100; if (hv > 38 + ((hash(bd.seed, wy | 0, tk) % 7) === 0 ? 8 : 0)) continue;
        const a = WIN[l]; g.fillStyle = hv < 8 ? `rgba(140,220,255,${a})` : hv < 14 ? `rgba(255,255,240,${a})` : `rgba(255,200,110,${a})`; g.fillRect(wx, wy, ww, wh); }
      if (bd.neon && l > 0) { const on = Math.sin(t * 9 + bd.seed) > -0.85; if (on) { g.fillStyle = `rgb(${bd.neon})`; g.fillRect(x + w * 0.1, y + h * 0.15, Math.max(S * 0.01, w * 0.08), h * 0.35); g.globalCompositeOperation = 'lighter'; rg(g, x + w * 0.14, y + h * 0.32, h * 0.25, [[0, `rgba(${bd.neon},.35)`], [1, 'rgba(0,0,0,0)']]); g.globalCompositeOperation = 'source-over'; } }
    } });
  // 도로와 차
  g.fillStyle = 'rgb(22,16,40)'; g.fillRect(0, base, W, WH - base); g.fillStyle = 'rgba(255,90,200,.7)'; g.fillRect(0, base, W, S * 0.004);
  g.fillStyle = 'rgba(255,200,120,.5)'; for (let x = mod(-t * S * 0.3, S * 0.12); x < W; x += S * 0.12) g.fillRect(x, base + (WH - base) * 0.5, S * 0.05, S * 0.004);
  g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 26; i++) { const f = fract(Math.sin(i * 77.7) * 999), lane = i % 2, sp = S * (0.25 + 0.2 * f), x = lane ? mod(f * W * 3 - t * sp, W + S * 0.4) - S * 0.2 : mod(f * W * 3 + t * sp, W + S * 0.4) - S * 0.2, y = base + (WH - base) * (lane ? 0.3 : 0.72);
    const col = lane ? '255,40,60' : '255,245,210', dir = lane ? 1 : -1, len = S * 0.08;
    const lg = g.createLinearGradient(x, 0, x + dir * len, 0); lg.addColorStop(0, `rgba(${col},.95)`); lg.addColorStop(1, `rgba(${col},0)`); g.fillStyle = lg; g.fillRect(Math.min(x, x + dir * len), y - S * 0.004, len, S * 0.008);
    g.fillStyle = `rgba(${col},.18)`; g.fillRect(x - S * 0.004, y, S * 0.008, (WH - y) * 0.9); }
  // 빗줄기
  g.strokeStyle = 'rgba(170,190,255,.22)'; g.lineWidth = Math.max(1, S * 0.0015);
  g.beginPath(); for (let i = 0; i < 90; i++) { const f = fract(Math.sin(i * 45.1) * 9999), x = mod(f * W + t * S * 0.1, W), y = mod(fract(f * 17.3) * WH + t * S * 1.6, WH); g.moveTo(x, y); g.lineTo(x - S * 0.012, y + S * 0.06); } g.stroke();
  // 비행기
  { const per = 34, u = mod(t, per) / per, x = lerp(-0.05, 1.05, u) * W, y = WH * 0.14 + u * S * 0.05; if (Math.floor(t * 2) % 2) { g.fillStyle = 'rgb(255,60,60)'; g.fillRect(x, y, S * 0.006, S * 0.006); } g.fillStyle = 'rgba(255,255,255,.9)'; g.fillRect(x + S * 0.012, y, S * 0.004, S * 0.004); }
  g.globalCompositeOperation = 'source-over';
}

/* --- 오로라와 호수 --- */
function ridge(x, s, a, b) { return Math.sin(x * a + s) * 0.5 + Math.sin(x * b * 2.3 + s * 1.7) * 0.25 + Math.sin(x * a * 5.1 + s * 3.1) * 0.12; }
function aurora(g, t, S, yBase) {
  const step = S * 0.012;
  const B = [[0.36, '90,255,160', '170,90,255', 1], [0.45, '60,255,210', '110,130,255', 0.75], [0.26, '210,255,120', '255,90,210', 0.55]];
  B.forEach((bd, bi) => { const amp = S * 0.1, hh = S * (0.2 + bi * 0.05), ys = [];
    const Y = x => { const u = x / S; return yBase + WH * bd[0] + Math.sin(u * 1.6 + t * 0.15 + bi * 2) * amp + Math.sin(u * 4.3 - t * 0.27 + bi) * amp * 0.35; };
    for (let x = 0; x <= W + step; x += step) { const u = x / S, y = Y(x), ray = 0.55 + 0.45 * Math.sin(u * 31 + t * 0.9 + bi * 4 + Math.sin(u * 3 - t * 0.2) * 3), a = bd[3] * ray * (0.65 + 0.35 * Math.sin(u * 2.2 + t * 0.4 + bi)), top = y - hh * (0.55 + 0.45 * ray);
      const lg = g.createLinearGradient(0, y, 0, top); lg.addColorStop(0, `rgba(${bd[1]},${(a * 0.75).toFixed(2)})`); lg.addColorStop(0.35, `rgba(${bd[1]},${(a * 0.3).toFixed(2)})`); lg.addColorStop(1, `rgba(${bd[2]},0)`);
      g.fillStyle = lg; g.fillRect(x, top, step * 1.02, y - top); }
    g.strokeStyle = `rgba(${bd[1]},${(0.85 * bd[3]).toFixed(2)})`; g.lineWidth = S * 0.012; g.beginPath();
    for (let x = 0; x <= W + step; x += step) { const y = Y(x); x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); });
}
function sceneAurora(g, t) {
  const S = H, water = WH * 0.72;
  let gr = g.createLinearGradient(0, 0, 0, water); gr.addColorStop(0, 'rgb(3,6,20)'); gr.addColorStop(0.7, 'rgb(12,40,60)'); gr.addColorStop(1, 'rgb(30,90,90)'); g.fillStyle = gr; g.fillRect(0, 0, W, water);
  starfield(g, t, 300, 0.7);
  g.globalCompositeOperation = 'lighter'; aurora(g, t, S, 0);
  for (let k = 0; k < 2; k++) { const per = 13 + k * 8, u = mod(t + k * 6, per) / per; if (u > 0.15) continue; const p = u / 0.15, x = lerp(W * (0.2 + 0.4 * k), W * (0.5 + 0.4 * k), p), y = lerp(WH * 0.05, WH * 0.25, p);
    g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = S * 0.004; g.beginPath(); g.moveTo(x, y); g.lineTo(x - S * 0.2, y - S * 0.07); g.stroke(); }
  g.globalCompositeOperation = 'source-over';
  const mtn = (s, a, b, top, amp, col, snow, edge) => { g.fillStyle = col; g.beginPath(); g.moveTo(0, water); for (let x = 0; x <= W + 8; x += S * 0.01) g.lineTo(x, water - top - ridge(x / S, s, a, b) * amp); g.lineTo(W, water); g.fill(); if (edge) { g.strokeStyle = edge; g.lineWidth = S * 0.004; g.stroke(); }
    if (snow) { g.fillStyle = snow; for (let x = 0; x <= W; x += S * 0.01) { const y = water - top - ridge(x / S, s, a, b) * amp; if (water - y > top + amp * 0.35) g.fillRect(x, y, S * 0.011, (water - y - top - amp * 0.35) * 0.5); } } };
  mtn(1.3, 2.1, 1.1, S * 0.1, S * 0.17, 'rgb(6,10,20)', 'rgba(220,240,255,.9)', 'rgba(190,225,255,.95)');
  mtn(4.7, 3.3, 1.7, S * 0.03, S * 0.07, 'rgb(2,4,8)', null, 'rgba(90,150,210,.7)');
  // 소나무 숲
  g.fillStyle = 'rgb(3,6,10)';
  for (let i = 0; i < W / (S * 0.018); i++) { const f = fract(Math.sin(i * 19.1) * 999), x = i * S * 0.018 + f * S * 0.01, h = S * (0.05 + 0.07 * f), wd = h * 0.32;
    g.beginPath(); g.moveTo(x, water - h); g.lineTo(x + wd, water); g.lineTo(x - wd, water); g.fill(); }
  // 물에 비친 하늘
  g.fillStyle = 'rgb(3,8,16)'; g.fillRect(0, water, W, WH - water);
  g.save(); g.beginPath(); g.rect(0, water, W, WH - water); g.clip(); g.translate(0, water); g.scale(1, -0.55); g.translate(0, -water);
  g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.55; aurora(g, t, S, 0); g.globalAlpha = 1; g.restore();
  g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(150,220,255,.13)';
  for (let i = 0; i < 40; i++) { const f = fract(Math.sin(i * 7.7) * 999), y = water + (WH - water) * fract(f * 3.1), x = mod(f * W + Math.sin(t * 0.5 + i) * S * 0.05, W); g.fillRect(x, y, S * (0.06 + 0.12 * f), S * 0.003); }
  g.globalCompositeOperation = 'source-over';
}

const SCN = [sceneOrbit, sceneCity, sceneAurora];
const TINT = [[110, 210, 255], [255, 140, 210], [90, 255, 170]];
const SCN_NAME = ['ORBIT', 'CITY NIGHT', 'AURORA'];
const HUD = [
  t => ['altitude', (408 + Math.sin(t * 0.2) * 3).toFixed(1) + ' km'],
  t => ['lights', (3120 + Math.floor(Math.sin(t * 0.3) * 140 + t)) + ' on'],
  t => ['kp index', (5 + 2 * Math.sin(t * 0.15)).toFixed(1)],
];
const RAIN0 = 0.11;
const CODE = `# [earth]  r = 6371 km, tilt = 23.44 deg
LAT_STEP, LON_STEP = 3, 3
SUN   = vec3(-0.72, 0.30, 0.62)
CITY  = dict(layers=3, window=0.38, neon=["#ff3cc8", "#3ce6ff"])

def shade(lat, lon, t):
    n = sphere(lat, lon + omega * t)
    lit = max(0, dot(n, SUN))
    if lit < 0.12 and is_land(lat, lon):
        return CITY_LIGHT * (1 - lit / 0.12)   # night side glows
    return albedo(lat, lon) * (0.08 + 0.92 * lit)

def aurora(x, t):
    y = sin(1.6 * x + 0.15 * t) + 0.35 * sin(4.3 * x - 0.27 * t)
    return curtain(y, rays=23)

# home is the small bright dot, at night
`;
