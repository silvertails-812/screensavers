// ======================================================================
// ASCII Night: 0 반딧불이 숲과 계곡 / 1 비 오는 밤 기차 창가 / 2 골목 포장마차 / 3 공항 활주로

function bokeh(c, x, y, rad, col, a) {
  const g = c.createRadialGradient(x, y, 0, x, y, rad);
  g.addColorStop(0, rgba(col, a * 0.8)); g.addColorStop(0.75, rgba(col, a)); g.addColorStop(1, rgba(col, 0));
  c.fillStyle = g; c.fillRect(x - rad, y - rad, rad * 2, rad * 2);
}
function bez(p, s) {
  const m = 1 - s;
  return [m * m * m * p[0][0] + 3 * m * m * s * p[1][0] + 3 * m * s * s * p[2][0] + s * s * s * p[3][0],
          m * m * m * p[0][1] + 3 * m * m * s * p[1][1] + 3 * m * s * s * p[2][1] + s * s * s * p[3][1]];
}

// ======================================================================
// 0. 반딧불이 숲과 계곡
class Fireflies {
  init(b, r) {
    const w = this.w = b.w, h = this.h = b.h, u = this.u = h / 1080;
    this.r = r; this.b = b;
    const gy = this.gy = h * 0.56, mx = w * (0.3 + r() * 0.4), my = h * 0.13, mr = h * 0.045;
    const [A, a] = b.layer(); this.A = A;
    a.fillStyle = vgrad(a, 0, gy, [[0, '#02050b'], [1, '#0a141c']]); a.fillRect(0, 0, w, h);
    stars(a, r, w, gy * 0.6, 260, u);
    glow(a, mx, my, h * 0.4, [120, 150, 190], 0.18);
    a.fillStyle = '#f2ecd6'; a.beginPath(); a.arc(mx, my, mr, 0, 2 * PI); a.fill();
    a.fillStyle = '#04070d'; a.beginPath(); a.arc(mx + mr * 0.45, my - mr * 0.15, mr * 0.92, 0, 2 * PI); a.fill();
    glow(a, mx - mr * 0.5, my, mr * 2.5, [230, 230, 210], 0.25);
    // 나무 세 겹
    for (const [n, col, wmin, wmax, edge] of [[60, 'rgba(46,66,74,0.9)', 4, 10, 0.05], [34, '#0b1513', 10, 26, 0.1], [9, '#020504', 40, 110, 0.16]]) {
      for (let k = 0; k < n; k++) {
        let x = r() * w; const tw = (wmin + r() * (wmax - wmin)) * u;
        if (n === 9) x = r() < 0.5 ? r() * w * 0.25 : w - r() * w * 0.25;
        a.fillStyle = col; a.fillRect(x - tw / 2, 0, tw, gy + (n === 9 ? h * 0.4 : n === 34 ? 12 * u : 0));
        a.fillStyle = `rgba(150,170,190,${edge})`; a.fillRect(x + tw / 2 - 2 * u, 0, 2 * u, gy);
      }
      if (n === 60) { a.fillStyle = vgrad(a, gy - h * 0.2, gy + 10 * u, [[0, 'rgba(70,100,110,0)'], [1, 'rgba(70,100,110,0.35)']]); a.fillRect(0, gy - h * 0.2, w, h * 0.2 + 10 * u); }
    }
    // 잎 덮개(달 쪽은 열림)
    for (let k = 0; k < 900; k++) {
      const x = r() * w, y = pow(r(), 1.8) * h * 0.32;
      if ((x - mx) ** 2 / (w * 0.22) ** 2 + (y - my) ** 2 / (h * 0.2) ** 2 < 1) continue;
      a.fillStyle = r() < 0.8 ? '#020504' : '#0b1612';
      a.beginPath(); a.ellipse(x, y, (20 + r() * 50) * u, (10 + r() * 24) * u, r() * 3, 0, 2 * PI); a.fill();
    }
    // 땅
    a.fillStyle = vgrad(a, gy, h, [[0, '#08120d'], [1, '#030604']]); a.fillRect(0, gy, w, h - gy);
    // 계곡물
    const sx = w * (0.42 + r() * 0.16), sd = r() < 0.5 ? -1 : 1;
    this.sp = [[sx, gy + 3 * u], [sx + sd * w * 0.16, h * 0.68], [sx - sd * w * 0.14, h * 0.84], [sx + sd * w * 0.04, h * 1.04]];
    this.sw = (s) => (8 + 460 * pow(s, 1.7)) * u;
    const L = [], R = [];
    for (let k = 0; k <= 80; k++) { const s = k / 80, [x, y] = bez(this.sp, s), ww = this.sw(s) / 2; L.push([x - ww, y]); R.push([x + ww, y]); }
    a.beginPath(); a.moveTo(L[0][0], L[0][1]); L.forEach(p => a.lineTo(p[0], p[1])); R.reverse().forEach(p => a.lineTo(p[0], p[1])); a.closePath();
    a.fillStyle = vgrad(a, gy, h, [[0, '#1c3038'], [1, '#0a1820']]); a.fill();
    for (let k = 0; k < 70; k++) {
      const s = r(), [x, y] = bez(this.sp, s), ww = this.sw(s) / 2, side = r() < 0.5 ? -1 : 1, rr = (6 + r() * 30) * u * (0.3 + s);
      const rx = x + side * (ww + rr * (0.2 + r() * 0.6)), ry = y;
      a.fillStyle = '#070a09'; a.beginPath(); a.ellipse(rx, ry, rr, rr * 0.55, 0, 0, 2 * PI); a.fill();
      a.strokeStyle = 'rgba(160,180,195,0.3)'; a.lineWidth = 1.5 * u; a.beginPath(); a.ellipse(rx, ry, rr, rr * 0.55, 0, PI * 1.1, PI * 1.7); a.stroke();
    }
    // 앞풀
    for (let k = 0; k < 1100; k++) {
      const x = r() * w, y = h * (0.78 + r() * 0.24), hh = (18 + r() * 55) * u * (y / h), lean = (r() - 0.5) * 20 * u;
      const [qx] = bez(this.sp, min(1, max(0, (y - gy) / (h - gy)))); if (abs(x - qx) < this.sw((y - gy) / (h - gy)) / 2) continue;
      a.strokeStyle = r() < 0.85 ? '#06100a' : 'rgba(70,100,70,0.35)'; a.lineWidth = 1.6 * u;
      a.beginPath(); a.moveTo(x, y); a.quadraticCurveTo(x, y - hh * 0.6, x + lean, y - hh); a.stroke();
    }
    this.mx = mx;
    this.flow = Array.from({ length: 260 }, () => ({ s0: r(), o: r() * 2 - 1, a: 0.2 + r() * 0.5, ph: r() * 9 }));
    this.fog = Array.from({ length: 8 }, () => ({ x: r() * w, y: gy + (r() - 0.3) * h * 0.15, rx: (200 + r() * 300) * u, v: (6 + r() * 10) * u }));
    this.flies = Array.from({ length: 190 }, () => {
      const d = 0.4 + r() * 0.9;
      return { x: r() * w, y: h * (0.3 + r() * 0.62), vx: 0, vy: 0, d, per: 2.5 + r() * 4, ph: r() * 9, on: 0.5 + r() * 0.8 };
    });
    this.t = 0;
  }
  update(dt) {
    const r = this.r, { w, h, u } = this;
    this.t += dt;
    for (const f of this.flies) {
      f.vx += (r() - 0.5) * 60 * u * dt; f.vy += (r() - 0.5) * 50 * u * dt;
      f.vx *= 0.98; f.vy *= 0.98;
      f.x += f.vx * dt * f.d; f.y += f.vy * dt * f.d;
      if (f.x < -20 * u) f.x = w + 10 * u; if (f.x > w + 20 * u) f.x = -10 * u;
      if (f.y < h * 0.25) f.vy += 10 * u * dt; if (f.y > h * 0.95) f.vy -= 10 * u * dt;
    }
    for (const fg of this.fog) { fg.x += fg.v * dt; if (fg.x - fg.rx > w) fg.x = -fg.rx; }
  }
  paint(c) {
    const { w, h, u, t } = this;
    c.drawImage(this.A, 0, 0, w, h);
    c.globalCompositeOperation = 'lighter';
    for (const fl of this.flow) {
      const s = (fl.s0 + t * 0.025) % 1, [x, y] = bez(this.sp, s), ww = this.sw(s);
      const near = exp(-abs(x + fl.o * ww * 0.45 - this.mx) / (w * 0.3));
      c.fillStyle = rgba([170, 200, 225], fl.a * (0.4 + 0.6 * sin(t * 2 + fl.ph) ** 2) * (0.4 + near));
      c.fillRect(x + fl.o * ww * 0.45, y, (4 + ww * 0.08), 1.8 * u);
    }
    for (const fg of this.fog) ellipseGlow(c, fg.x, fg.y, fg.rx, fg.rx * 0.15, [120, 150, 160], 0.06);
    for (const f of this.flies) {
      const p = ((t + f.ph) % f.per) / f.per, I = p < 0.4 ? sin(p / 0.4 * PI) : 0;
      if (I < 0.05) continue;
      const k = I * f.on;
      glow(c, f.x, f.y, 44 * u * f.d, [190, 255, 120], 0.8 * k);
      c.fillStyle = rgba([235, 255, 190], min(1, k * 1.2)); c.fillRect(f.x - 3 * u * f.d, f.y - 3 * u * f.d, 6 * u * f.d, 6 * u * f.d);
    }
    c.globalCompositeOperation = 'source-over';
  }
}

