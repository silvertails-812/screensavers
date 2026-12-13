// ======================================================================
// ASCII Wonder: 0 오로라 설원 / 1 블랙홀 강착원반 / 2 우주정거장 창밖 지구 / 3 화산 용암
// 모든 장면은 화면 픽셀 좌표(u = h/1080)로 그린다. 엔진이 칸당 2x3 표본으로 글자로 바꾼다.

// 막대를 단위 그라데이션으로 빠르게 그리기 (위로 H 만큼)
function unitBar(c, b, g, x, y, wd, H, alpha) {
  const kx = b.sw / b.w, ky = b.sh / b.h;
  c.globalAlpha = alpha;
  c.setTransform(kx, 0, 0, ky * H, kx * x, ky * y);
  c.fillStyle = g; c.fillRect(0, -1, wd, 1);
  c.setTransform(kx, 0, 0, ky, 0, 0);
  c.globalAlpha = 1;
}
// 같은 캔버스의 위쪽을 뒤집어 아래에 비추기(물 반사)
function mirror(c, b, axis, y0, y1, alpha, t, u, wob = 1) {
  const src = c.canvas, ky = b.sh / b.h, rowH = b.h / b.sh;
  for (let y = y0; y < y1; y += rowH) {
    const sy = axis - (y - axis) * 1.15;
    if (sy < 0) break;
    const p = (y - y0) / (y1 - y0), off = (sin(y / u * 0.11 + t * 1.4) * 4 + sin(y / u * 0.03 - t * 0.5) * 6) * u * wob * (0.3 + p);
    c.globalAlpha = alpha * (1 - p * 0.5);
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.drawImage(src, 0, floor(sy * ky), b.sw, 1, off * b.sw / b.w, floor(y * ky), b.sw, Math.ceil(rowH * ky));
    c.setTransform(b.sw / b.w, 0, 0, ky, 0, 0);
  }
  c.globalAlpha = 1;
}