// ======================================================================
// 1. 비 오는 밤 기차 창가
class TrainWindow {
  init(b, r) {
    const w = this.w = b.w, h = this.h = b.h, u = this.u = h / 1080;
    this.r = r; this.b = b;
    const win = this.win = { x0: w * 0.05, x1: w * 0.95, y0: h * 0.12, y1: h * 0.78, rad: 46 * u };
    const [S, s] = b.layer(); this.S = S;
    s.fillStyle = vgrad(s, win.y0, h * 0.62, [[0, '#04050b'], [0.7, '#120e1c'], [1, '#2a1a24']]); s.fillRect(0, 0, w, h);
    // 먼 도시 띠 (가로 2배 길이)
    const F = document.createElement('canvas'); F.width = b.sw * 2; F.height = b.sh;
    const f = F.getContext('2d'); f.setTransform(b.sw / w, 0, 0, b.sh / h, 0, 0);
    let x = 0; const base = h * 0.6;
    while (x < w * 2) {
      const bw = (30 + r() * 70) * u, bh = h * (0.04 + r() * 0.16), top = base - bh;
      f.fillStyle = vgrad(f, top, base, [[0, '#1a1726'], [1, '#0c0b12']]); f.fillRect(x, top, bw, bh);
      const wc = pick(r, WIN);
      for (let yy = top + 4 * u; yy < base - 4 * u; yy += 9 * u) for (let xx = x + 3 * u; xx < x + bw - 5 * u; xx += 7 * u)
        if (r() < 0.35) { f.fillStyle = rgba(wc, 0.5 + r() * 0.5); f.fillRect(xx, yy, 3 * u, 4 * u); }
      if (r() < 0.2) { f.fillStyle = '#ff3a2a'; f.fillRect(x + bw / 2 - 2 * u, top - 4 * u, 4 * u, 4 * u); }
      x += bw + r() * 10 * u;
    }
    f.fillStyle = '#07060a'; f.fillRect(0, base, w * 2, h);
    this.F = F;
    this.lamps = Array.from({ length: 14 }, (_, k) => ({ x: k * w / 7, col: pick(r, [[255, 190, 110], [255, 210, 150], [200, 220, 255]]) }));
    this.bok = Array.from({ length: 46 }, () => this.newBokeh(r() * w * 1.4));
    this.poleX = r() * w;
    // 유리창 물방울
    this.drops = Array.from({ length: 520 }, () => ({ x: win.x0 + r() * (win.x1 - win.x0), y: win.y0 + r() * (win.y1 - win.y0), rr: (1.2 + pow(r(), 3) * 5) * u }));
    this.runs = Array.from({ length: 34 }, () => this.newRun(true));
    // 실내와 창틀
    const [B, fr] = b.layer(); this.B = B;
    fr.fillStyle = vgrad(fr, 0, h, [[0, '#2a221c'], [0.5, '#1c1612'], [1, '#100c0a']]); fr.fillRect(0, 0, w, h);
    fr.globalCompositeOperation = 'destination-out';
    fr.beginPath(); fr.roundRect(win.x0, win.y0, win.x1 - win.x0, win.y1 - win.y0, win.rad); fr.fill();
    fr.globalCompositeOperation = 'source-over';
    fr.strokeStyle = '#3a3530'; fr.lineWidth = 16 * u; fr.beginPath(); fr.roundRect(win.x0 - 8 * u, win.y0 - 8 * u, win.x1 - win.x0 + 16 * u, win.y1 - win.y0 + 16 * u, win.rad + 8 * u); fr.stroke();
    fr.strokeStyle = 'rgba(255,220,180,0.16)'; fr.lineWidth = 2 * u; fr.beginPath(); fr.roundRect(win.x0 - 16 * u, win.y0 - 16 * u, win.x1 - win.x0 + 32 * u, win.y1 - win.y0 + 32 * u, win.rad + 16 * u); fr.stroke();
    fr.fillStyle = '#3a3530'; fr.fillRect(win.x0 + (win.x1 - win.x0) * 0.5 - 6 * u, win.y0, 12 * u, win.y1 - win.y0);
    // 탁자와 컵
    const ty = h * 0.84;
    fr.fillStyle = vgrad(fr, ty, h, [[0, '#5a4028'], [0.08, '#3a2818'], [1, '#1c130c']]); fr.fillRect(w * 0.15, ty, w * 0.7, h - ty);
    fr.fillStyle = 'rgba(255,220,170,0.35)'; fr.fillRect(w * 0.15, ty, w * 0.7, 3 * u);
    const cx = this.cup = w * (0.28 + r() * 0.1);
    fr.fillStyle = vgrad(fr, ty - 70 * u, ty, [[0, '#8a8274'], [1, '#4a4238']]); fr.beginPath(); fr.roundRect(cx - 30 * u, ty - 72 * u, 60 * u, 72 * u, 8 * u); fr.fill();
    fr.strokeStyle = '#b8ad9c'; fr.lineWidth = 8 * u; fr.beginPath(); fr.arc(cx + 34 * u, ty - 40 * u, 16 * u, -PI / 2, PI / 2); fr.stroke();
    fr.fillStyle = '#2a1a10'; fr.beginPath(); fr.ellipse(cx, ty - 70 * u, 26 * u, 5 * u, 0, 0, 2 * PI); fr.fill();
    glow(fr, w * 0.5, 0, w * 0.5, [255, 200, 140], 0.12);
    // 안내 전광판
    this.sign = { x0: w * 0.3, x1: w * 0.7, y: h * 0.045 };
    fr.fillStyle = '#050403'; fr.fillRect(w * 0.29, h * 0.02, w * 0.42, h * 0.055);
    fr.strokeStyle = '#3a3530'; fr.lineWidth = 3 * u; fr.strokeRect(w * 0.29, h * 0.02, w * 0.42, h * 0.055);
    this.msg = '   NEXT STATION  -  ' + pick(r, ['HANBIT', 'SEORA', 'NARU', 'BYEOLMAEUL', 'DALBIT']) + '   -   THIS TRAIN IS BOUND FOR ' + pick(r, ['HAEUNDAE', 'GANGNEUNG', 'MOKPO', 'YEOSU']) + '   -   ' + pick(r, ['22:47', '23:12', '00:05']) + '   ';
    this.steam = Array.from({ length: 10 }, (_, k) => ({ y: k / 10, ph: r() * 9 }));
    this.off = 0; this.t = 0;
  }
  newBokeh(x) {
    const r = this.r, { w, h, u } = this, d = r();
    return { x: x ?? w + 100 * u, y: h * (0.3 + r() * 0.42), rad: (14 + d * 60) * u, v: (120 + d * 420) * u, col: pick(r, [[255, 190, 110], [255, 140, 70], [120, 200, 255], [255, 80, 140], [255, 240, 210], [140, 255, 170]]), a: 0.12 + r() * 0.16, blink: r() < 0.08 };
  }
  newRun(init) {
    const r = this.r, { win, u } = this;
    return { x: win.x0 + r() * (win.x1 - win.x0) * 1.1, y: init ? win.y0 + r() * (win.y1 - win.y0) : win.y0 - 10 * u, vx: -(30 + r() * 70) * u, vy: (40 + r() * 90) * u, trail: [], rr: (2 + r() * 2.5) * u };
  }
  update(dt) {
    const { w, u, win } = this;
    this.t += dt; this.off += dt;
    for (let k = 0; k < this.bok.length; k++) { const p = this.bok[k]; p.x -= p.v * dt; if (p.x < -p.rad * 2) this.bok[k] = this.newBokeh(); }
    for (const l of this.lamps) { l.x -= 520 * u * dt; if (l.x < -40 * u) l.x += w * 2; }
    this.poleX -= 1500 * u * dt; if (this.poleX < -200 * u) this.poleX = w + 400 * u + this.r() * w;
    for (let k = 0; k < this.runs.length; k++) {
      const d = this.runs[k];
      d.trail.push([d.x, d.y]); if (d.trail.length > 14) d.trail.shift();
      d.x += d.vx * dt + sin(this.t * 7 + k) * 10 * u * dt; d.y += d.vy * dt;
      if (d.y > win.y1 || d.x < win.x0) this.runs[k] = this.newRun(false);
    }
  }
  paint(c) {
    const { w, h, u, t, win, b } = this;
    c.drawImage(this.S, 0, 0, w, h);
    const ox = ((this.off * 25 * u) % w) * b.sw / w;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.drawImage(this.F, ox, 0, b.sw, b.sh, 0, 0, b.sw, b.sh);
    c.setTransform(b.sw / w, 0, 0, b.sh / h, 0, 0);
    c.globalCompositeOperation = 'lighter';
    for (const l of this.lamps) { glow(c, l.x, h * 0.63, 30 * u, l.col, 0.6); c.fillStyle = rgba(l.col); c.fillRect(l.x - 3 * u, h * 0.63 - 2 * u, 6 * u, 4 * u); }
    for (const p of this.bok) bokeh(c, p.x, p.y, p.rad, p.blink ? ((t * 2) % 1 < 0.5 ? [255, 40, 30] : [40, 10, 10]) : p.col, p.a);
    c.globalCompositeOperation = 'source-over';
    if (this.poleX < w + 100 * u) {
      const g = c.createLinearGradient(this.poleX - 70 * u, 0, this.poleX + 70 * u, 0);
      g.addColorStop(0, 'rgba(5,4,6,0)'); g.addColorStop(0.3, 'rgba(5,4,6,0.95)'); g.addColorStop(0.7, 'rgba(5,4,6,0.95)'); g.addColorStop(1, 'rgba(5,4,6,0)');
      c.fillStyle = g; c.fillRect(this.poleX - 70 * u, 0, 140 * u, h);
    }
    c.strokeStyle = 'rgba(20,18,22,0.9)'; c.lineWidth = 2 * u;
    for (const y of [win.y0 + 30 * u, win.y0 + 46 * u]) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y + 6 * u); c.stroke(); }
    // 유리: 물방울과 흐르는 물줄기
    c.globalCompositeOperation = 'lighter';
    for (const d of this.drops) {
      c.fillStyle = 'rgba(200,215,240,0.35)'; c.fillRect(d.x - d.rr * 0.3, d.y - d.rr * 0.4, d.rr * 0.6, d.rr * 0.6);
      c.fillStyle = 'rgba(255,190,140,0.18)'; c.fillRect(d.x - d.rr * 0.5, d.y + d.rr * 0.3, d.rr, d.rr * 0.4);
    }
    for (const d of this.runs) {
      if (d.trail.length > 1) {
        c.strokeStyle = 'rgba(190,210,240,0.22)'; c.lineWidth = d.rr * 0.8;
        c.beginPath(); d.trail.forEach(([x, y], k) => k ? c.lineTo(x, y) : c.moveTo(x, y)); c.lineTo(d.x, d.y); c.stroke();
      }
      c.fillStyle = 'rgba(230,240,255,0.6)'; c.fillRect(d.x - d.rr / 2, d.y - d.rr / 2, d.rr, d.rr);
    }
    const rg = c.createLinearGradient(0, win.y1 - h * 0.25, 0, win.y1);
    rg.addColorStop(0, 'rgba(255,190,130,0)'); rg.addColorStop(1, 'rgba(255,190,130,0.07)');
    c.fillStyle = rg; c.fillRect(win.x0, win.y1 - h * 0.25, win.x1 - win.x0, h * 0.25);
    c.globalCompositeOperation = 'source-over';
    c.drawImage(this.B, 0, 0, w, h);
    // 컵 김
    c.globalCompositeOperation = 'lighter';
    const ty = h * 0.84 - 72 * u;
    for (const s of this.steam) {
      const p = (s.y + t * 0.12) % 1, y = ty - p * 160 * u, x = this.cup + sin(p * 6 + t * 0.8 + s.ph) * 14 * u * p;
      ellipseGlow(c, x, y, (10 + p * 26) * u, (6 + p * 10) * u, [230, 230, 235], 0.12 * (1 - p));
    }
    c.globalCompositeOperation = 'source-over';
  }
  overlay(b) {
    const x0 = round(b.cellX(this.sign.x0)), x1 = round(b.cellX(this.sign.x1)), y = round(b.cellY(this.sign.y)), n = x1 - x0;
    const m = this.msg, sh = floor(this.t * 8);
    for (let i = 0; i < n; i++) { const ch = m[(i + sh) % m.length]; if (ch !== ' ') b.put(x0 + i, y, ch, [255, 150, 40], 0.6); }
  }
}