// ======================================================================
// 0. 오로라 설원
class Aurora {
  init(b, r) {
    const w = this.w = b.w, h = this.h = b.h, u = this.u = h / 1080;
    this.r = r; this.b = b;
    const hz = this.hz = h * 0.6, lk = this.lk = h * 0.9;
    const [S, s] = b.layer(); this.S = S;
    s.fillStyle = vgrad(s, 0, hz, [[0, '#010207'], [0.55, '#03101b'], [1, '#0a2230']]); s.fillRect(0, 0, w, hz + 2);
    stars(s, r, w, hz * 0.95, 650, u);
    const [L, a] = b.layer(); this.L = L;
    // 먼 설산
    const p1 = r() * 9, p2 = r() * 9;
    const ridge = (x) => hz - h * (0.04 + 0.1 * abs(sin(x / w * 3.1 + p1)) * (0.6 + 0.4 * sin(x / w * 7.3 + p2)) + 0.02 * abs(sin(x / u * 0.02 + p2)));
    a.beginPath(); a.moveTo(0, hz);
    for (let x = 0; x <= w; x += 5 * u) a.lineTo(x, ridge(x));
    a.lineTo(w, hz); a.closePath();
    a.fillStyle = vgrad(a, hz - h * 0.2, hz, [[0, '#6a849a'], [0.3, '#2c3e4e'], [1, '#0a131c']]); a.fill();
    a.strokeStyle = 'rgba(170,210,230,0.35)'; a.lineWidth = 1.5 * u;
    for (let x = 0; x < w; x += 9 * u) { const y = ridge(x); if (r() < 0.6) { a.beginPath(); a.moveTo(x, y + 2 * u); a.lineTo(x + (r() - 0.5) * 20 * u, y + (10 + r() * 40) * u); a.stroke(); } }
    // 숲 두 줄
    for (const [row, col, hmin, hmax] of [[0, '#0b1a20', 18, 40], [1, '#02060a', 30, 80]]) {
      for (let x = -10 * u; x < w + 10 * u; x += (4 + r() * 5) * u) {
        const th = (hmin + r() * (hmax - hmin)) * u, base = hz + (row ? 3 : -2) * u, bw = th * 0.28;
        a.fillStyle = col; a.beginPath(); a.moveTo(x - bw, base);
        for (let k = 0; k < 5; k++) { const f = k / 5; a.lineTo(x - bw * (1 - f), base - th * f); a.lineTo(x - bw * (1 - f) * 0.5, base - th * f - th * 0.06); }
        a.lineTo(x, base - th); for (let k = 4; k >= 0; k--) { const f = k / 5; a.lineTo(x + bw * (1 - f) * 0.5, base - th * f - th * 0.06); a.lineTo(x + bw * (1 - f), base - th * f); }
        a.closePath(); a.fill();
        if (row === 1 && r() < 0.4) { a.fillStyle = 'rgba(200,225,240,0.18)'; a.fillRect(x - bw * 0.5, base - th * 0.5, bw * 0.4, 1.5 * u); }
      }
    }
    // 오두막
    const cx = w * (0.15 + r() * 0.7), cb = hz + 4 * u;
    a.fillStyle = '#0a0806'; a.fillRect(cx - 40 * u, cb - 42 * u, 80 * u, 42 * u);
    poly(a, [cx - 50 * u, cb - 40 * u, cx, cb - 78 * u, cx + 50 * u, cb - 40 * u], '#d6e4ee');
    poly(a, [cx - 46 * u, cb - 36 * u, cx, cb - 70 * u, cx + 46 * u, cb - 36 * u], '#120d0a');
    a.fillStyle = '#ffbe6e'; a.fillRect(cx - 24 * u, cb - 30 * u, 16 * u, 14 * u); a.fillRect(cx + 8 * u, cb - 30 * u, 16 * u, 14 * u);
    glow(a, cx, cb - 22 * u, 90 * u, [255, 170, 90], 0.35);
    this.cabin = { x: cx, y: cb - 23 * u };
    a.fillStyle = '#0d0907'; a.fillRect(cx + 22 * u, cb - 86 * u, 8 * u, 24 * u);
    // 얼어붙은 호수
    a.fillStyle = vgrad(a, hz, lk, [[0, '#06141e'], [1, '#030a10']]); a.fillRect(0, hz + 4 * u, w, lk - hz);
    a.strokeStyle = 'rgba(140,180,210,0.08)'; a.lineWidth = u;
    for (let k = 0; k < 30; k++) { let x = r() * w, y = hz + r() * (lk - hz); a.beginPath(); a.moveTo(x, y); for (let q = 0; q < 6; q++) { x += (r() - 0.3) * 60 * u; y += (r() - 0.5) * 8 * u; a.lineTo(x, y); } a.stroke(); }
    // 앞쪽 눈더미
    a.beginPath(); a.moveTo(0, h);
    for (let x = 0; x <= w; x += 10 * u) a.lineTo(x, lk + h * 0.02 * sin(x / w * 5 + p1) + h * 0.01 * sin(x / w * 17));
    a.lineTo(w, h); a.closePath();
    a.fillStyle = vgrad(a, lk - h * 0.03, h, [[0, '#2d4252'], [0.3, '#16232d'], [1, '#0a1218']]); a.fill();
    this.sparkle = Array.from({ length: 140 }, () => ({ x: r() * w, y: lk + r() * (h - lk), ph: r() * 9, sp: 1 + r() * 3 }));
    this.flakes = Array.from({ length: 70 }, () => ({ x: r() * w, y: r() * h, v: (12 + r() * 25) * u, ph: r() * 9 }));
    this.bands = [0, 1, 2].map(k => ({ y: h * (0.17 + 0.085 * k + r() * 0.04), amp: h * (0.04 + r() * 0.03), f1: 1 + r() * 1.5, f2: 3 + r() * 3, f3: 1.5 + r() * 2, ph: r() * 9, ph2: r() * 9, H: h * (0.26 - 0.05 * k), a: [0.95, 0.7, 0.45][k] }));
    const mk = (stops) => { const g = s.createLinearGradient(0, 0, 0, -1); stops.forEach(([o, c2]) => g.addColorStop(o, c2)); return g; };
    this.gMain = mk([[0, 'rgba(190,255,210,1)'], [0.07, 'rgba(70,255,150,0.95)'], [0.35, 'rgba(40,210,150,0.5)'], [0.7, 'rgba(110,80,210,0.25)'], [1, 'rgba(170,60,210,0)']]);
    this.gPink = mk([[0, 'rgba(255,90,170,0.6)'], [1, 'rgba(255,90,170,0)']]);
    this.meteor = null;
    this.t = 0;
  }
  update(dt) {
    const r = this.r, { w, h, u } = this;
    this.t += dt;
    for (const f of this.flakes) { f.y += f.v * dt; f.x += sin(this.t * 0.7 + f.ph) * 8 * u * dt; if (f.y > h) { f.y = -5 * u; f.x = r() * w; } }
    if (!this.meteor && r() < dt / 12) this.meteor = { x: r() * w, y: r() * h * 0.25, vx: (r() < 0.5 ? -1 : 1) * 700 * u, vy: 260 * u, life: 0.8 };
    if (this.meteor) { const m = this.meteor; m.x += m.vx * dt; m.y += m.vy * dt; m.life -= dt; if (m.life < 0) this.meteor = null; }
  }
  paint(c) {
    const { w, h, u, t, b, hz, lk } = this;
    c.drawImage(this.S, 0, 0, w, h);
    c.globalCompositeOperation = 'lighter';
    ellipseGlow(c, w / 2, hz - h * 0.15, w * 0.7, h * 0.35, [40, 200, 140], 0.16 + 0.05 * sin(t * 0.3));
    const sx = 5 * u;
    for (const bd of this.bands) {
      for (let x = -sx; x < w + sx; x += sx) {
        const xn = x / w * 2 * PI;
        const yb = bd.y + sin(xn * bd.f1 + t * 0.07 + bd.ph) * bd.amp + sin(xn * bd.f2 - t * 0.11) * bd.amp * 0.4;
        let I = pow(0.5 + 0.5 * sin(xn * bd.f3 + t * 0.21 + bd.ph2), 2) * (0.55 + 0.45 * sin(x / u * 0.045 - t * 1.1 + bd.ph)) + 0.08;
        I *= 0.75 + 0.25 * sin(t * 0.5 + bd.ph);
        const H = bd.H * (0.6 + 0.4 * sin(xn * 3.7 + t * 0.13 + bd.ph));
        unitBar(c, b, this.gMain, x, yb, sx * 1.15, H, min(1, I * bd.a * 1.6));
        if (I > 0.5) unitBar(c, b, this.gPink, x, yb + 10 * u, sx * 1.15, 12 * u, (I - 0.5) * 0.6 * bd.a);
      }
    }
    if (this.meteor) {
      const m = this.meteor, g = c.createLinearGradient(m.x, m.y, m.x - m.vx * 0.12, m.y - m.vy * 0.12);
      g.addColorStop(0, 'rgba(255,255,255,0.9)'); g.addColorStop(1, 'rgba(255,255,255,0)');
      c.strokeStyle = g; c.lineWidth = 2 * u; c.beginPath(); c.moveTo(m.x, m.y); c.lineTo(m.x - m.vx * 0.12, m.y - m.vy * 0.12); c.stroke();
    }
    c.globalCompositeOperation = 'source-over';
    c.drawImage(this.L, 0, 0, w, h);
    mirror(c, b, hz + 4 * u, hz + 5 * u, lk - 2 * u, 0.55, t, u, 0.4);
    c.globalCompositeOperation = 'lighter';
    const cb = this.cabin, g = c.createLinearGradient(0, hz, 0, hz + 120 * u);
    g.addColorStop(0, 'rgba(255,170,90,0.35)'); g.addColorStop(1, 'rgba(255,170,90,0)');
    c.fillStyle = g; c.fillRect(cb.x - 20 * u + sin(t * 1.3) * 2 * u, hz + 6 * u, 40 * u, 120 * u);
    for (const s of this.sparkle) { const f = pow(max(0, sin(t * s.sp + s.ph)), 12); if (f > 0.05) { c.fillStyle = rgba([220, 240, 255], f); c.fillRect(s.x, s.y, 2.5 * u, 2.5 * u); } }
    c.globalCompositeOperation = 'source-over';
    c.fillStyle = 'rgba(220,235,245,0.6)';
    for (const f of this.flakes) c.fillRect(f.x, f.y, 2.2 * u, 2.2 * u);
  }
}

// ======================================================================
// 1. 블랙홀 강착원반
class BlackHole {
  init(b, r) {
    const w = this.w = b.w, h = this.h = b.h, u = this.u = h / 1080;
    this.r = r; this.b = b;
    const cx = this.cx = w * (0.4 + r() * 0.2), cy = this.cy = h * (0.47 + r() * 0.06), rh = this.rh = h * 0.12;
    this.tilt = 0.17 + r() * 0.06;
    const [A, a] = b.layer(); this.A = A;
    a.fillStyle = '#010104'; a.fillRect(0, 0, w, h);
    for (let k = 0; k < 7; k++) glow(a, r() * w, r() * h, (200 + r() * 400) * u, pick(r, [[90, 40, 140], [30, 60, 140], [20, 110, 120], [140, 40, 80]]), 0.12);
    const ang = r() * PI, bx = cos(ang), by = sin(ang);
    for (let k = 0; k < 1400; k++) {
      const s = (r() - 0.5) * 2.4, d = (r() + r() + r() - 1.5) * h * 0.12;
      const x = w / 2 + bx * s * w + -by * d, y = h / 2 + by * s * w + bx * d;
      a.fillStyle = rgba(pick(r, [[255, 255, 255], [200, 215, 255], [255, 220, 180]]), 0.15 + r() * 0.45); a.fillRect(x, y, 1.6 * u, 1.6 * u);
    }
    stars(a, r, w, h, 700, u, (x, y) => (x - cx) ** 2 + (y - cy) ** 2 < (rh * 1.3) ** 2);
    this.parts = [];
    const rin = rh * 1.45, rout = rh * 3.6;
    this.rin = rin; this.rout = rout;
    for (let k = 0; k < 2600; k++) {
      const f = pow(r(), 1.5), rad = rin + (rout - rin) * f;
      this.parts.push({ f, rad, a0: r() * 2 * PI, om: 0.55 / pow(rad / rh, 1.5), b0: 0.35 + 0.65 * pow(r(), 2), len: (3 + r() * 8) * u, bucket: min(7, floor(f * 8)) });
    }
    this.cols = Array.from({ length: 8 }, (_, i) => {
      const f = i / 7;
      return rgba(f < 0.5 ? mix3([255, 246, 220], [255, 170, 70], f * 2) : mix3([255, 170, 70], [190, 50, 15], (f - 0.5) * 2));
    });
    this.parts.sort((p, q) => p.bucket - q.bucket);
    this.t = 0;
  }
  update(dt) { this.t += dt; }
  drawParts(c, half) {
    const { cx, cy, tilt, rh, t, u } = this;
    let cur = -1;
    for (const p of this.parts) {
      const a = p.a0 + t * p.om, sa = sin(a);
      if (half === 'back' ? sa > 0 : half === 'front' ? sa <= 0 : false) continue;
      const ca = cos(a), D = 1 + 0.8 * ca;
      const al = min(1, p.b0 * D * (1 - p.f * 0.5) * 0.9);
      if (al < 0.03) continue;
      if (p.bucket !== cur) { cur = p.bucket; c.fillStyle = this.cols[cur]; }
      c.globalAlpha = al;
      if (half === 'lens' || half === 'lens2') {
        if ((half === 'lens') !== (sa < 0) || p.bucket > 5) continue;
        const rho = rh * 1.12 + (p.rad - this.rin) * 0.32, y = half === 'lens' ? cy - abs(sa) * rho * 0.98 - rho * 0.02 * ca : cy + abs(sa) * rho * 0.85;
        c.globalAlpha = al * (half === 'lens' ? 0.75 : 0.25);
        c.fillRect(cx + ca * rho - 1.5 * u, y - 0.8 * u, 3 * u, 1.6 * u);
      } else {
        c.fillRect(cx + ca * p.rad - p.len / 2, cy + sa * p.rad * tilt - 1.4 * u, p.len, 2.8 * u);
      }
    }
    c.globalAlpha = 1;
  }
  paint(c) {
    const { w, h, u, t, cx, cy, rh, tilt } = this;
    c.drawImage(this.A, 0, 0, w, h);
    c.globalCompositeOperation = 'lighter';
    ellipseGlow(c, cx, cy, this.rout * 1.25, this.rout * 1.25 * tilt * 1.6, [255, 140, 50], 0.28);
    glow(c, cx, cy, rh * 2.6, [255, 170, 90], 0.18);
    for (const s of [-1, 1]) {
      const g = c.createLinearGradient(cx, cy, cx, cy + s * h * 0.6); g.addColorStop(0, 'rgba(120,170,255,0.12)'); g.addColorStop(1, 'rgba(120,170,255,0)');
      const wd = rh * (0.2 + 0.05 * sin(t * 0.8));
      poly(c, [cx - wd * 0.3, cy, cx + wd * 0.3, cy, cx + wd, cy + s * h * 0.6, cx - wd, cy + s * h * 0.6], g);
    }
    ellipseGlow(c, cx, cy, this.rout, this.rout * tilt, [255, 150, 60], 0.75);
    ellipseGlow(c, cx, cy, this.rin * 1.6, this.rin * 1.6 * tilt, [255, 235, 190], 0.6);
    this.drawParts(c, 'back');
    c.strokeStyle = 'rgba(255,170,90,0.4)'; c.lineWidth = rh * 0.55; c.beginPath(); c.arc(cx, cy, rh * 1.45, PI, 2 * PI); c.stroke();
    c.strokeStyle = 'rgba(255,235,190,0.55)'; c.lineWidth = rh * 0.16; c.beginPath(); c.arc(cx, cy, rh * 1.22, PI, 2 * PI); c.stroke();
    this.drawParts(c, 'lens');
    c.globalCompositeOperation = 'source-over';
    c.fillStyle = '#000'; c.beginPath(); c.arc(cx, cy, rh, 0, 2 * PI); c.fill();
    c.globalCompositeOperation = 'lighter';
    c.strokeStyle = 'rgba(255,225,170,0.85)'; c.lineWidth = 2.4 * u; c.beginPath(); c.arc(cx, cy, rh * 1.04, 0, 2 * PI); c.stroke();
    c.strokeStyle = 'rgba(255,180,100,0.3)'; c.lineWidth = 8 * u; c.beginPath(); c.arc(cx, cy, rh * 1.08, 0, 2 * PI); c.stroke();
    c.strokeStyle = 'rgba(255,160,80,0.2)'; c.lineWidth = rh * 0.25; c.beginPath(); c.arc(cx, cy, rh * 1.3, 0, PI); c.stroke();
    this.drawParts(c, 'lens2');
    ellipseGlow(c, cx, cy + rh * 0.05, this.rout * 0.95, this.rout * tilt * 0.8, [255, 150, 60], 0.35);
    this.drawParts(c, 'front');
    c.globalCompositeOperation = 'source-over';
  }
  overlay(b) {
    const d = new Date(), pad = (n) => String(n).padStart(2, '0');
    const col = [90, 200, 220];
    b.text(3, 2, 'TARGET  SGR-X*', col, 0.3);
    b.text(3, 3, 'DIST    26,670 LY', col, 0.3);
    b.text(3, 4, 'MASS    4.1E6 MSUN', col, 0.3);
    b.text(3, 5, `T+      ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`, col, 0.3);
  }
}