// ======================================================================
// 2. 골목 포장마차
class Pocha {
  init(b, r) {
    const w = this.w = b.w, h = this.h = b.h, u = this.u = h / 1080;
    this.r = r; this.b = b;
    const vx = this.vx = w * (0.44 + r() * 0.08), vy = this.vy = h * 0.42;
    const [A, a] = b.layer(); this.A = A;
    a.fillStyle = '#050509'; a.fillRect(0, 0, w, h);
    // 골목 끝 큰길 (밝은 틈)
    const ex0 = vx - w * 0.07, ex1 = vx + w * 0.07, et = vy - h * 0.2, eb = vy + h * 0.04;
    a.fillStyle = vgrad(a, et, eb, [[0, '#0e0c18'], [0.7, '#2a1c22'], [1, '#3a2a24']]); a.fillRect(ex0, et, ex1 - ex0, eb - et);
    for (let k = 0; k < 6; k++) { const c2 = pick(r, NEON); a.fillStyle = rgba(c2, 0.8); a.fillRect(ex0 + r() * (ex1 - ex0), et + r() * (eb - et) * 0.7, (6 + r() * 20) * u, (4 + r() * 10) * u); glow(a, ex0 + (ex1 - ex0) / 2, et + (eb - et) / 2, w * 0.06, c2, 0.08); }
    this.exit = { x0: ex0, x1: ex1, y: eb - 6 * u };
    // 양쪽 벽(원근)
    const wall = (sd) => {
      const xi = sd < 0 ? ex0 : ex1, xo = sd < 0 ? 0 : w;
      poly(a, [xo, -h * 0.1, xi, et, xi, eb, xo, h * 1.05], sd < 0 ? '#0d0c12' : '#0f0d12');
      for (let k = 0; k < 7; k++) {
        const f0 = k / 7 + 0.02, f1 = f0 + 0.08, X = (f) => lerp(xo, xi, f), Y = (f, yy) => lerp(yy, lerp(et, eb, (yy + h * 0.1) / (h * 1.15)), f);
        for (const row of [0.08, 0.28, 0.48]) {
          const y0 = h * row, y1 = y0 + h * 0.08;
          if (r() < 0.45) {
            const col = pick(r, WIN), al = 0.5 + r() * 0.4;
            poly(a, [X(f0), Y(f0, y0), X(f1), Y(f1, y0), X(f1), Y(f1, y1), X(f0), Y(f0, y1)], rgba(col, al));
            if (r() < 0.5) poly(a, [X(f0), Y(f0, y0), X(f1), Y(f1, y0), X(f1), Y(f1, y0 + h * 0.03), X(f0), Y(f0, y0 + h * 0.03)], 'rgba(0,0,0,0.5)');
          } else poly(a, [X(f0), Y(f0, y0), X(f1), Y(f1, y0), X(f1), Y(f1, y1), X(f0), Y(f0, y1)], '#08080c');
        }
        if (r() < 0.3) { const fy = h * 0.6, ac = 0.04; poly(a, [X(f0), Y(f0, fy), X(f0 + ac), Y(f0 + ac, fy), X(f0 + ac), Y(f0 + ac, fy + h * 0.05), X(f0), Y(f0, fy + h * 0.05)], '#24242a'); }
      }
      // 세로 간판
      for (let k = 0; k < 2; k++) {
        const f = 0.15 + k * 0.35 + r() * 0.1, col = pick(r, NEON), X = lerp(xo, xi, f), y0 = h * (0.05 + r() * 0.15), hh = h * 0.25 * (1 - f * 0.7), ww = 34 * u * (1 - f * 0.7);
        a.fillStyle = '#08080a'; a.fillRect(X - ww / 2, y0, ww, hh); a.strokeStyle = rgba(col, 0.9); a.lineWidth = 2.5 * u * (1 - f * 0.5); a.strokeRect(X - ww / 2, y0, ww, hh);
        glow(a, X, y0 + hh / 2, hh * 0.7, col, 0.2);
        (this.blades ||= []).push({ x: X, y: y0 + 18 * u * (1 - f * 0.6), step: 30 * u * (1 - f * 0.7), col, word: pick(r, ['BAR', 'INN', 'PUB', 'BBQ', 'CAFE', 'SOJU']) });
      }
    };
    wall(-1); wall(1);
    // 바닥 (젖은)
    poly(a, [0, h * 1.05, ex0, eb, ex1, eb, w, h * 1.05], '#0a0a0d');
    for (let k = 0; k < 2000; k++) { const y = lerp(eb, h, pow(r(), 0.6)); a.fillStyle = `rgba(200,200,220,${0.02 + r() * 0.04})`; a.fillRect(r() * w, y, 2 * u, 1.5 * u); }
    a.globalCompositeOperation = 'lighter';
    for (const bl of this.blades) { const g = a.createLinearGradient(0, h * 0.7, 0, h); g.addColorStop(0, rgba(bl.col, 0)); g.addColorStop(0.5, rgba(bl.col, 0.12)); g.addColorStop(1, rgba(bl.col, 0)); a.fillStyle = g; a.fillRect(bl.x - 15 * u, h * 0.7, 30 * u, h * 0.3); }
    a.globalCompositeOperation = 'source-over';
    // 전깃줄
    a.strokeStyle = 'rgba(8,8,10,0.9)'; a.lineWidth = 2 * u;
    for (let k = 0; k < 6; k++) { const y0 = h * (0.02 + r() * 0.2), y1 = h * (0.02 + r() * 0.2); a.beginPath(); a.moveTo(0, y0); a.quadraticCurveTo(w / 2, max(y0, y1) + h * 0.08, w, y1); a.stroke(); }
    // 포장마차
    const tx0 = this.tx0 = w * (0.5 + r() * 0.08), tx1 = this.tx1 = tx0 + w * 0.34, tt = this.tt = h * 0.46, tb = this.tb = h * 0.86;
    const [T, f] = b.layer(); this.T = T;
    poly(f, [tx0 - 20 * u, tt + 30 * u, tx0 + 20 * u, tt - 30 * u, tx1 - 20 * u, tt - 30 * u, tx1 + 20 * u, tt + 30 * u], '#c2501a');
    f.fillStyle = vgrad(f, tt + 30 * u, tb, [[0, '#ff8a30'], [0.5, '#f06a1e'], [1, '#b84a12']]); f.fillRect(tx0, tt + 30 * u, tx1 - tx0, tb - tt - 30 * u);
    f.fillStyle = 'rgba(120,30,0,0.35)'; for (let x = tx0; x < tx1; x += 70 * u) f.fillRect(x, tt + 30 * u, 3 * u, tb - tt - 30 * u);
    const pw0 = tx0 + 30 * u, pw1 = tx1 - 30 * u, py0 = tt + 60 * u, py1 = tt + (tb - tt) * 0.62;
    f.fillStyle = 'rgba(255,220,150,0.35)'; f.fillRect(pw0, py0, pw1 - pw0, py1 - py0);
    this.panel = { x0: pw0, x1: pw1, y0: py0, y1: py1 };
    const dx0 = tx0 + (tx1 - tx0) * 0.08, dx1 = dx0 + (tx1 - tx0) * 0.22;
    f.fillStyle = '#ffd890'; f.fillRect(dx0, py1, dx1 - dx0, tb - py1);
    f.fillStyle = '#2a8a3a'; for (let k = 0; k < 3; k++) f.fillRect(dx0 + 20 * u + k * 16 * u, tb - 60 * u, 8 * u, 26 * u);
    f.fillStyle = '#6a3a1a'; f.fillRect(dx0, tb - 34 * u, dx1 - dx0, 8 * u);
    f.fillStyle = '#e8e2d6'; f.fillRect(tx0 + 40 * u, tt - 70 * u, 14 * u, 50 * u);
    glow(a, (tx0 + tx1) / 2, (tt + tb) / 2, (tx1 - tx0) * 0.9, [255, 140, 50], 0.35);
    ellipseGlow(a, (tx0 + tx1) / 2, tb + 30 * u, (tx1 - tx0) * 0.8, 60 * u, [255, 130, 50], 0.4);
    a.globalCompositeOperation = 'lighter';
    const rg = a.createLinearGradient(0, tb, 0, h); rg.addColorStop(0, 'rgba(255,130,50,0.3)'); rg.addColorStop(1, 'rgba(255,130,50,0)');
    a.fillStyle = rg; a.fillRect(tx0 + 20 * u, tb, tx1 - tx0 - 40 * u, h - tb);
    a.globalCompositeOperation = 'source-over';
    this.sign = { x: (tx0 + tx1) / 2, y: tt - 2 * u };
    // 의자
    this.stools = [];
    for (let k = 0; k < 4; k++) this.stools.push({ x: tx0 - 60 * u + k * 70 * u + r() * 20 * u, col: pick(r, [[200, 40, 40], [40, 90, 200], [220, 160, 40]]) });
    this.people = Array.from({ length: 4 }, (_, k) => ({ x: lerp(pw0 + 60 * u, pw1 - 60 * u, k / 3) + (r() - 0.5) * 30 * u, ph: r() * 9, sp: 0.4 + r() * 0.6, big: 0.9 + r() * 0.25 }));
    this.puffs = Array.from({ length: 16 }, () => ({ p: r(), ph: r() * 9 }));
    this.bulbs = Array.from({ length: 22 }, (_, k) => k / 21);
    this.cars = []; this.cat = null;
    this.t = 0;
  }
  update(dt) {
    const r = this.r, { u } = this;
    this.t += dt;
    if (r() < dt / 4) this.cars.push({ x: r() < 0.5 ? -1 : 1, p: 0, col: r() < 0.5 ? [255, 245, 220] : [255, 40, 30], v: 0.3 + r() * 0.3 });
    for (const c of this.cars) c.p += c.v * dt;
    this.cars = this.cars.filter(c => c.p < 1);
    if (!this.cat && r() < dt / 25) this.cat = { x: -40 * u, v: (60 + r() * 30) * u };
    if (this.cat) { this.cat.x += this.cat.v * dt; if (this.cat.x > this.w + 40 * u) this.cat = null; }
  }
  paint(c) {
    const { w, h, u, t } = this;
    c.drawImage(this.A, 0, 0, w, h);
    c.globalCompositeOperation = 'lighter';
    for (const car of this.cars) {
      const ex = this.exit, x = car.x < 0 ? lerp(ex.x0 - 20 * u, ex.x1 + 20 * u, car.p) : lerp(ex.x1 + 20 * u, ex.x0 - 20 * u, car.p);
      glow(c, x, ex.y, 26 * u, car.col, 0.8); glow(c, x + 12 * u, ex.y, 20 * u, car.col, 0.5);
    }
    // 전구 줄
    const bx0 = w * 0.08, bx1 = w * 0.92, by = h * 0.3;
    for (const f of this.bulbs) {
      const x = lerp(bx0, bx1, f), y = by + sin(f * PI) * h * 0.08, fl = 0.85 + 0.15 * sin(t * 3 + f * 20);
      glow(c, x, y, 22 * u, [255, 200, 120], 0.6 * fl); c.fillStyle = '#fff0c8'; c.fillRect(x - 2.5 * u, y - 2.5 * u, 5 * u, 5 * u);
    }
    c.globalCompositeOperation = 'source-over';
    c.strokeStyle = 'rgba(10,10,12,0.9)'; c.lineWidth = 1.5 * u; c.beginPath();
    for (let k = 0; k <= 40; k++) { const f = k / 40, x = lerp(bx0, bx1, f), y = by + sin(f * PI) * h * 0.08; k ? c.lineTo(x, y) : c.moveTo(x, y); }
    c.stroke();
    c.drawImage(this.T, 0, 0, w, h);
    // 천막 안 그림자 사람들
    const P = this.panel;
    c.save(); c.beginPath(); c.rect(P.x0, P.y0, P.x1 - P.x0, P.y1 - P.y0); c.clip();
    for (const p of this.people) {
      const bob = sin(t * p.sp + p.ph) * 4 * u, hx = p.x + bob, hs = p.big;
      const hy = P.y1 - 120 * u * hs + bob * 0.5;
      c.fillStyle = 'rgba(70,25,5,0.78)';
      c.beginPath(); c.arc(hx, hy, 24 * u * hs, 0, 2 * PI); c.fill();
      c.beginPath(); c.ellipse(hx, P.y1 + 10 * u, 60 * u * hs, 85 * u * hs, 0, PI, 2 * PI); c.fill();
      const lift = max(0, sin(t * p.sp * 0.7 + p.ph * 2)) ** 3;
      c.lineWidth = 16 * u * hs; c.strokeStyle = 'rgba(70,25,5,0.78)'; c.lineCap = 'round';
      c.beginPath(); c.moveTo(hx + 40 * u * hs, P.y1 - 50 * u * hs); c.lineTo(hx + 50 * u * hs, P.y1 - 50 * u * hs - lift * 70 * u * hs); c.stroke();
      c.fillRect(hx + 44 * u * hs, P.y1 - 72 * u * hs - lift * 70 * u * hs, 12 * u * hs, 16 * u * hs);
    }
    c.restore();
    // 김
    c.globalCompositeOperation = 'lighter';
    for (const s of this.puffs) {
      const p = (s.p + t * 0.07) % 1, x = this.tx0 + 47 * u + sin(p * 5 + s.ph) * 20 * u + p * 60 * u, y = this.tt - 70 * u - p * h * 0.3;
      ellipseGlow(c, x, y, (16 + p * 60) * u, (12 + p * 34) * u, [220, 215, 210], 0.16 * (1 - p));
    }
    c.globalCompositeOperation = 'source-over';
    for (const s of this.stools) {
      const y = this.tb + 40 * u;
      c.fillStyle = rgba(mul(s.col, 0.8)); c.beginPath(); c.ellipse(s.x, y - 34 * u, 22 * u, 7 * u, 0, 0, 2 * PI); c.fill();
      c.fillRect(s.x - 18 * u, y - 34 * u, 4 * u, 34 * u); c.fillRect(s.x + 14 * u, y - 34 * u, 4 * u, 34 * u);
    }
    if (this.cat) {
      const x = this.cat.x, y = h * 0.95, st = sin(t * 12) * 3 * u;
      c.fillStyle = '#050505'; c.beginPath(); c.ellipse(x, y - 22 * u, 34 * u, 12 * u, 0, 0, 2 * PI); c.fill();
      c.beginPath(); c.arc(x + 34 * u, y - 34 * u, 12 * u, 0, 2 * PI); c.fill();
      poly(c, [x + 26 * u, y - 42 * u, x + 30 * u, y - 54 * u, x + 36 * u, y - 44 * u], '#050505'); poly(c, [x + 36 * u, y - 44 * u, x + 42 * u, y - 54 * u, x + 44 * u, y - 40 * u], '#050505');
      c.strokeStyle = '#050505'; c.lineWidth = 4 * u; c.beginPath(); c.moveTo(x - 32 * u, y - 24 * u); c.quadraticCurveTo(x - 50 * u, y - 50 * u, x - 40 * u, y - 60 * u); c.stroke();
      for (const lx of [-20, -8, 14, 24]) c.fillRect(x + lx * u + (lx % 2 ? st : -st), y - 14 * u, 4 * u, 14 * u);
      c.fillStyle = '#c8ff60'; c.fillRect(x + 36 * u, y - 37 * u, 3 * u, 3 * u); c.fillRect(x + 42 * u, y - 37 * u, 3 * u, 3 * u);
    }
  }
  overlay(b) {
    const word = 'POCHA', s = this.sign;
    b.text(round(b.cellX(s.x) - word.length / 2), round(b.cellY(s.y)), word, [255, 240, 200], 0.6);
    for (const bl of this.blades) for (let i = 0; i < bl.word.length; i++) b.put(b.cellX(bl.x) - 0.5, b.cellY(bl.y + i * bl.step), bl.word[i], bl.col, 0.8);
  }
}