// ======================================================================
// 2. 우주정거장 창밖 지구
class Orbit {
  init(b, r) {
    const w = this.w = b.w, h = this.h = b.h, u = this.u = h / 1080;
    this.r = r; this.b = b;
    const ex = this.ex = w * (0.42 + r() * 0.16), ey = this.ey = h * 1.6, R = this.R = h * 1.3;
    this.tau = 0.55;
    const [A, a] = b.layer(); this.A = A;
    a.fillStyle = '#000003'; a.fillRect(0, 0, w, h);
    stars(a, r, w, h * 0.7, 500, u, (x, y) => (x - ex) ** 2 + (y - ey) ** 2 < (R * 1.02) ** 2);
    // 도시 불빛(대륙 덩어리)과 구름
    this.city = []; this.cloud = [];
    for (let k = 0; k < 150; k++) {
      const lon = r() * 2 * PI, lat = (r() - 0.3) * 1.6, n = 12 + floor(r() * 50), sp = 0.03 + r() * 0.08;
      for (let q = 0; q < n; q++) this.city.push({ lon: lon + (r() + r() - 1) * sp * 2, lat: lat + (r() + r() - 1) * sp, a: 0.3 + r() * 0.7, s: r() < 0.08 ? 2 : 1 });
    }
    for (let k = 0; k < 130; k++) this.cloud.push({ lon: r() * 2 * PI, lat: (r() - 0.3) * 1.6, rx: (0.03 + r() * 0.09), a: 0.15 + r() * 0.3 });
    // 창틀
    const [B, f] = b.layer(); this.B = B;
    const x0 = w * 0.07, x1 = w * 0.93, y0 = h * 0.07, y1 = h * 0.84, rad = h * 0.13;
    this.win = { x0, x1, y0, y1, rad };
    f.fillStyle = vgrad(f, 0, h, [[0, '#17191f'], [1, '#0b0c10']]); f.fillRect(0, 0, w, h);
    f.globalCompositeOperation = 'destination-out';
    f.beginPath(); f.roundRect(x0, y0, x1 - x0, y1 - y0, rad); f.fill();
    f.globalCompositeOperation = 'source-over';
    f.strokeStyle = '#2c3038'; f.lineWidth = 22 * u; f.beginPath(); f.roundRect(x0 - 11 * u, y0 - 11 * u, x1 - x0 + 22 * u, y1 - y0 + 22 * u, rad + 11 * u); f.stroke();
    f.strokeStyle = 'rgba(255,255,255,0.14)'; f.lineWidth = 2 * u; f.beginPath(); f.roundRect(x0 - 21 * u, y0 - 21 * u, x1 - x0 + 42 * u, y1 - y0 + 42 * u, rad + 21 * u); f.stroke();
    f.strokeStyle = 'rgba(0,0,0,0.6)'; f.lineWidth = 3 * u; f.beginPath(); f.roundRect(x0, y0, x1 - x0, y1 - y0, rad); f.stroke();
    for (let k = 0; k < 28; k++) {
      const s = k / 28, per = 2 * (x1 - x0 + y1 - y0), d = s * per;
      let px, py;
      if (d < x1 - x0) { px = x0 + d; py = y0 - 11 * u; } else if (d < x1 - x0 + y1 - y0) { px = x1 + 11 * u; py = y0 + d - (x1 - x0); }
      else if (d < 2 * (x1 - x0) + y1 - y0) { px = x1 - (d - (x1 - x0 + y1 - y0)); py = y1 + 11 * u; } else { px = x0 - 11 * u; py = y1 - (d - 2 * (x1 - x0) - (y1 - y0)); }
      if (px < x0 + rad * 0.6 && (py < y0 + rad * 0.6 || py > y1 - rad * 0.6)) continue;
      if (px > x1 - rad * 0.6 && (py < y0 + rad * 0.6 || py > y1 - rad * 0.6)) continue;
      f.fillStyle = '#4a4f58'; f.beginPath(); f.arc(px, py, 3.5 * u, 0, 2 * PI); f.fill();
    }
    // 아래 패널: 환기구, 손잡이, 화면
    f.fillStyle = 'rgba(0,0,0,0.5)';
    for (let k = 0; k < 7; k++) f.fillRect(w * 0.1, h * 0.9 + k * 9 * u, w * 0.16, 3.5 * u);
    for (const hx of [w * 0.035, w * 0.965]) { f.fillStyle = '#2a2e36'; f.beginPath(); f.roundRect(hx - 9 * u, h * 0.35, 18 * u, h * 0.22, 9 * u); f.fill(); f.fillStyle = 'rgba(255,255,255,0.1)'; f.fillRect(hx - 6 * u, h * 0.36, 2 * u, h * 0.2); }
    const sc = this.screen = { x: w * 0.62, y: h * 0.875, w: w * 0.3, h: h * 0.1 };
    f.fillStyle = '#03110c'; f.fillRect(sc.x, sc.y, sc.w, sc.h);
    f.strokeStyle = '#2c3038'; f.lineWidth = 4 * u; f.strokeRect(sc.x, sc.y, sc.w, sc.h);
    this.leds = Array.from({ length: 6 }, (_, k) => ({ x: w * 0.32 + k * 26 * u, y: h * 0.915, col: pick(r, [[60, 255, 120], [255, 180, 40], [80, 160, 255]]), ph: r() * 9, sp: 0.5 + r() * 2 }));
    this.flash = null;
    this.t = 0;
  }
  proj(lon, lat) {
    const l = lon + this.t * 0.012, cl = cos(lat);
    const x3 = cl * sin(l), y3 = sin(lat), z3 = cl * cos(l), ct = cos(this.tau), st = sin(this.tau);
    const y2 = y3 * ct - z3 * st, z2 = y3 * st + z3 * ct;
    return [this.ex + this.R * x3, this.ey - this.R * y2, z2, x3, y2];
  }
  update(dt) {
    const r = this.r;
    this.t += dt;
    if (!this.flash && r() < dt / 3) { const c = this.cloud[floor(r() * this.cloud.length)]; this.flash = { c, life: 0.25, k: floor(r() * 3) }; }
    if (this.flash) { this.flash.life -= dt; if (this.flash.life < 0) this.flash = null; }
  }
  paint(c) {
    const { w, h, u, t, ex, ey, R, win } = this;
    c.drawImage(this.A, 0, 0, w, h);
    c.save(); c.beginPath(); c.arc(ex, ey, R, 0, 2 * PI); c.clip();
    c.fillStyle = '#020610'; c.fillRect(0, 0, w, h);
    const dg = c.createLinearGradient(ex + R * 0.05, 0, ex + R * 0.7, 0);
    dg.addColorStop(0, 'rgba(40,80,150,0)'); dg.addColorStop(0.35, 'rgba(50,100,170,0.35)'); dg.addColorStop(1, 'rgba(90,150,220,0.75)');
    c.fillStyle = dg; c.fillRect(0, 0, w, h);
    const sunX = 0.82;
    for (const cl of this.cloud) {
      const [x, y, z, x3] = this.proj(cl.lon, cl.lat);
      if (z <= 0.02 || y > h + 50 * u) continue;
      const day = min(1, max(0, (x3 - 0.05) / 0.4)), rx = cl.rx * R * sqrt(z) * 0.6 + 6 * u;
      c.fillStyle = rgba(mix3([60, 70, 100], [235, 240, 250], day), cl.a * (0.35 + 0.65 * day));
      c.beginPath(); c.ellipse(x, y, rx, rx * (0.25 + 0.6 * z), 0, 0, 2 * PI); c.fill();
    }
    c.globalCompositeOperation = 'lighter';
    for (const p of this.city) {
      const [x, y, z, x3] = this.proj(p.lon, p.lat);
      if (z <= 0.03 || x3 > 0.12 || y > h) continue;
      const nf = min(1, (0.12 - x3) / 0.2);
      c.fillStyle = rgba([255, 196, 110], min(1, p.a * nf * min(1, z * 3) * 1.4));
      c.fillRect(x, y, (3 + p.s * 2) * u, (2.4 + p.s * 2) * u * (0.4 + 0.6 * z));
    }
    if (this.flash) {
      const [x, y, z] = this.proj(this.flash.c.lon, this.flash.c.lat);
      if (z > 0.05 && sin(this.flash.life * 80) > 0) glow(c, x, y, 40 * u, [190, 210, 255], 0.8);
    }
    c.restore();
    // 대기 테두리와 일출
    c.globalCompositeOperation = 'lighter';
    for (const [lw, col] of [[26, 'rgba(40,120,255,0.22)'], [10, 'rgba(90,170,255,0.45)'], [3, 'rgba(190,230,255,0.85)']]) {
      c.strokeStyle = col; c.lineWidth = lw * u; c.beginPath(); c.arc(ex, ey, R + lw * u * 0.3, PI * 1.05, PI * 1.95); c.stroke();
    }
    const sa = -PI / 2 + asinSafe((w * sunX - ex) / R), sx = ex + cos(sa) * R, sy = ey + sin(sa) * R;
    c.strokeStyle = 'rgba(255,150,60,0.55)'; c.lineWidth = 9 * u; c.beginPath(); c.arc(ex, ey, R + 3 * u, sa - 0.12, sa + 0.12); c.stroke();
    glow(c, sx, sy - 6 * u, (150 + 30 * sin(t * 0.2)) * u, [255, 220, 170], 0.55);
    const fg = c.createLinearGradient(sx - w * 0.4, 0, sx + w * 0.4, 0);
    fg.addColorStop(0, 'rgba(255,220,180,0)'); fg.addColorStop(0.5, 'rgba(255,230,200,0.35)'); fg.addColorStop(1, 'rgba(255,220,180,0)');
    c.fillStyle = fg; c.fillRect(sx - w * 0.4, sy - 7 * u, w * 0.8, 2.5 * u);
    // 유리 반사
    const rg = c.createLinearGradient(win.x0, win.y0, win.x0 + w * 0.3, win.y0 + h * 0.5);
    rg.addColorStop(0, 'rgba(150,170,200,0)'); rg.addColorStop(0.5, 'rgba(150,170,200,0.05)'); rg.addColorStop(1, 'rgba(150,170,200,0)');
    c.fillStyle = rg; c.fillRect(win.x0, win.y0, w * 0.4, h * 0.6);
    c.globalCompositeOperation = 'source-over';
    c.drawImage(this.B, 0, 0, w, h);
    for (const l of this.leds) {
      const on = sin(t * l.sp + l.ph) > -0.2;
      c.fillStyle = on ? rgba(l.col) : '#151515'; c.fillRect(l.x - 3 * u, l.y - 3 * u, 6 * u, 6 * u);
      if (on) glow(c, l.x, l.y, 14 * u, l.col, 0.6);
    }
  }
  overlay(b) {
    const s = this.screen, x = round(b.cellX(s.x)) + 2, y = round(b.cellY(s.y)) + 1, col = [90, 255, 150];
    const d = new Date(), pad = (n) => String(n).padStart(2, '0');
    b.text(x, y, `ALT 408.2 KM   VEL 7.66 KM/S`, col, 0.4);
    b.text(x, y + 2, `CABIN 22.4 C   O2 21.0 %`, col, 0.4);
    b.text(x, y + 4, `UTC ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())}   ORBIT ${1 + floor(this.t / 92)}`, col, 0.4);
  }
}
function asinSafe(v) { return Math.asin(max(-1, min(1, v))); }

// ======================================================================
// 3. 화산 용암
class Volcano {
  init(b, r) {
    const w = this.w = b.w, h = this.h = b.h, u = this.u = h / 1080;
    this.r = r; this.b = b;
    const vx = this.vx = w * (0.45 + r() * 0.12), py = this.py = h * 0.3, hz = this.hz = h * 0.6;
    const [A, a] = b.layer(); this.A = A;
    a.fillStyle = vgrad(a, 0, hz, [[0, '#050203'], [0.6, '#160605'], [1, '#3a1108']]); a.fillRect(0, 0, w, h);
    stars(a, r, w, h * 0.3, 120, u);
    for (let k = 0; k < 2; k++) {
      a.beginPath(); a.moveTo(0, hz);
      for (let x = 0; x <= w; x += 10 * u) a.lineTo(x, hz - h * (0.03 + 0.04 * k) - h * 0.03 * sin(x / w * (4 + k * 3) + k));
      a.lineTo(w, hz); a.closePath(); a.fillStyle = k ? '#0a0405' : '#150807'; a.fill();
    }
    // 산
    const cw = 46 * u;
    a.beginPath(); a.moveTo(vx - w * 0.6, hz + 4 * u);
    a.quadraticCurveTo(vx - w * 0.18, hz - h * 0.05, vx - cw, py);
    a.lineTo(vx + cw, py);
    a.quadraticCurveTo(vx + w * 0.2, hz - h * 0.05, vx + w * 0.62, hz + 4 * u); a.closePath();
    a.fillStyle = vgrad(a, py, hz, [[0, '#2a120b'], [0.2, '#120806'], [1, '#080404']]); a.fill();
    for (let k = 0; k < 1600; k++) { const x = vx + (r() - 0.5) * w * 0.9, y = py + r() * (hz - py); a.fillStyle = r() < 0.5 ? 'rgba(0,0,0,0.4)' : 'rgba(120,60,40,0.12)'; a.fillRect(x, y, 2 * u, 1.5 * u); }
    glow(a, vx, py, 160 * u, [255, 110, 30], 0.45);
    // 산비탈 작은 용암줄기
    this.rills = [];
    for (let k = 0; k < 5; k++) {
      const pts = []; let x = vx + (r() - 0.5) * cw * 1.6, y = py + 4 * u; const dir = x < vx ? -1 : 1;
      for (let q = 0; q < 14; q++) { pts.push([x, y]); x += dir * (6 + r() * 16) * u; y += (10 + r() * 16) * u; }
      this.rills.push({ pts, ph: r() * 9 });
    }
    // 앞 평원
    a.fillStyle = vgrad(a, hz, h, [[0, '#0c0605'], [1, '#040202']]); a.fillRect(0, hz + 4 * u, w, h - hz);
    for (let k = 0; k < 2500; k++) { const y = hz + pow(r(), 0.7) * (h - hz), x = r() * w; a.fillStyle = r() < 0.5 ? 'rgba(0,0,0,0.5)' : 'rgba(90,50,40,0.12)'; a.fillRect(x, y, (2 + r() * 6) * u, 1.5 * u); }
    this.cracks = [];
    for (let k = 0; k < 26; k++) {
      const pts = []; let x = r() * w, y = hz + (0.1 + r() * 0.85) * (h - hz);
      for (let q = 0; q < 10; q++) { pts.push([x, y]); x += (r() - 0.5) * 90 * u; y += (r() - 0.5) * 18 * u; }
      this.cracks.push({ pts, ph: r() * 9, wd: (1.5 + r() * 2.5) * u * (y / h) });
    }
    // 용암 강
    const side = r() < 0.5 ? -1 : 1;
    const ctrl = [[vx, py + 6 * u], [vx + side * w * 0.03, hz - h * 0.12], [vx - side * w * 0.04, hz], [vx - side * w * 0.2, h * 0.78], [vx - side * w * 0.12, h * 1.06]];
    this.path = [];
    for (let k = 0; k <= 220; k++) {
      const s = k / 220, seg = min(3, floor(s * 4)), f = s * 4 - seg;
      const p0 = ctrl[max(0, seg - 1)], p1 = ctrl[seg], p2 = ctrl[seg + 1], p3 = ctrl[min(4, seg + 2)];
      const cr = (i) => 0.5 * (2 * p1[i] + (-p0[i] + p2[i]) * f + (2 * p0[i] - 5 * p1[i] + 4 * p2[i] - p3[i]) * f * f + (-p0[i] + 3 * p1[i] - 3 * p2[i] + p3[i]) * f * f * f);
      this.path.push([cr(0), cr(1), (6 + 200 * pow(s, 1.6)) * u]);
    }
    this.path.forEach((p, k) => { const q = this.path[min(this.path.length - 1, k + 1)], o = this.path[max(0, k - 1)]; const dx = q[0] - o[0], dy = q[1] - o[1], l = Math.hypot(dx, dy) || 1; p.push(-dy / l, dx / l); });
    const edge = (sd) => this.path.map(p => [p[0] + p[3] * p[2] / 2 * sd, p[1] + p[4] * p[2] / 2 * sd]);
    const L = edge(-1), Rr = edge(1).reverse();
    a.beginPath(); a.moveTo(L[0][0], L[0][1]); for (const p of L) a.lineTo(p[0], p[1]); for (const p of Rr) a.lineTo(p[0], p[1]); a.closePath();
    a.fillStyle = '#7a1c05'; a.fill();
    for (const p of this.path) if (p[1] > hz) ellipseGlow(a, p[0], p[1], p[2] * 1.4, p[2] * 0.35, [255, 90, 20], 0.05);
    this.blobs = Array.from({ length: 520 }, () => ({ s0: r(), o: (r() * 2 - 1), z: r() }));
    this.crust = Array.from({ length: 150 }, () => ({ s0: r(), o: (r() * 2 - 1) * 0.8, z: 0.5 + r() }));
    this.bombs = []; this.puffs = []; this.bolt = null; this.embers = [];
    for (let k = 0; k < 26; k++) this.puffs.push(this.puff(r() * 30));
    this.t = 0;
  }
  puff(age = 0) { const r = this.r, u = this.u; return { x: this.vx + (r() - 0.5) * 30 * u, y: this.py, rad: 30 * u, vy: (18 + r() * 22) * u, vx: (8 + r() * 14) * u, age, life: 26 + r() * 10 }; }
  at(s) { const k = min(this.path.length - 1, max(0, floor(s * (this.path.length - 1)))); return this.path[k]; }
  update(dt) {
    const r = this.r, u = this.u;
    this.t += dt;
    for (let k = 0; k < 40 * dt * (0.6 + 0.4 * sin(this.t * 0.7)) * 2; k++)
      this.bombs.push({ x: this.vx + (r() - 0.5) * 30 * u, y: this.py, vx: (r() - 0.5) * 220 * u, vy: -(180 + r() * 380) * u, life: 4 });
    for (const p of this.bombs) { p.vy += 420 * u * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt; }
    this.bombs = this.bombs.filter(p => p.life > 0 && p.y < this.py + 140 * u);
    for (const p of this.puffs) { p.age += dt; p.y -= p.vy * dt; p.x += p.vx * dt; p.rad += 7 * u * dt; }
    this.puffs = this.puffs.map(p => p.age > p.life ? this.puff() : p);
    if (r() < dt * 6) { const s = 0.3 + r() * 0.7, p = this.at(s); this.embers.push({ x: p[0] + (r() - 0.5) * p[2] * 0.6, y: p[1], vy: -(30 + r() * 60) * u, life: 1.5 + r() }); }
    for (const e of this.embers) { e.y += e.vy * dt; e.x += sin(this.t * 3 + e.y) * 10 * u * dt; e.life -= dt; }
    this.embers = this.embers.filter(e => e.life > 0);
    if (!this.bolt && r() < dt / 7) {
      const pts = []; let x = this.vx + (r() - 0.5) * 200 * u, y = this.py - (120 + r() * 200) * u;
      for (let k = 0; k < 9; k++) { pts.push([x, y]); x += (r() - 0.5) * 50 * u; y += (10 + r() * 22) * u; }
      this.bolt = { pts, life: 0.22 };
    }
    if (this.bolt) { this.bolt.life -= dt; if (this.bolt.life < 0) this.bolt = null; }
  }
  paint(c) {
    const { w, h, u, t, vx, py } = this;
    c.drawImage(this.A, 0, 0, w, h);
    // 연기 기둥
    for (const p of this.puffs) {
      const f = p.age / p.life, al = 0.5 * min(1, p.age * 0.5) * (1 - f);
      c.fillStyle = rgba([74, 58, 54], al * 0.7); c.beginPath(); c.arc(p.x, p.y, p.rad, 0, 2 * PI); c.fill();
      const near = exp(-(py - p.y) / (220 * u));
      if (near > 0.05) { c.globalCompositeOperation = 'lighter'; ellipseGlow(c, p.x, p.y + p.rad * 0.5, p.rad, p.rad * 0.6, [255, 100, 30], 0.5 * near * (1 - f)); c.globalCompositeOperation = 'source-over'; }
    }
    if (this.bolt) {
      c.globalCompositeOperation = 'lighter';
      c.strokeStyle = 'rgba(230,215,255,0.95)'; c.lineWidth = 2.5 * u; c.beginPath(); this.bolt.pts.forEach(([x, y], k) => k ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke();
      glow(c, this.bolt.pts[4][0], this.bolt.pts[4][1], 160 * u, [200, 180, 255], 0.35);
      c.globalCompositeOperation = 'source-over';
    }
    c.globalCompositeOperation = 'lighter';
    glow(c, vx, py, (90 + 25 * sin(t * 2.3)) * u, [255, 160, 60], 0.7);
    for (const rl of this.rills) {
      c.strokeStyle = rgba([255, 110, 30], 0.45 + 0.25 * sin(t * 1.5 + rl.ph)); c.lineWidth = 3 * u;
      c.beginPath(); rl.pts.forEach(([x, y], k) => k ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke();
    }
    for (const cr of this.cracks) {
      c.strokeStyle = rgba([255, 90, 20], 0.35 + 0.3 * sin(t * 0.8 + cr.ph)); c.lineWidth = cr.wd;
      c.beginPath(); cr.pts.forEach(([x, y], k) => k ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke();
    }
    // 흐르는 용암
    for (const bl of this.blobs) {
      const s = (bl.s0 + t * 0.011) % 1, p = this.at(s), W = p[2], off = bl.o * W * 0.45;
      const hot = abs(bl.o) < 0.35;
      c.fillStyle = hot ? rgba([255, 225, 130], 0.55) : rgba([255, 110, 30], 0.45);
      const rr = W * (0.1 + 0.08 * bl.z);
      c.beginPath(); c.ellipse(p[0] + p[3] * off, p[1] + p[4] * off, rr, rr * (p[1] > this.hz ? 0.4 : 0.8), 0, 0, 2 * PI); c.fill();
    }
    c.globalCompositeOperation = 'source-over';
    for (const cr of this.crust) {
      const s = (cr.s0 + t * 0.009) % 1, p = this.at(s), W = p[2], off = cr.o * W * 0.45, rr = W * 0.12 * cr.z;
      c.fillStyle = 'rgba(28,8,4,0.7)'; c.beginPath(); c.ellipse(p[0] + p[3] * off, p[1] + p[4] * off, rr, rr * 0.35, 0, 0, 2 * PI); c.fill();
    }
    c.globalCompositeOperation = 'lighter';
    for (const p of this.bombs) { c.fillStyle = rgba([255, 200, 100], min(1, p.life / 2)); c.fillRect(p.x - 2 * u, p.y - 2 * u, 4 * u, 4 * u); }
    for (const e of this.embers) { c.fillStyle = rgba([255, 170, 70], min(1, e.life)); c.fillRect(e.x, e.y, 2.5 * u, 2.5 * u); }
    c.globalCompositeOperation = 'source-over';
  }
}

const SCENES = [Aurora, BlackHole, Orbit, Volcano];