// ======================================================================
// 3. 공항 활주로
class Airport {
  init(b, r) {
    const w = this.w = b.w, h = this.h = b.h, u = this.u = h / 1080;
    this.r = r; this.b = b;
    const hy = this.hy = h * 0.47, vx = this.vx = w * (0.44 + r() * 0.12);
    this.HW = w * 0.36;
    const [A, a] = b.layer(); this.A = A;
    a.fillStyle = vgrad(a, 0, hy, [[0, '#02040b'], [0.6, '#0b1228'], [0.9, '#211c34'], [1, '#3a2632']]); a.fillRect(0, 0, w, hy + 2);
    stars(a, r, w, hy * 0.55, 220, u);
    for (let k = 0; k < 6; k++) { a.fillStyle = 'rgba(60,50,80,0.18)'; a.beginPath(); a.ellipse(r() * w, hy * (0.4 + r() * 0.4), (200 + r() * 400) * u, (8 + r() * 18) * u, 0, 0, 2 * PI); a.fill(); }
    for (let k = 0; k < 500; k++) { a.fillStyle = rgba(pick(r, WIN), 0.3 + r() * 0.5); a.fillRect(r() * w, hy - r() * 6 * u, 1.6 * u, 1.6 * u); }
    a.fillStyle = vgrad(a, hy, h, [[0, '#07080c'], [1, '#030305']]); a.fillRect(0, hy, w, h - hy);
    const Y = (z) => hy + (h - hy) / z, HW = this.HW;
    this.Y = Y;
    // 활주로 면
    const zf = 16;
    poly(a, [vx - HW / zf, Y(zf), vx + HW / zf, Y(zf), vx + HW, h, vx - HW, h], '#0e0f13');
    for (let z = 1.05; z < zf; z += 0.7) { const y = Y(z), ww = HW / z; a.fillStyle = 'rgba(225,225,230,0.5)'; if (floor(z / 0.7) % 2 === 0) a.fillRect(vx - ww * 0.012 - u, y, ww * 0.024 + 2 * u, max(1.5 * u, 22 * u / z)); }
    for (let k = -5; k <= 5; k++) if (k) { const x0 = vx + k * HW * 0.15, y0 = h - 2 * u; a.fillStyle = 'rgba(225,225,230,0.55)'; poly(a, [x0 - HW * 0.04, y0, x0 + HW * 0.04, y0, vx + k * HW * 0.15 / 1.25 + HW * 0.03, Y(1.25), vx + k * HW * 0.15 / 1.25 - HW * 0.03, Y(1.25)], a.fillStyle); }
    // 유도로 (곡선)
    this.taxi = [];
    const side = r() < 0.5 ? -1 : 1; this.side = side;
    for (let k = 0; k <= 60; k++) { const s = k / 60, z = lerp(1.6, 12, s), lat = side * (1.35 + 0.4 * sin(s * PI)); this.taxi.push([vx + lat * HW / z, Y(z), z]); }
    // 터미널과 관제탑
    const tx = side > 0 ? w * 0.04 : w * 0.66, tw = w * 0.3, tb = hy + 6 * u;
    a.fillStyle = '#0b0b12'; a.fillRect(tx, tb - 40 * u, tw, 40 * u);
    for (let x = tx + 4 * u; x < tx + tw - 4 * u; x += 6 * u) if (r() < 0.7) { a.fillStyle = rgba([255, 230, 190], 0.5 + r() * 0.4); a.fillRect(x, tb - 28 * u, 4 * u, 10 * u); }
    for (let k = 0; k < 4; k++) {
      const px = tx + tw * (0.15 + k * 0.22), py = tb + 8 * u;
      a.fillStyle = '#16171d'; a.fillRect(px - 30 * u, py - 6 * u, 60 * u, 8 * u); poly(a, [px + 22 * u, py - 6 * u, px + 30 * u, py - 22 * u, px + 34 * u, py - 6 * u], '#16171d');
      a.fillStyle = pick(r, [[200, 60, 60], [60, 120, 220], [230, 230, 240]]).length ? rgba(pick(r, [[200, 60, 60], [60, 120, 220], [230, 230, 240]]), 0.6) : '#fff'; a.fillRect(px + 26 * u, py - 18 * u, 5 * u, 8 * u);
    }
    const ctx = this.tower = { x: tx + (side > 0 ? tw + 60 * u : -60 * u), y: tb - 200 * u };
    a.fillStyle = '#121219'; a.fillRect(ctx.x - 9 * u, ctx.y, 18 * u, tb - ctx.y);
    poly(a, [ctx.x - 32 * u, ctx.y, ctx.x + 32 * u, ctx.y, ctx.x + 24 * u, ctx.y - 30 * u, ctx.x - 24 * u, ctx.y - 30 * u], '#1c3a34');
    a.fillStyle = 'rgba(120,255,200,0.55)'; a.fillRect(ctx.x - 26 * u, ctx.y - 24 * u, 52 * u, 14 * u);
    glow(a, ctx.x, ctx.y - 18 * u, 60 * u, [100, 255, 190], 0.25);
    this.lights = [];
    for (let z = 1.02; z < zf; z *= 1.09) for (const sd of [-1, 1]) this.lights.push([vx + sd * HW * 1.02 / z, Y(z), z, [255, 248, 230]]);
    for (let z = 1.1; z < zf; z *= 1.14) this.lights.push([vx, Y(z) - 1 * u, z, z > zf * 0.7 ? [255, 60, 40] : [255, 250, 235]]);
    for (let k = -6; k <= 6; k++) this.lights.push([vx + k * HW * 0.14 / zf, Y(zf), zf, [255, 50, 30]]);
    for (const [x, y, z] of this.taxi) this.lights.push([x, y, z, [60, 120, 255]]);
    for (let k = 0; k < 4; k++) this.lights.push([vx - HW * 1.25 / 3 - k * 14 * u / 3, Y(3), 3, k < 2 ? [255, 60, 40] : [255, 255, 255]]);
    for (const [x, y, z, col] of this.lights) { const s = 1 / z; a.fillStyle = rgba(col); a.fillRect(x - 2.2 * u * (0.4 + s), y - 1.6 * u * (0.4 + s), 4.4 * u * (0.4 + s), 3.2 * u * (0.4 + s)); glow(a, x, y, 16 * u * (0.4 + s), col, 0.45); }
    this.planes = [{ land: true, z: 9, v: 7, a: 0.15 }]; this.next = 12; this.kind = r() < 0.5; this.taxiP = { s: r() };
    this.t = 0;
  }
  update(dt) {
    const r = this.r;
    this.t += dt;
    this.next -= dt;
    if (this.next <= 0) {
      this.kind = !this.kind;
      this.planes.push(this.kind ? { land: true, z: 60, v: 7, a: 0 } : { land: false, z: 1.3, v: 0.2, a: 0 });
      this.next = 14 + r() * 8;
    }
    for (const p of this.planes) {
      if (p.land) {
        p.z -= p.v * dt * (p.z > 6 ? 1 : 0.35 + 0.1 * p.z);
        p.a = max(0, (p.z - 7) * 0.075);
      } else {
        p.v = min(14, p.v + 1.6 * dt * (1 + p.z * 0.2)); p.z += p.v * dt * 0.25 * (0.5 + p.z * 0.1);
        p.a = max(0, (p.z - 7) * 0.1);
      }
    }
    this.planes = this.planes.filter(p => p.land ? p.z > 1.15 : p.z < 80);
    this.taxiP.s = (this.taxiP.s + dt * 0.012) % 1;
  }
  plane(c, p) {
    const { vx, HW, hy, h, u, t } = this, z = p.z, s = 1 / z;
    const gy = this.Y(z), y = gy - p.a * (h - hy) * s * 2.2, sp = HW * 1.5 * s, x = vx;
    const fade = p.land ? min(1, (p.z - 1.15) * 3) : 1;
    if (sp > 6 * u) {
      c.globalAlpha = fade;
      c.fillStyle = '#15161c';
      c.beginPath(); c.ellipse(x, y - sp * 0.04, sp * 0.09, sp * 0.09, 0, 0, 2 * PI); c.fill();
      poly(c, [x - sp * 0.5, y - sp * 0.02, x + sp * 0.5, y - sp * 0.02, x + sp * 0.5, y + sp * 0.005, x - sp * 0.5, y + sp * 0.005], '#15161c');
      poly(c, [x - sp * 0.01, y - sp * 0.1, x + sp * 0.01, y - sp * 0.1, x + sp * 0.006, y - sp * 0.3, x - sp * 0.006, y - sp * 0.3], '#15161c');
      poly(c, [x - sp * 0.17, y - sp * 0.2, x + sp * 0.17, y - sp * 0.2, x + sp * 0.17, y - sp * 0.19, x - sp * 0.17, y - sp * 0.19], '#15161c');
      for (const sd of [-1, 1]) { c.beginPath(); c.ellipse(x + sd * sp * 0.2, y + sp * 0.02, sp * 0.035, sp * 0.03, 0, 0, 2 * PI); c.fill(); }
      c.globalAlpha = 1;
    }
    c.globalCompositeOperation = 'lighter';
    const blink = (t * 1.1) % 1 < 0.1;
    if (p.land) {
      for (const sd of [-1, 1]) glow(c, x + sd * sp * 0.08, y, max(20 * u, sp * 0.35), [255, 250, 235], 0.75 * fade);
      c.fillStyle = rgba([255, 255, 245], fade); c.fillRect(x - sp * 0.1 - 2 * u, y - 2 * u, sp * 0.2 + 4 * u, 4 * u);
      const fg = c.createLinearGradient(x - sp * 1.6, 0, x + sp * 1.6, 0);
      fg.addColorStop(0, 'rgba(220,230,255,0)'); fg.addColorStop(0.5, rgba([230, 240, 255], 0.35 * fade)); fg.addColorStop(1, 'rgba(220,230,255,0)');
      c.fillStyle = fg; c.fillRect(x - sp * 1.6, y - 1.2 * u, sp * 3.2, 2.4 * u);
      if (p.a < 0.01) { const g = c.createLinearGradient(0, y, 0, y + (h - y) * 0.6); g.addColorStop(0, rgba([255, 250, 230], 0.2 * fade)); g.addColorStop(1, 'rgba(255,250,230,0)'); poly(c, [x - sp * 0.1, y, x + sp * 0.1, y, x + sp * 0.6, y + (h - y) * 0.6, x - sp * 0.6, y + (h - y) * 0.6], g); }
    } else {
      glow(c, x, y - sp * 0.04, max(10 * u, sp * 0.12), [255, 255, 255], 0.5);
      c.fillStyle = '#ffffff'; c.fillRect(x - 1.5 * u, y - sp * 0.04 - 1.5 * u, 3 * u, 3 * u);
    }
    if ((t * 0.9) % 1 < 0.15) glow(c, x, y - sp * 0.12, max(12 * u, sp * 0.15), [255, 40, 30], 0.8);
    if (blink) for (const sd of [-1, 1]) glow(c, x + sd * sp * 0.5, y - sp * 0.005, max(14 * u, sp * 0.12), [255, 255, 255], 0.9);
    glow(c, x - sp * 0.5, y, max(6 * u, sp * 0.04), [255, 40, 30], 0.6); glow(c, x + sp * 0.5, y, max(6 * u, sp * 0.04), [40, 255, 100], 0.6);
    c.globalCompositeOperation = 'source-over';
  }
  paint(c) {
    const { w, h, u, t, vx, HW } = this;
    c.drawImage(this.A, 0, 0, w, h);
    c.globalCompositeOperation = 'lighter';
    // 순차 섬광등 (활주로 끝 너머)
    const k = floor((t * 12) % 14);
    for (let q = 0; q < 10; q++) if (q === k) { const z = 30 - q * 1.4; glow(c, vx, this.Y(z), 22 * u, [255, 255, 255], 0.95); }
    // 관제탑 회전등
    const tw = this.tower, ph = (t * 0.8) % 1;
    if (ph < 0.12 || (ph > 0.5 && ph < 0.62)) glow(c, tw.x, tw.y - 36 * u, 40 * u, ph < 0.3 ? [80, 255, 140] : [255, 255, 255], 0.9);
    // 유도로를 지나는 비행기 불빛
    const tp = this.taxi[floor(this.taxiP.s * (this.taxi.length - 1))];
    if (tp) { glow(c, tp[0], tp[1] - 8 * u / tp[2] * 3, 18 * u, [255, 250, 230], 0.6); if ((t * 1.2) % 1 < 0.2) glow(c, tp[0], tp[1] - 16 * u / tp[2] * 3, 14 * u, [255, 40, 30], 0.8); }
    c.globalCompositeOperation = 'source-over';
    const ps = [...this.planes].sort((a, b) => b.z - a.z);
    for (const p of ps) this.plane(c, p);
  }
}

const SCENES = [Fireflies, TrainWindow, Pocha, Airport];
