// ======================================================================
// 1. 빌딩숲 원경 + 강 + 현수교
class Skyline {
  init(b, r) {
    const w = this.w = b.w, h = this.h = b.h, u = this.u = h / 1080;
    this.r = r; this.b = b;
    const hy = this.hy = h * 0.6, by = this.by = h * 0.86;
    const [A, a] = b.layer(); this.A = A;
    a.fillStyle = vgrad(a, 0, hy, [[0, '#020309'], [0.45, '#080a19'], [0.8, '#1e1530'], [1, '#4c2c2e']]);
    a.fillRect(0, 0, w, hy + 4);
    stars(a, r, w, hy * 0.55, 320, u);
    for (let k = 0; k < 9; k++) {
      a.fillStyle = rgba([150, 80, 90], 0.05);
      a.beginPath(); a.ellipse(r() * w, hy - h * (0.04 + r() * 0.2), (200 + r() * 360) * u, (12 + r() * 30) * u, 0, 0, 2 * PI); a.fill();
    }
    this.beacons = []; this.twk = []; this.tops = [];
    const NL = 4;
    for (let k = 0; k < NL; k++) {
      const f = k / (NL - 1);
      if (k === 2) this.tower(a, r, w * (0.15 + r() * 0.7), hy, h, u);
      let x = -r() * 60 * u;
      while (x < w) {
        const bw = (24 + r() * 50) * (0.55 + f * 0.9) * u;
        let bh = h * (0.05 + r() * 0.16) * (0.7 + f * 0.8);
        if (r() < 0.1) bh *= 1.6;
        this.building(a, r, x, hy - bh, bw, bh, f, u);
        x += bw + (r() < 0.3 ? r() * 22 * u : -r() * 8 * u);
      }
      if (k < NL - 1) { a.fillStyle = vgrad(a, hy - h * 0.38, hy, [[0, 'rgba(60,40,70,0)'], [1, 'rgba(96,58,72,0.3)']]); a.fillRect(0, hy - h * 0.38, w, h * 0.38); }
    }
    a.fillStyle = '#06060b'; a.fillRect(0, hy, w, 6 * u);
    for (let x = 12 * u; x < w; x += 36 * u) { a.fillStyle = '#ffd9a0'; a.fillRect(x - u, hy - 2 * u, 2.6 * u, 2.6 * u); glow(a, x, hy - u, 12 * u, [255, 190, 120], 0.45); }
    const [B, bb] = b.layer(); this.B = B; this.bridge(bb, r, w, h, u, by);
    this.cars = [[], []]; this.spawn = [0, 0.4]; this.plane = null; this.t = 0;
    const tall = this.tops.sort((p, q) => p.y - q.y)[0];
    this.search = tall ? { x: tall.x, y: tall.y, ph: r() * 6 } : null;
  }
  tower(a, r, cx, hy, h, u) {
    const top = hy - h * 0.44;
    a.fillStyle = vgrad(a, top, hy, [[0, '#2a2a3c'], [1, '#141420']]);
    a.fillRect(cx - 7 * u, top, 14 * u, hy - top);
    for (const [dy, rx, ry, c] of [[0, 34, 10, '#1d1f2e'], [-14, 26, 9, '#26283a']]) {
      a.fillStyle = c; a.beginPath(); a.ellipse(cx, top + dy * u, rx * u, ry * u, 0, 0, 2 * PI); a.fill();
    }
    for (let k = -30; k <= 30; k += 4) { a.fillStyle = rgba([170, 210, 255], 0.9); a.fillRect(cx + k * u, top - 2 * u, 2 * u, 3 * u); }
    glow(a, cx, top, 60 * u, [120, 170, 255], 0.25);
    a.strokeStyle = 'rgba(140,140,160,0.7)'; a.lineWidth = 2 * u;
    a.beginPath(); a.moveTo(cx, top - 20 * u); a.lineTo(cx, top - 90 * u); a.stroke();
    this.beacons.push({ x: cx, y: top - 92 * u, ph: r() * 2 });
  }
  building(a, r, x, top, bw, bh, f, u) {
    const base = [lerp(34, 9, f), lerp(32, 10, f), lerp(58, 18, f)];
    a.fillStyle = vgrad(a, top, top + bh, [[0, rgba(mul(base, 1.3))], [1, rgba(mul(base, 0.8))]]);
    a.fillRect(x, top, bw, bh);
    let crown = top;
    if (r() < 0.3) {
      const cw = bw * (0.4 + r() * 0.3), chh = bh * (0.05 + r() * 0.08);
      a.fillStyle = rgba(mul(base, 1.2)); a.fillRect(x + (bw - cw) / 2, top - chh, cw, chh); crown = top - chh;
    }
    if (r() < 0.12) poly(a, [x + bw * 0.25, crown, x + bw * 0.5, crown - bh * 0.25, x + bw * 0.75, crown], rgba(mul(base, 1.15)));
    else if (r() < 0.35) {
      const ax = x + bw * (0.3 + r() * 0.4), ah = (20 + r() * 50) * u;
      a.strokeStyle = 'rgba(120,120,140,0.6)'; a.lineWidth = 1.6 * u;
      a.beginPath(); a.moveTo(ax, crown); a.lineTo(ax, crown - ah); a.stroke();
      this.beacons.push({ x: ax, y: crown - ah, ph: r() * 2 });
    }
    if (f > 0.6) this.tops.push({ x: x + bw / 2, y: crown });
    const wc = pick(r, WIN), style = floor(r() * 4), litP = 0.2 + r() * 0.55, br = 0.35 + 0.65 * f;
    const sx = (5 + 4 * f) * u, sy = (8 + 5 * f) * u, ww = (2.6 + 2 * f) * u, wh = (3.6 + 3 * f) * u, pad = 3 * u;
    for (let yy = top + pad + r() * sy; yy < top + bh - wh; yy += sy) {
      const on = r() > 0.12, fb = 0.6 + 0.4 * r();
      if (style === 1) { if (on && r() < litP + 0.2) { a.fillStyle = rgba(wc, br * fb * 0.85); a.fillRect(x + pad, yy, bw - 2 * pad, wh * 0.7); } continue; }
      for (let xx = x + pad; xx < x + bw - pad - ww; xx += sx) {
        const lit = on && r() < litP;
        a.fillStyle = lit ? rgba(wc, br * fb * (0.6 + 0.4 * r())) : 'rgba(30,34,52,0.5)';
        a.fillRect(xx, yy, ww, wh);
        if (f > 0.6 && r() < 0.03) this.twk.push({ x: xx, y: yy, ww, wh, on: lit, col: wc, a: br * fb });
      }
    }
    if (style === 3) { const c = pick(r, NEON); a.fillStyle = rgba(c, 0.55); a.fillRect(x, top, 1.6 * u, bh); a.fillRect(x + bw - 1.6 * u, top, 1.6 * u, bh); }
    if (f > 0.5 && r() < 0.2) { const c = pick(r, NEON); a.fillStyle = rgba(c, 0.95); a.fillRect(x, crown, bw, 2.6 * u); glow(a, x + bw / 2, crown, bw * 0.6, c, 0.25); }
    a.fillStyle = rgba([150, 140, 180], 0.08 + 0.1 * f); a.fillRect(x + bw - 1.5 * u, top, 1.5 * u, bh);
  }
  bridge(c, r, w, h, u, by) {
    const t1 = w * 0.2, t2 = w * 0.8, th = h * 0.27;
    const pts = [];
    const quad = (x0, y0, cx, cy, x1, y1, n) => { for (let k = 0; k <= n; k++) { const s = k / n; pts.push([(1 - s) ** 2 * x0 + 2 * (1 - s) * s * cx + s * s * x1, (1 - s) ** 2 * y0 + 2 * (1 - s) * s * cy + s * s * y1]); } };
    quad(0, by - h * 0.1, t1 * 0.6, by - h * 0.12, t1, by - th, 30);
    quad(t1, by - th, w / 2, by + h * 0.05, t2, by - th, 80);
    quad(t2, by - th, w - (w - t2) * 0.6, by - h * 0.12, w, by - h * 0.1, 30);
    c.strokeStyle = 'rgba(150,160,190,0.5)'; c.lineWidth = 1.2 * u;
    for (let k = 0; k < pts.length; k += 2) { const [x, y] = pts[k]; if (y < by - 6 * u) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, by); c.stroke(); } }
    c.strokeStyle = 'rgba(170,180,210,0.75)'; c.lineWidth = 2 * u;
    c.beginPath(); pts.forEach(([x, y], k) => k ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke();
    pts.forEach(([x, y], k) => { if (k % 2 === 0) { c.fillStyle = '#e8f0ff'; c.fillRect(x - 1.3 * u, y - 1.3 * u, 2.6 * u, 2.6 * u); glow(c, x, y, 10 * u, [150, 190, 255], 0.35); } });
    for (const tx of [t1, t2]) {
      c.fillStyle = vgrad(c, by - th, by, [[0, '#3a3440'], [1, '#1a161c']]);
      c.fillRect(tx - 9 * u, by - th - 12 * u, 18 * u, th + 12 * u);
      glow(c, tx, by - th * 0.3, 70 * u, [255, 170, 90], 0.25);
      c.fillStyle = '#ff4433'; c.fillRect(tx - 2 * u, by - th - 16 * u, 4 * u, 4 * u);
    }
    c.fillStyle = vgrad(c, by, h, [[0, '#0b0b12'], [1, '#030305']]); c.fillRect(0, by, w, h - by);
    c.fillStyle = 'rgba(140,140,170,0.6)'; c.fillRect(0, by, w, 2 * u);
    for (let x = 30 * u; x < w; x += 70 * u) { c.fillStyle = '#ffdcae'; c.fillRect(x - 1.5 * u, by - 10 * u, 3 * u, 3 * u); glow(c, x, by - 8 * u, 26 * u, [255, 190, 120], 0.4); }
  }
  update(dt) {
    const r = this.r, { w, u } = this;
    this.t += dt;
    for (let l = 0; l < 2; l++) {
      const dir = l ? 1 : -1;
      this.spawn[l] -= dt;
      if (this.spawn[l] <= 0) { this.cars[l].push({ x: dir < 0 ? w + 20 * u : -20 * u, v: (160 + r() * 160) * u }); this.spawn[l] = 0.25 + r() * 1.2; }
      for (const c of this.cars[l]) c.x += dir * c.v * dt;
      this.cars[l] = this.cars[l].filter(c => c.x > -60 * u && c.x < w + 60 * u);
    }
    if (r() < dt * 0.6) { const k = this.twk[floor(r() * this.twk.length)]; if (k) k.on = !k.on; }
    if (!this.plane && r() < dt / 15) { const d = r() < 0.5 ? -1 : 1; this.plane = { x: d > 0 ? -30 * u : w + 30 * u, y: this.h * (0.05 + r() * 0.2), v: d * (60 + r() * 40) * u }; }
    if (this.plane) { this.plane.x += this.plane.v * dt; if (this.plane.x < -50 * u || this.plane.x > w + 50 * u) this.plane = null; }
  }
  paint(c) {
    const { w, h, u, hy, by, t, A, B, b } = this;
    c.drawImage(A, 0, 0, w, h);
    for (const k of this.twk) { c.fillStyle = k.on ? rgba(k.col, k.a) : 'rgba(30,34,52,0.9)'; c.fillRect(k.x, k.y, k.ww, k.wh); }
    if (this.search) {
      const s = this.search, ang = -PI / 2 + sin(t * 0.23 + s.ph) * 0.55, L = h * 0.75, sp = 0.035;
      const g = c.createLinearGradient(s.x, s.y, s.x + cos(ang) * L, s.y + sin(ang) * L);
      g.addColorStop(0, 'rgba(180,190,255,0.16)'); g.addColorStop(1, 'rgba(180,190,255,0)');
      c.globalCompositeOperation = 'lighter';
      poly(c, [s.x, s.y, s.x + cos(ang - sp) * L, s.y + sin(ang - sp) * L, s.x + cos(ang + sp) * L, s.y + sin(ang + sp) * L], g);
      c.globalCompositeOperation = 'source-over';
    }
    // 물: 바탕 + 일렁이는 반사
    c.fillStyle = vgrad(c, hy, h, [[0, '#120c1c'], [1, '#020205']]); c.fillRect(0, hy + 6 * u, w, h - hy);
    const rowH = h / b.sh, srcScale = b.sh / h;
    for (let y = hy + 6 * u; y < by; y += rowH) {
      const dy = y - hy, p = dy / (by - hy), src = hy - dy * 1.3;
      if (src < 0) break;
      const off = (sin(y / u * 0.09 + t * 1.6) * 5 + sin(y / u * 0.021 - t * 0.6) * 8) * u * (0.4 + p);
      c.globalAlpha = 0.5 * (1 - p * 0.55) * (0.72 + 0.28 * sin(y / u * 0.43 + t * 2.7));
      c.drawImage(A, 0, src * srcScale, b.sw, rowH * srcScale, off, y, w, rowH * 1.02);
    }
    c.globalAlpha = 1;
    c.drawImage(B, 0, 0, w, h);
    for (const k of this.beacons) if ((t + k.ph) % 1.6 < 0.55) { c.fillStyle = '#ff3a2a'; c.fillRect(k.x - 2 * u, k.y - 2 * u, 4 * u, 4 * u); glow(c, k.x, k.y, 22 * u, [255, 50, 30], 0.6); }
    for (let l = 0; l < 2; l++) {
      const y = by + h * (l ? 0.07 : 0.035), col = l ? [255, 40, 30] : [255, 250, 230], dir = l ? 1 : -1;
      for (const car of this.cars[l]) {
        c.fillStyle = rgba(col); c.fillRect(car.x - 4 * u, y - 2 * u, 8 * u, 4 * u);
        glow(c, car.x, y, 24 * u, col, 0.55);
        const g = c.createLinearGradient(car.x, 0, car.x - dir * 60 * u, 0);
        g.addColorStop(0, rgba(col, 0.35)); g.addColorStop(1, rgba(col, 0));
        c.fillStyle = g; c.fillRect(min(car.x, car.x - dir * 60 * u), y - 1.2 * u, 60 * u, 2.4 * u);
      }
    }
    if (this.plane) {
      const p = this.plane;
      if (t % 1 < 0.12) glow(c, p.x, p.y, 16 * u, [255, 255, 255], 0.9);
      c.fillStyle = (t * 1.3) % 1 < 0.5 ? '#ff4030' : '#40ff80'; c.fillRect(p.x - 2 * u, p.y - 2 * u, 4 * u, 4 * u);
    }
  }
}

// ======================================================================
// 2. 달빛 바다 + 배
class Harbor {
  init(b, r) {
    const w = this.w = b.w, h = this.h = b.h, u = this.u = h / 1080;
    this.r = r; this.b = b;
    const hy = this.hy = h * (0.53 + r() * 0.05);
    const mx = this.mx = w * (0.25 + r() * 0.5), my = this.my = h * (0.15 + r() * 0.08), mr = this.mr = h * 0.058;
    const [A, a] = b.layer(); this.A = A;
    a.fillStyle = vgrad(a, 0, hy, [[0, '#01030a'], [0.6, '#071029'], [1, '#16264a']]); a.fillRect(0, 0, w, hy + 2);
    glow(a, mx, my, h * 0.6, [120, 140, 200], 0.16);
    glow(a, mx, my, mr * 2.6, [200, 210, 240], 0.22);
    stars(a, r, w, hy * 0.9, 380, u, (x, y) => (x - mx) ** 2 + (y - my) ** 2 < (mr * 4) ** 2 || y > hy - 10 * u);
    // 달
    a.save(); a.beginPath(); a.arc(mx, my, mr, 0, 2 * PI); a.clip();
    const mg = a.createRadialGradient(mx - mr * 0.35, my - mr * 0.35, mr * 0.1, mx, my, mr * 1.05);
    mg.addColorStop(0, '#fffcef'); mg.addColorStop(0.7, '#e8e2cc'); mg.addColorStop(1, '#bdb69e');
    a.fillStyle = mg; a.fillRect(mx - mr, my - mr, mr * 2, mr * 2);
    for (let k = 0; k < 7; k++) { a.fillStyle = 'rgba(150,148,132,0.38)'; a.beginPath(); a.ellipse(mx + (r() - 0.5) * mr * 1.3, my + (r() - 0.5) * mr * 1.3, mr * (0.15 + r() * 0.3), mr * (0.1 + r() * 0.22), r() * 3, 0, 2 * PI); a.fill(); }
    for (let k = 0; k < 16; k++) {
      const cx = mx + (r() - 0.5) * mr * 1.7, cy = my + (r() - 0.5) * mr * 1.7, cr = mr * (0.03 + r() * 0.08);
      a.fillStyle = 'rgba(120,116,100,0.45)'; a.beginPath(); a.arc(cx, cy, cr, 0, 2 * PI); a.fill();
      a.strokeStyle = 'rgba(255,255,240,0.35)'; a.lineWidth = u; a.beginPath(); a.arc(cx, cy, cr, PI * 0.9, PI * 1.6); a.stroke();
    }
    a.restore();
    // 바다 바탕과 달빛 기둥
    a.fillStyle = vgrad(a, hy, h, [[0, '#0d1834'], [1, '#02050c']]); a.fillRect(0, hy, w, h - hy);
    a.globalCompositeOperation = 'lighter';
    for (const [k, al] of [[0.7, 0.05], [0.35, 0.06]]) {
      const g = a.createLinearGradient(0, hy, 0, h); g.addColorStop(0, rgba([230, 225, 200], al)); g.addColorStop(1, rgba([230, 225, 200], al * 0.4));
      poly(a, [mx - mr * 0.6 * k, hy, mx + mr * 0.6 * k, hy, mx + mr * 3.2 * k, h, mx - mr * 3.2 * k, h], g);
    }
    a.globalCompositeOperation = 'source-over';
    a.fillStyle = 'rgba(90,110,160,0.18)'; a.fillRect(0, hy - 1 * u, w, 1.5 * u);
    // 먼 해안과 마을 불빛, 등대
    const left = r() < 0.5, len = w * (0.25 + r() * 0.15), ph1 = r() * 9, ph2 = r() * 9;
    const ridge = (k) => hy - h * (0.012 + 0.045 * pow(1 - k / len, 0.7) * (0.7 + 0.3 * sin(k / u * 0.02 + ph1)) + 0.006 * sin(k / u * 0.07 + ph2));
    const X = (k) => left ? k : w - k;
    a.beginPath(); a.moveTo(X(0), hy);
    for (let k = 0; k <= len; k += 6 * u) a.lineTo(X(k), ridge(k));
    a.lineTo(X(len), hy); a.closePath(); a.fillStyle = '#02040a'; a.fill();
    a.strokeStyle = 'rgba(70,85,130,0.45)'; a.lineWidth = 1.2 * u;
    a.beginPath(); for (let k = 0; k <= len; k += 6 * u) k ? a.lineTo(X(k), ridge(k)) : a.moveTo(X(k), ridge(k)); a.stroke();
    for (let n = 0; n < 260; n++) {
      const k = pow(r(), 0.8) * len * 0.95, top = ridge(k), y = lerp(hy - 2 * u, top + 3 * u, pow(r(), 1.6));
      const col = pick(r, [[255, 200, 130], [255, 220, 170], [210, 230, 255], [255, 170, 90], [160, 255, 220]]);
      const s = (1.2 + r() * 1.4) * u;
      a.fillStyle = rgba(col, 0.55 + r() * 0.45); a.fillRect(X(k), y, s, s);
      if (r() < 0.18) {
        glow(a, X(k), y, 8 * u, col, 0.35);
        const g = a.createLinearGradient(0, hy, 0, hy + 40 * u); g.addColorStop(0, rgba(col, 0.25)); g.addColorStop(1, rgba(col, 0));
        a.fillStyle = g; a.fillRect(X(k) - 0.8 * u, hy + 2 * u, 1.6 * u, 40 * u);
      }
    }
    const lx = X(len) + (left ? -6 : 6) * u, lt = hy - 30 * u;
    a.fillStyle = '#c6c6cc'; a.fillRect(lx - 3 * u, lt, 6 * u, 28 * u);
    a.fillStyle = '#b02a22'; a.fillRect(lx - 3 * u, lt + 8 * u, 6 * u, 5 * u);
    this.lh = { x: lx, y: lt - 3 * u, dir: left ? 1 : -1 };
    // 물결 줄
    this.rows = [];
    for (let y = hy + 2 * u; y < h; y += h / b.sh) {
      const p = (y - hy) / (h - hy), n = floor(30 + p * 34), s = [];
      for (let k = 0; k < n; k++) s.push({ x0: r() * w * 1.2, len: (3 + r() * 22) * u * (0.3 + p * 1.6), ph: r() * 7, spd: (6 + r() * 14) * u * (0.4 + p) * (r() < 0.5 ? -1 : 1), a: 0.05 + r() * 0.13 });
      this.rows.push({ y, p, s });
    }
    this.clouds = [];
    for (let k = 0; k < 4 + floor(r() * 3); k++) {
      const parts = [];
      const cw = (160 + r() * 340) * u;
      for (let q = 0; q < 14; q++) parts.push({ dx: (r() - 0.5) * cw, dy: (r() - 0.5) * 18 * u, rx: (40 + r() * 90) * u, ry: (6 + r() * 14) * u, a: 0.06 + r() * 0.1 });
      this.clouds.push({ x: r() * w, y: h * (0.04 + r() * 0.38), v: (4 + r() * 10) * u * (r() < 0.5 ? -1 : 1), parts, cw });
    }
    this.ships = [];
    for (let k = 0; k < 5 + floor(r() * 3); k++) this.ships.push(this.ship(r() * w));
    this.t = 0;
  }
  ship(x) {
    const r = this.r, { w, h, hy, u } = this;
    const p = 0.03 + pow(r(), 1.3) * 0.72;
    const type = pick(r, ['cruise', 'cargo', 'squid', 'squid', 'yacht', 'cargo']);
    const s = (0.4 + p * 2) * u, dir = r() < 0.5 ? -1 : 1, len = { cruise: 300, cargo: 340, squid: 90, yacht: 110 }[type] * s;
    const wins = []; for (let k = 0; k < 220; k++) wins.push(r());
    return { type, p, s, dir, len, wins, y: hy + pow(p, 1.25) * (h - hy) * 0.85, x: x ?? (dir > 0 ? -len - 20 * u : w + 20 * u), v: dir * (6 + p * 34) * u, col: pick(r, [[120, 60, 50], [50, 80, 120], [140, 120, 60], [60, 100, 80], [110, 110, 120]]) };
  }
  update(dt) {
    const { w } = this;
    this.t += dt;
    for (const c of this.clouds) { c.x += c.v * dt; if (c.x > w + c.cw) c.x = -c.cw; if (c.x < -c.cw) c.x = w + c.cw; }
    this.ships = this.ships.map(s => { s.x += s.v * dt; return (s.x > w + 40 * this.u || s.x < -s.len - 40 * this.u) ? this.ship() : s; });
    this.ships.sort((a, b) => a.y - b.y);
  }
  paint(c) {
    const { w, h, u, hy, mx, my, mr, t, A } = this;
    c.drawImage(A, 0, 0, w, h);
    for (const cl of this.clouds) for (const p of cl.parts) {
      const x = cl.x + p.dx, y = cl.y + p.dy, d = sqrt((x - mx) ** 2 + (y - my) ** 2);
      c.fillStyle = rgba(mix3([34, 40, 64], [190, 194, 210], exp(-d / (mr * 5))), p.a);
      c.beginPath(); c.ellipse(x, y, p.rx, p.ry, 0, 0, 2 * PI); c.fill();
    }
    // 물결과 물비늘
    c.globalCompositeOperation = 'lighter';
    for (const row of this.rows) {
      const gw = mr * (0.45 + row.p * 2.4), rh = h / this.b.sh * 0.7;
      for (const s of row.s) {
        const span = w * 1.2, x = ((s.x0 + t * s.spd) % span + span) % span - w * 0.1;
        const d = abs(x + s.len / 2 - mx) / gw, fl = 0.5 + 0.5 * sin(t * 1.7 + s.ph);
        if (d < 1.4) { c.fillStyle = rgba([255, 246, 215], (1 - d / 1.4) * pow(fl, 3) * 0.85); }
        else c.fillStyle = rgba([80, 105, 160], s.a * (0.4 + fl) * (0.5 + row.p));
        c.fillRect(x, row.y, s.len, rh);
      }
      for (let k = 0; k < 2 + row.p * 5; k++) {
        const x = mx + (hash(k, row.y) - 0.5) * 2 * gw, f = sin(t * 4 + k * 2.3 + row.y);
        if (f > 0.6) { c.fillStyle = rgba([255, 250, 230], (f - 0.6) * 2); c.fillRect(x, row.y, (3 + row.p * 10) * u, rh); }
      }
    }
    c.globalCompositeOperation = 'source-over';
    // 등대 빛
    const lh = this.lh, ang = t * 0.9, face = pow(max(0, sin(ang)), 6);
    glow(c, lh.x, lh.y, (10 + face * 40) * u, [255, 240, 200], 0.6 + face * 0.4);
    const bx = cos(ang), L = w * 0.45;
    if (abs(bx) > 0.05) {
      const g = c.createLinearGradient(lh.x, 0, lh.x + bx * L, 0); g.addColorStop(0, 'rgba(255,240,200,0.14)'); g.addColorStop(1, 'rgba(255,240,200,0)');
      c.globalCompositeOperation = 'lighter';
      poly(c, [lh.x, lh.y, lh.x + bx * L, lh.y - 26 * u * abs(bx), lh.x + bx * L, lh.y + 22 * u * abs(bx)], g);
      c.globalCompositeOperation = 'source-over';
    }
    for (const s of this.ships) this.drawShip(c, s, t);
  }
  drawShip(c, sh, t) {
    const s = sh.s, u = this.u, x0 = sh.x, y0 = sh.y;
    const X = (x) => sh.dir > 0 ? x0 + x * s : x0 + sh.len - x * s, Y = (y) => y0 + y * s;
    const P = (pts, fill) => { const q = []; for (let i = 0; i < pts.length; i += 2) q.push(X(pts[i]), Y(pts[i + 1])); poly(c, q, fill); };
    const lights = [];
    const win = (x, y, a, col = [255, 210, 140], sz = 3) => { const q = max(sz * s, 3.2 * u); c.fillStyle = rgba(col, a); c.fillRect(X(x) - q / 2, Y(y), q, q); lights.push([X(x), Y(y), col, a]); if (lights.length % 9 === 0) glow(c, X(x), Y(y), 22 * u, col, 0.25); };
    let k = 0;
    if (sh.type === 'cruise') {
      P([0, -24, 300, -28, 286, 0, 12, 0], '#070910');
      P([30, -44, 270, -44, 268, -24, 32, -24], '#0c0f18');
      P([50, -60, 240, -60, 238, -44, 52, -44], '#0e111b');
      P([84, -74, 200, -74, 198, -60, 86, -60], '#10131e');
      P([176, -92, 192, -92, 194, -74, 174, -74], '#141018');
      for (const [ya, xa, xb] of [[-40, 36, 264], [-55, 56, 234], [-69, 90, 194]]) for (let x = xa; x < xb; x += 6) if (sh.wins[k++ % 220] < 0.82) win(x, ya, 0.9);
      for (let x = 20; x < 280; x += 9) if (sh.wins[k++ % 220] < 0.6) win(x, -14, 0.55, [255, 230, 190], 2.4);
      glow(c, X(130), Y(-100), 14 * s, [255, 255, 245], 0.9); c.fillStyle = '#fff'; c.fillRect(X(130) - s, Y(-100), 2.4 * s, 2.4 * s);
    } else if (sh.type === 'cargo') {
      P([0, -20, 340, -22, 326, 0, 10, 0], '#06080d');
      for (let i = 0; i < 15; i++) { const hgt = 1 + floor(sh.wins[i] * 3); for (let q = 0; q < hgt; q++) P([70 + i * 17, -22 - q * 9, 86 + i * 17, -22 - q * 9, 86 + i * 17, -31 - q * 9, 70 + i * 17, -31 - q * 9], rgba(mul(sh.col, 0.35 + 0.15 * sh.wins[i + q * 15]))); }
      P([18, -66, 58, -66, 58, -20, 18, -20], '#0c0e16');
      for (let y = -60; y < -24; y += 7) for (let x = 22; x < 56; x += 5) if (sh.wins[k++ % 220] < 0.7) win(x, y, 0.85);
      for (const mxp of [40, 200, 320]) { glow(c, X(mxp), Y(mxp === 40 ? -84 : -48), 12 * s, [255, 250, 240], 0.8); }
    } else if (sh.type === 'squid') {
      P([0, -10, 90, -12, 84, 0, 6, 0], '#06080c');
      P([52, -28, 76, -28, 76, -10, 52, -10], '#0c0f16');
      c.strokeStyle = 'rgba(120,130,140,0.5)'; c.lineWidth = s; c.beginPath(); c.moveTo(X(4), Y(-36)); c.lineTo(X(86), Y(-36)); c.stroke();
      for (let x = 8; x <= 84; x += 8) { const fl = 0.85 + 0.15 * sin(t * 9 + x); glow(c, X(x), Y(-33), 18 * s, [200, 255, 220], 0.55 * fl); win(x, -34, 1, [235, 255, 235], 3.4); }
    } else {
      P([0, -12, 110, -10, 98, 0, 8, 0], '#0b0d14');
      P([30, -24, 80, -24, 88, -12, 24, -12], '#141824');
      for (let x = 34; x < 82; x += 6) win(x, -20, 0.9, [255, 225, 170], 2.6);
      c.strokeStyle = 'rgba(150,150,170,0.6)'; c.lineWidth = s; c.beginPath(); c.moveTo(X(50), Y(-24)); c.lineTo(X(50), Y(-90)); c.stroke();
      glow(c, X(50), Y(-92), 10 * s, [255, 255, 255], 0.9);
    }
    c.fillStyle = sh.dir > 0 ? '#3dff7a' : '#ff3b30'; c.fillRect(X(sh.len / s - 6) - s, Y(-14), 2.4 * s, 2.4 * s);
    // 반사
    c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < lights.length; i += 3) {
      const [lx, , col, a] = lights[i];
      for (let q = 0; q < 9; q++) {
        const yy = y0 + (3 + q * 5) * s * 1.3, xx = lx + sin(t * 2.2 + q * 1.4 + i) * 3 * s;
        c.fillStyle = rgba(col, a * 0.32 * (1 - q / 9)); c.fillRect(xx - 1.2 * s, yy, 2.4 * s, 3 * s);
      }
    }
    c.globalCompositeOperation = 'source-over';
  }
}

// ======================================================================
// 3. 비 내린 밤의 횡단보도
const SIGNS = ['CAFE', 'BAR', 'OPEN', '24H', 'NOODLE', 'HOTEL', 'PIZZA', 'BOOKS', 'RAMEN', 'PUB', 'MART', 'SUSHI', 'BAKERY', 'KARAOKE', 'PHARMACY', 'BBQ'];
const COATS = [[150, 40, 44], [44, 70, 140], [180, 150, 80], [70, 120, 80], [140, 140, 150], [110, 70, 140], [190, 110, 50], [50, 50, 58], [210, 210, 214], [30, 30, 34]];
class Crossing {
  init(b, r) {
    const w = this.w = b.w, h = this.h = b.h, u = this.u = h / 1080;
    this.r = r; this.b = b;
    const ys = this.ys = h * 0.43, yR = this.yR = h * 0.5, yR2 = this.yR2 = h * 0.82, ym = this.ym = (yR + yR2) / 2;
    const cx0 = this.cx0 = w * (0.36 + r() * 0.08), cx1 = this.cx1 = cx0 + w * 0.2;
    const [A, a] = b.layer(); this.A = A;
    a.fillStyle = '#030308'; a.fillRect(0, 0, w, h);
    this.signs = []; this.blades = [];
    let x = -r() * 80 * u;
    while (x < w) {
      const bw = (200 + r() * 200) * u, top = h * (r() * 0.12), tone = [16 + r() * 12, 16 + r() * 10, 22 + r() * 14];
      a.fillStyle = vgrad(a, top, ys, [[0, rgba(mul(tone, 0.8))], [1, rgba(mul(tone, 1.3))]]); a.fillRect(x, top, bw, ys - top);
      const gf = ys - 150 * u, fh = 64 * u, wc = pick(r, WIN);
      for (let fy = top + 14 * u; fy < gf - fh * 0.8; fy += fh) {
        a.fillStyle = 'rgba(255,255,255,0.035)'; a.fillRect(x, fy - 6 * u, bw, 2 * u);
        for (let wx = x + 16 * u; wx < x + bw - 46 * u; wx += 52 * u) {
          const lit = r() < 0.42, ww = 36 * u, wh = 38 * u;
          if (lit) {
            const col = r() < 0.75 ? wc : pick(r, WIN);
            a.fillStyle = vgrad(a, fy, fy + wh, [[0, rgba(col, 0.85)], [1, rgba(mul(col, 0.55), 0.85)]]); a.fillRect(wx, fy, ww, wh);
            if (r() < 0.5) { a.fillStyle = rgba(mul(col, 0.4), 0.9); a.fillRect(wx, fy, ww, wh * (0.2 + r() * 0.5)); }
            a.fillStyle = 'rgba(0,0,0,0.6)'; a.fillRect(wx + ww / 2 - u, fy, 2 * u, wh);
          } else {
            a.fillStyle = '#0a0b11'; a.fillRect(wx, fy, ww, wh);
            a.fillStyle = 'rgba(90,100,130,0.12)'; poly(a, [wx, fy + wh, wx + ww * 0.5, fy, wx + ww * 0.7, fy, wx + ww * 0.2, fy + wh], 'rgba(90,100,130,0.12)');
          }
        }
      }
      // 1층 가게
      const open = r() < 0.78, kind = pick(r, [[255, 205, 150], [230, 240, 255], [255, 180, 220], [255, 220, 170]]);
      const gx0 = x + 14 * u, gx1 = x + bw - 14 * u, gy0 = ys - 112 * u, gy1 = ys - 4 * u;
      if (open) {
        a.fillStyle = vgrad(a, gy0, gy1, [[0, rgba(mul(kind, 0.62), 1)], [1, rgba(mul(kind, 0.32), 1)]]); a.fillRect(gx0, gy0, gx1 - gx0, gy1 - gy0);
        a.fillStyle = 'rgba(40,30,20,0.35)';
        for (let sy = gy0 + 20 * u; sy < gy1 - 10 * u; sy += 20 * u) a.fillRect(gx0, sy, gx1 - gx0, 3 * u);
        a.fillStyle = 'rgba(10,10,14,0.85)';
        for (let mx = gx0; mx <= gx1; mx += 64 * u) a.fillRect(mx, gy0, 4 * u, gy1 - gy0);
        a.fillRect(gx0, gy0, gx1 - gx0, 4 * u);
        glow(a, (gx0 + gx1) / 2, ys + 10 * u, (gx1 - gx0) * 0.7, kind, 0.25);
      } else {
        a.fillStyle = vgrad(a, gy0, gy1, [[0, '#24252b'], [1, '#18191d']]); a.fillRect(gx0, gy0, gx1 - gx0, gy1 - gy0);
        a.fillStyle = 'rgba(0,0,0,0.35)'; for (let sy = gy0; sy < gy1; sy += 6 * u) a.fillRect(gx0, sy, gx1 - gx0, 2 * u);
      }
      // 간판
      const word = pick(r, SIGNS.filter(s => s.length * 15 * u < (gx1 - gx0) * 0.8)), col = pick(r, NEON);
      if (word) {
        const sw = (gx1 - gx0) * 0.75, sx = (gx0 + gx1) / 2 - sw / 2, sy = ys - 148 * u;
        a.fillStyle = '#07070a'; a.fillRect(sx, sy, sw, 30 * u);
        a.strokeStyle = rgba(col, 0.95); a.lineWidth = 2.5 * u; a.strokeRect(sx, sy, sw, 30 * u);
        glow(a, sx + sw / 2, sy + 15 * u, sw * 0.6, col, 0.28);
        this.signs.push({ x: (gx0 + gx1) / 2, y: sy + 15 * u, word, col, flick: r() < 0.25 });
      }
      if (r() < 0.45) {
        const bx = x + bw - 30 * u, byy = ys - 420 * u, col2 = pick(r, NEON), wd = pick(r, ['HOTEL', 'BAR', 'CAFE', 'CLUB', 'INN', 'PUB']);
        a.fillStyle = '#08080b'; a.fillRect(bx, byy, 26 * u, wd.length * 30 * u + 14 * u);
        a.strokeStyle = rgba(col2, 0.9); a.lineWidth = 2 * u; a.strokeRect(bx, byy, 26 * u, wd.length * 30 * u + 14 * u);
        glow(a, bx + 13 * u, byy + wd.length * 15 * u, wd.length * 22 * u, col2, 0.25);
        this.blades.push({ x: bx + 13 * u, y: byy + 20 * u, word: wd, col: col2 });
      }
      x += bw;
    }
    // 인도, 연석
    a.fillStyle = vgrad(a, ys, yR, [[0, '#1b1b21'], [1, '#24242a']]); a.fillRect(0, ys, w, yR - ys);
    a.fillStyle = 'rgba(0,0,0,0.25)'; for (let tx = 0; tx < w; tx += 44 * u) a.fillRect(tx, ys, 1.5 * u, yR - ys);
    a.fillStyle = '#44444b'; a.fillRect(0, yR - 6 * u, w, 6 * u);
    // 차도 (젖은 아스팔트)
    a.fillStyle = vgrad(a, yR, yR2, [[0, '#0e0e13'], [1, '#0a0a0d']]); a.fillRect(0, yR, w, yR2 - yR);
    for (let k = 0; k < 2500; k++) { a.fillStyle = `rgba(200,200,210,${0.02 + r() * 0.05})`; a.fillRect(r() * w, yR + r() * (yR2 - yR), 1.5 * u, 1.5 * u); }
    a.globalCompositeOperation = 'lighter';
    for (const s of this.signs) {
      const g = a.createLinearGradient(0, yR, 0, yR + (yR2 - yR) * 0.75); g.addColorStop(0, rgba(s.col, 0.22)); g.addColorStop(1, rgba(s.col, 0));
      a.fillStyle = g; a.fillRect(s.x - 50 * u, yR, 100 * u, (yR2 - yR) * 0.75);
    }
    a.globalCompositeOperation = 'source-over';
    // 차선
    const solid = (y) => { a.fillStyle = 'rgba(220,180,60,0.8)'; a.fillRect(0, y, cx0 - 70 * u, 3 * u); a.fillRect(cx1 + 60 * u, y, w, 3 * u); };
    solid(ym - 4 * u); solid(ym + 2 * u);
    a.fillStyle = 'rgba(225,225,230,0.85)';
    a.fillRect(cx1 + 44 * u, yR + 6 * u, 9 * u, ym - yR - 12 * u);
    a.fillRect(cx0 - 54 * u, ym + 6 * u, 9 * u, yR2 - ym - 12 * u);
    for (let y = yR + 14 * u; y < yR2 - 24 * u; y += 42 * u) {
      a.fillStyle = 'rgba(210,212,218,0.85)'; a.fillRect(cx0, y, cx1 - cx0, 20 * u);
      for (let k = 0; k < 40; k++) { a.fillStyle = 'rgba(14,14,18,0.45)'; a.fillRect(cx0 + r() * (cx1 - cx0), y + r() * 20 * u, (2 + r() * 8) * u, (1 + r() * 3) * u); }
    }
    // 가로등
    this.lamps = [];
    for (const lx of [w * (0.08 + r() * 0.1), w * (0.72 + r() * 0.15)]) {
      a.fillStyle = '#2a2a30'; a.fillRect(lx - 4 * u, ys - 380 * u, 8 * u, yR - ys + 380 * u);
      a.fillRect(lx, ys - 380 * u, 90 * u, 7 * u);
      a.fillStyle = '#3a3a40'; a.fillRect(lx + 60 * u, ys - 382 * u, 44 * u, 12 * u);
      a.fillStyle = '#fff1d2'; a.fillRect(lx + 62 * u, ys - 371 * u, 40 * u, 4 * u);
      glow(a, lx + 82 * u, ys - 368 * u, 120 * u, [255, 200, 130], 0.35);
      ellipseGlow(a, lx + 82 * u, yR + 90 * u, 300 * u, 90 * u, [255, 180, 110], 0.22);
      ellipseGlow(a, lx + 82 * u, ys + 20 * u, 200 * u, 40 * u, [255, 190, 120], 0.25);
    }
    this.sig = [cx0 - 30 * u, cx1 + 30 * u];
    for (const sx of this.sig) { a.fillStyle = '#2a2a30'; a.fillRect(sx - 3 * u, ys - 200 * u, 6 * u, yR - ys + 200 * u); }
    // 가까운 인도
    a.fillStyle = '#4a4a50'; a.fillRect(0, yR2, w, 7 * u);
    a.fillStyle = vgrad(a, yR2 + 7 * u, h, [[0, '#18181d'], [1, '#101013']]); a.fillRect(0, yR2 + 7 * u, w, h - yR2);
    a.fillStyle = 'rgba(0,0,0,0.3)'; for (let tx = 0; tx < w; tx += 70 * u) a.fillRect(tx, yR2 + 7 * u, 2 * u, h);
    for (let ty = yR2 + 50 * u; ty < h; ty += 50 * u) a.fillRect(0, ty, w, 2 * u);
    this.off = q.has('phase') ? Number(q.get('phase')) + 2 : r() * 32;
    this.peds = []; this.pSpawn = 0; this.cars = [[], []]; this.cSpawn = [0, 1];
    this.rain = Array.from({ length: 160 }, () => ({ x: r() * w, y: r() * h, v: (700 + r() * 500) * u }));
    this.t = 0;
  }
  phase() { const p = (this.t + this.off) % 32; return { p, walk: p < 14, flash: p >= 14 && p < 18, go: p >= 19 }; }
  update(dt) {
    const r = this.r, { w, h, u, cx0, cx1, yR, yR2, ys } = this;
    this.t += dt;
    const ph = this.phase();
    const farY = (ys + yR) / 2 + 6 * u, nearY = h * 0.93;
    this.pSpawn -= dt;
    if (this.pSpawn <= 0 && this.peds.length < 22) {
      const side = r() < 0.5 ? 0 : 1, dir = r() < 0.5 ? -1 : 1;
      this.peds.push({ x: dir > 0 ? -40 * u : w + 40 * u, y: side ? nearY : farY, side, vx: dir * (55 + r() * 50) * u, state: 'walk', cross: r() < 0.65,
        tx: cx0 + 30 * u + r() * (cx1 - cx0 - 60 * u), col: pick(r, COATS), pants: pick(r, [[30, 30, 36], [40, 46, 70], [60, 54, 46]]), umb: r() < 0.4 ? pick(r, [[30, 30, 34], [160, 30, 40], [40, 60, 130], [200, 200, 205], [220, 170, 40]]) : null, dist: r() * 9, delay: r() * 1.6, vy: 0 });
      this.pSpawn = 0.5 + r() * 1.4;
    }
    for (const p of this.peds) {
      if (p.state === 'walk') {
        const nx = p.x + p.vx * dt;
        if (p.cross && (p.x - p.tx) * (nx - p.tx) <= 0) { p.x = p.tx; p.state = 'wait'; p.wait = p.delay; }
        else { p.x = nx; p.dist += abs(p.vx * dt) / (40 * u); }
      } else if (p.state === 'wait') {
        if (ph.walk) { p.wait -= dt; if (p.wait <= 0) { p.state = 'cross'; p.to = p.side ? farY : nearY; p.vy = (p.to - p.y) / (6 + r() * 3); } }
      } else {
        p.y += p.vy * dt; p.dist += abs(p.vy * dt) / (30 * u);
        if ((p.vy > 0 && p.y >= p.to) || (p.vy < 0 && p.y <= p.to)) { p.y = p.to; p.side = 1 - p.side; p.state = 'walk'; p.cross = false; p.vx = (r() < 0.5 ? -1 : 1) * (55 + r() * 50) * u; }
      }
    }
    this.peds = this.peds.filter(p => p.x > -80 * u && p.x < w + 80 * u);
    const L = 300 * u;
    for (let l = 0; l < 2; l++) {
      const dir = l ? 1 : -1, lane = this.cars[l];
      this.cSpawn[l] -= dt;
      const last = lane[lane.length - 1];
      if (this.cSpawn[l] <= 0 && (!last || (dir < 0 ? last.x < w - L - 60 * u : last.x > 60 * u))) {
        const vmax = (260 + r() * 160) * u;
        lane.push({ x: dir < 0 ? w + 20 * u : -L - 20 * u, v: vmax, vmax, col: pick(r, PAINT) });
        this.cSpawn[l] = 1.2 + r() * 3.2;
      }
      for (let k = 0; k < lane.length; k++) {
        const c = lane[k], ahead = lane[k - 1];
        c.v = min(c.vmax, c.v + 300 * u * dt);
        if (dir < 0) {
          let lim = -1e9; const sx = cx1 + 60 * u;
          if (!ph.go && c.x >= sx) lim = sx;
          if (ahead) lim = max(lim, ahead.x + L + 30 * u);
          let nx = c.x - c.v * dt;
          if (nx < lim) { nx = c.x >= lim ? lim : c.x; c.v = 0; }
          c.stop = c.v < 1; c.x = nx;
        } else {
          let lim = 1e9; const sx = cx0 - 64 * u - L;
          if (!ph.go && c.x <= sx) lim = sx;
          if (ahead) lim = min(lim, ahead.x - L - 30 * u);
          let nx = c.x + c.v * dt;
          if (nx > lim) { nx = c.x <= lim ? lim : c.x; c.v = 0; }
          c.stop = c.v < 1; c.x = nx;
        }
      }
      this.cars[l] = lane.filter(c => c.x > -L - 40 * u && c.x < w + 40 * u);
    }
    for (const d of this.rain) { d.y += d.v * dt; d.x -= d.v * dt * 0.12; if (d.y > h) { d.y = -30 * u; d.x = r() * w * 1.1; } }
  }
  person(c, p) {
    const { u, ys, yR, yR2, h } = this;
    const sc = p.y < yR ? 0.8 : p.y > yR2 ? 1.18 : lerp(0.84, 1.12, (p.y - yR) / (yR2 - yR));
    const H = 120 * u * sc, x = p.x, fy = p.y, moving = p.state !== 'wait';
    const sw = moving ? sin(p.dist * 2.2) * 0.45 : 0;
    const hip = fy - H * 0.47;
    c.fillStyle = 'rgba(0,0,0,0.35)'; c.beginPath(); c.ellipse(x, fy, H * 0.16, H * 0.03, 0, 0, 2 * PI); c.fill();
    c.lineCap = 'round';
    c.strokeStyle = rgba(p.pants); c.lineWidth = H * 0.075;
    for (const s of [-1, 1]) { c.beginPath(); c.moveTo(x + s * H * 0.04, hip); c.lineTo(x + s * H * 0.04 + sin(sw * s) * H * 0.3, fy - (p.state === 'cross' ? max(0, s * sin(p.dist * 2.2)) * H * 0.05 : 0)); c.stroke(); }
    const top = fy - H * 0.82;
    c.fillStyle = vgrad(c, top, hip + H * 0.04, [[0, rgba(mul(p.col, 1.25))], [1, rgba(mul(p.col, 0.6))]]);
    poly(c, [x - H * 0.13, top, x + H * 0.13, top, x + H * 0.11, hip + H * 0.06, x - H * 0.11, hip + H * 0.06], c.fillStyle);
    c.strokeStyle = rgba(mul(p.col, 0.8)); c.lineWidth = H * 0.06;
    for (const s of [-1, 1]) {
      c.beginPath(); c.moveTo(x + s * H * 0.12, top + H * 0.03);
      if (p.umb && s > 0) c.lineTo(x + H * 0.08, top - H * 0.05); else c.lineTo(x + s * H * 0.15 - sin(sw * s) * H * 0.18, fy - H * 0.5);
      c.stroke();
    }
    c.fillStyle = '#b08a70'; c.beginPath(); c.arc(x, fy - H * 0.9, H * 0.075, 0, 2 * PI); c.fill();
    c.fillStyle = '#17120f'; c.beginPath(); c.arc(x, fy - H * 0.92, H * 0.078, PI, 2 * PI); c.fill();
    if (p.umb) {
      const ux = x + H * 0.08, uy = fy - H * 1.05;
      c.strokeStyle = '#555'; c.lineWidth = H * 0.02; c.beginPath(); c.moveTo(ux, uy); c.lineTo(ux, top - H * 0.05); c.stroke();
      c.fillStyle = vgrad(c, uy - H * 0.3, uy, [[0, rgba(mul(p.umb, 1.3))], [1, rgba(mul(p.umb, 0.7))]]);
      c.beginPath(); c.ellipse(ux, uy, H * 0.36, H * 0.24, 0, PI, 2 * PI); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(255,255,255,0.25)'; c.lineWidth = H * 0.015; c.beginPath(); c.ellipse(ux, uy, H * 0.36, H * 0.24, 0, PI * 1.1, PI * 1.6); c.stroke();
    }
  }
  car(c, car, l) {
    const { u, ym, yR, yR2, w } = this, L = 300 * u, dir = l ? 1 : -1, x = car.x;
    const by = l ? ym + (yR2 - ym) * 0.78 : yR + (ym - yR) * 0.82;
    const front = dir > 0 ? x + L : x, rear = dir > 0 ? x : x + L, col = car.col;
    c.globalCompositeOperation = 'lighter';
    const bg = c.createLinearGradient(front, 0, front + dir * 560 * u, 0); bg.addColorStop(0, 'rgba(255,245,220,0.09)'); bg.addColorStop(1, 'rgba(255,245,220,0)');
    poly(c, [front, by - 50 * u, front + dir * 560 * u, by - 110 * u, front + dir * 560 * u, by + 30 * u, front, by - 20 * u], bg);
    for (const [lx, cl] of [[front, [255, 245, 220]], [rear, [255, 40, 30]]]) {
      const g = c.createLinearGradient(0, by, 0, by + 110 * u); g.addColorStop(0, rgba(cl, 0.16)); g.addColorStop(1, rgba(cl, 0));
      c.fillStyle = g; c.fillRect(lx - 8 * u, by, 16 * u, 90 * u);
    }
    c.globalCompositeOperation = 'source-over';
    c.fillStyle = 'rgba(0,0,0,0.5)'; c.beginPath(); c.ellipse(x + L / 2, by, L * 0.55, 10 * u, 0, 0, 2 * PI); c.fill();
    c.fillStyle = vgrad(c, by - 62 * u, by - 14 * u, [[0, rgba(mul(col, 1.15))], [1, rgba(mul(col, 0.45))]]);
    c.beginPath(); c.roundRect(x, by - 62 * u, L, 46 * u, 14 * u); c.fill();
    const fx = (f) => dir > 0 ? x + L * f : x + L * (1 - f);
    poly(c, [fx(0.16), by - 60 * u, fx(0.3), by - 98 * u, fx(0.62), by - 98 * u, fx(0.8), by - 60 * u], rgba(mul(col, 0.8)));
    poly(c, [fx(0.2), by - 62 * u, fx(0.32), by - 92 * u, fx(0.6), by - 92 * u, fx(0.74), by - 62 * u], '#0c121c');
    c.fillStyle = 'rgba(160,180,220,0.25)'; poly(c, [fx(0.36), by - 92 * u, fx(0.42), by - 92 * u, fx(0.34), by - 62 * u, fx(0.28), by - 62 * u], c.fillStyle);
    c.fillStyle = rgba(mul(col, 0.8)); c.fillRect(fx(0.47) - 3 * u, by - 92 * u, 6 * u, 30 * u);
    c.fillStyle = 'rgba(255,255,255,0.18)'; c.fillRect(x + 10 * u, by - 61 * u, L - 20 * u, 2 * u);
    for (const f of [0.2, 0.8]) { c.fillStyle = '#060607'; c.beginPath(); c.arc(x + L * f, by - 14 * u, 19 * u, 0, 2 * PI); c.fill(); c.fillStyle = '#3c3c44'; c.beginPath(); c.arc(x + L * f, by - 14 * u, 8 * u, 0, 2 * PI); c.fill(); }
    c.fillStyle = '#fffbe8'; c.fillRect(front - (dir > 0 ? 12 : 0) * u, by - 52 * u, 12 * u, 9 * u);
    glow(c, front, by - 48 * u, 36 * u, [255, 245, 220], 0.5);
    c.fillStyle = '#ff2a1e'; c.fillRect(rear - (dir > 0 ? 0 : 10) * u, by - 54 * u, 10 * u, 12 * u);
    glow(c, rear, by - 48 * u, (car.stop ? 34 : 22) * u, [255, 40, 30], car.stop ? 0.55 : 0.35);
  }
  paint(c) {
    const { w, h, u, t, A, ys } = this, ph = this.phase();
    c.drawImage(A, 0, 0, w, h);
    const g = ph.walk || (ph.flash && t % 0.5 < 0.25);
    for (const sx of this.sig) {
      const y = ys - 262 * u;
      c.fillStyle = '#0b0b0d'; c.fillRect(sx - 14 * u, y, 28 * u, 58 * u);
      c.fillStyle = g ? '#1a1012' : '#ff3b2f'; c.fillRect(sx - 9 * u, y + 5 * u, 18 * u, 22 * u);
      c.fillStyle = g ? '#3dff9a' : '#0f1a14'; c.fillRect(sx - 9 * u, y + 31 * u, 18 * u, 22 * u);
      glow(c, sx, y + (g ? 42 : 16) * u, 46 * u, g ? [60, 255, 150] : [255, 50, 40], 0.6);
    }
    const ents = [];
    for (const p of this.peds) ents.push([p.y, () => this.person(c, p)]);
    for (let l = 0; l < 2; l++) for (const car of this.cars[l]) ents.push([l ? this.ym + (this.yR2 - this.ym) * 0.78 : this.yR + (this.ym - this.yR) * 0.82, () => this.car(c, car, l)]);
    ents.sort((a, b) => a[0] - b[0]).forEach(e => e[1]());
    c.strokeStyle = 'rgba(170,180,210,0.22)'; c.lineWidth = 1.4 * u; c.beginPath();
    for (const d of this.rain) { c.moveTo(d.x, d.y); c.lineTo(d.x - 4 * u, d.y + 30 * u); }
    c.stroke();
  }
  overlay(b) {
    const t = this.t, ph = this.phase();
    for (const s of this.signs) {
      const off = s.flick && hash(floor(t * 7), s.x) < 0.12;
      b.text(round(b.cellX(s.x) - s.word.length / 2), round(b.cellY(s.y) - 0.5), s.word, off ? [60, 40, 50] : s.col, off ? 0 : 1);
    }
    for (const s of this.blades) for (let i = 0; i < s.word.length; i++) b.put(b.cellX(s.x) - 0.5, b.cellY(s.y + i * 30 * this.u) - 0.5, s.word[i], s.col, 0.8);
    if (ph.walk || ph.flash) {
      const n = String(max(0, floor(18 - ph.p)));
      for (const sx of this.sig) b.text(round(b.cellX(sx + 22 * this.u)), round(b.cellY(this.ys - 226 * this.u)), n.padStart(2, '0'), [60, 255, 150], 0.8);
    }
  }
}

// ======================================================================
// 4. 터널
class Tunnel {
  init(b, r) {
    const w = this.w = b.w, h = this.h = b.h, u = this.u = h / 1080;
    this.r = r; this.b = b;
    const y0 = this.y0 = h * 0.5, vx = this.vx = w * (0.44 + r() * 0.12);
    const mw = this.mw = w * 0.13, mh = this.mh = h * 0.2;
    const vpY = this.vpY = y0 - mh * 0.36;
    this.Z0 = 12;
    const hw = this.hw = (y) => mw * 0.95 + max(0, y - y0) / (h - y0) * (w * 0.82 - mw * 0.95);
    const [A, a] = b.layer(); this.A = A;
    a.fillStyle = vgrad(a, 0, y0, [[0, '#02030a'], [1, '#101428']]); a.fillRect(0, 0, w, h);
    glow(a, w * (r() < 0.5 ? 0.15 : 0.85), y0 - mh, w * 0.4, [90, 60, 100], 0.18);
    const p1 = r() * 9, p2 = r() * 9;
    const ridge = (x) => y0 - mh - h * 0.08 - h * 0.15 * exp(-(((x - vx) / (w * 0.42)) ** 2)) - h * 0.025 * sin(x / u * 0.006 + p1) - h * 0.012 * sin(x / u * 0.019 + p2);
    stars(a, r, w, y0 - mh, 300, u, (x, y) => y > ridge(x) - 10 * u);
    a.beginPath(); a.moveTo(0, h);
    for (let x = 0; x <= w; x += 8 * u) a.lineTo(x, ridge(x));
    a.lineTo(w, h); a.closePath(); a.fillStyle = '#04070a'; a.fill();
    for (let x = 0; x < w; x += 6 * u) {
      const y = ridge(x), th = (10 + r() * 26) * u;
      poly(a, [x - th * 0.3, y + 4 * u, x, y - th, x + th * 0.3, y + 4 * u], '#05090b');
    }
    a.strokeStyle = 'rgba(80,90,130,0.35)'; a.lineWidth = 1.2 * u;
    for (let k = 0; k < 1400; k++) {
      const x = r() * w, y = ridge(x) + r() * (y0 - ridge(x)), th = (6 + r() * 14) * u;
      poly(a, [x - th * 0.3, y, x, y - th, x + th * 0.3, y], rgba([30, 52, 44], 0.2 + r() * 0.25));
    }
    // 길 옆 땅
    a.fillStyle = vgrad(a, y0, h, [[0, '#06090a'], [1, '#040506']]); a.fillRect(0, y0, w, h - y0);
    // 입구 벽
    const px0 = vx - mw * 1.45, px1 = vx + mw * 1.45, pt = y0 - mh - h * 0.075;
    a.fillStyle = vgrad(a, pt, y0, [[0, '#26262c'], [1, '#121216']]); a.fillRect(px0, pt, px1 - px0, y0 - pt);
    a.fillStyle = 'rgba(0,0,0,0.3)'; for (let x = px0; x < px1; x += 46 * u) a.fillRect(x, pt + 14 * u, 2 * u, y0 - pt);
    a.fillStyle = '#45454c'; a.fillRect(px0 - 6 * u, pt, px1 - px0 + 12 * u, 12 * u);
    poly(a, [px0, y0, px0, pt + 12 * u, px0 - mw * 0.9, y0 + h * 0.03, px0 - mw * 0.9, y0 + h * 0.06], '#141418');
    poly(a, [px1, y0, px1, pt + 12 * u, px1 + mw * 0.9, y0 + h * 0.03, px1 + mw * 0.9, y0 + h * 0.06], '#141418');
    a.fillStyle = '#0b2c5e'; a.fillRect(vx - 130 * u, pt + 18 * u, 260 * u, 34 * u);
    a.strokeStyle = '#d8dde8'; a.lineWidth = 2 * u; a.strokeRect(vx - 130 * u, pt + 18 * u, 260 * u, 34 * u);
    this.plate = { x: vx, y: pt + 35 * u, word: pick(r, ['HANUL TUNNEL', 'SEORA TUNNEL', 'BYEOL TUNNEL', 'NARU TUNNEL']) };
    for (const f of [-0.95, -0.35, 0.35, 0.95]) { a.fillStyle = '#ffd9a0'; a.fillRect(vx + f * mw - 8 * u, pt + 60 * u, 16 * u, 4 * u); glow(a, vx + f * mw, pt + 66 * u, 50 * u, [255, 190, 110], 0.3); }
    // 터널 안
    const mouth = (c, s = 1, cx = vx, cy = y0) => {
      c.beginPath(); c.moveTo(cx - mw * s, cy); c.lineTo(cx - mw * s, cy - mh * 0.55 * s);
      c.ellipse(cx, cy - mh * 0.55 * s, mw * s, mh * 0.45 * s, 0, PI, 2 * PI); c.lineTo(cx + mw * s, cy); c.closePath();
    };
    a.save(); mouth(a); a.clip();
    const ig = a.createRadialGradient(vx, vpY, 0, vx, vpY, mw * 1.1);
    ig.addColorStop(0, '#ffe0a0'); ig.addColorStop(0.12, '#d88a3a'); ig.addColorStop(0.5, '#5a3414'); ig.addColorStop(1, '#1a0e06');
    a.fillStyle = ig; a.fillRect(vx - mw, y0 - mh, mw * 2, mh);
    for (let k = 1; k < 14; k++) {
      const s = 1 / (1 + k * 0.5), cy = vpY + (y0 - vpY) * s;
      a.strokeStyle = rgba([255, 200, 130], 0.22 * s); a.lineWidth = 2 * u * s; mouth(a, s, vx, cy); a.stroke();
    }
    for (let k = 0; k < 22; k++) {
      const s = 1 / (1 + k * 0.35);
      for (const sd of [-1, 1]) {
        const lx = vx + sd * mw * 0.48 * s, ly = vpY + ((y0 - mh * 0.92) - vpY) * s;
        a.fillStyle = '#fff0c8'; a.fillRect(lx - 14 * u * s, ly, 28 * u * s, max(1, 5 * u * s));
        glow(a, lx, ly, 30 * u * s, [255, 200, 120], 0.35);
      }
    }
    poly(a, [vx - mw * 0.95, y0, vx + mw * 0.95, y0, vx + mw * 0.08, vpY + 6 * u, vx - mw * 0.08, vpY + 6 * u], 'rgba(30,18,8,0.75)');
    a.restore();
    a.strokeStyle = 'rgba(160,160,170,0.6)'; a.lineWidth = 4 * u; mouth(a); a.stroke();
    // 도로
    a.fillStyle = vgrad(a, y0, h, [[0, '#2a1c10'], [0.12, '#121014'], [1, '#09090b']]);
    poly(a, [vx - hw(y0), y0, vx + hw(y0), y0, vx + hw(h), h, vx - hw(h), h], a.fillStyle);
    for (let k = 0; k < 3000; k++) { const y = y0 + pow(r(), 0.7) * (h - y0), x = vx + (r() * 2 - 1) * hw(y); a.fillStyle = `rgba(210,210,220,${0.02 + r() * 0.05})`; a.fillRect(x, y, 1.6 * u, 1.6 * u); }
    const Y = (z) => y0 + this.proj(z) * (h - y0);
    const strip = (L, wd, col, dash) => {
      const seg = (za, zb) => { const ya = Y(za), yb = Y(zb), wa = wd * (0.15 + (ya - y0) / (h - y0)), wb = wd * (0.15 + (yb - y0) / (h - y0)); poly(a, [vx + L * hw(ya) - wa, ya, vx + L * hw(ya) + wa, ya, vx + L * hw(yb) + wb, yb, vx + L * hw(yb) - wb, yb], col); };
      if (!dash) seg(this.Z0, 0.98); else for (let z = 0.98; z < this.Z0; z += 1.6) seg(min(this.Z0, z + 0.8), z);
    };
    strip(-0.014, 3 * u, 'rgba(230,185,60,0.9)'); strip(0.014, 3 * u, 'rgba(230,185,60,0.9)');
    strip(-0.5, 4 * u, 'rgba(225,225,232,0.8)', true); strip(0.5, 4 * u, 'rgba(225,225,232,0.8)', true);
    strip(-0.96, 4 * u, 'rgba(225,225,232,0.85)'); strip(0.96, 4 * u, 'rgba(225,225,232,0.85)');
    // 가드레일
    for (const sd of [-1, 1]) {
      a.strokeStyle = 'rgba(150,150,160,0.7)'; a.lineWidth = 3 * u; a.beginPath();
      for (let y = y0; y <= h; y += 6 * u) { const x = vx + sd * hw(y) * 1.06, yy = y - 16 * u * (0.2 + (y - y0) / (h - y0)) * 2; y === y0 ? a.moveTo(x, yy) : a.lineTo(x, yy); }
      a.stroke();
      for (let z = 1.05; z < this.Z0; z *= 1.18) {
        const y = Y(z), s = 0.2 + (y - y0) / (h - y0), x = vx + sd * hw(y) * 1.06;
        a.fillStyle = '#55555c'; a.fillRect(x - 2 * u * s, y - 34 * u * s, 4 * u * s, 34 * u * s);
        a.fillStyle = '#ffb040'; a.fillRect(x - 3 * u * s, y - 34 * u * s, 6 * u * s, 4 * u * s);
        glow(a, x, y - 32 * u * s, 12 * u * s, [255, 170, 60], 0.5);
      }
    }
    // 가로등
    for (const z of [1.5, 2.4, 3.8, 6.5]) {
      const y = Y(z), s = 0.15 + (y - y0) / (h - y0);
      for (const sd of [-1, 1]) {
        const x = vx + sd * hw(y) * 1.14, top = y - 560 * u * s, hx = vx + sd * hw(y) * 0.8;
        a.fillStyle = '#2c2c33'; a.fillRect(x - 4 * u * s, top, 8 * u * s, y - top);
        a.strokeStyle = '#2c2c33'; a.lineWidth = 6 * u * s; a.beginPath(); a.moveTo(x, top); a.quadraticCurveTo(x, top - 30 * u * s, hx, top - 20 * u * s); a.stroke();
        a.fillStyle = '#fff0cf'; a.fillRect(hx - 20 * u * s, top - 18 * u * s, 40 * u * s, 6 * u * s);
        glow(a, hx, top - 14 * u * s, 90 * u * s, [255, 190, 110], 0.4);
        ellipseGlow(a, vx + sd * hw(y) * 0.6, y, hw(y) * 0.5, (h - y0) * 0.07 * s * 2, [255, 170, 90], 0.22);
      }
    }
    this.lanes = [-0.75, -0.25, 0.25, 0.75];
    this.cars = []; this.spawn = this.lanes.map(() => r() * 3);
    this.t = 0;
  }
  proj(z) { return (1 / z - 1 / this.Z0) / (1 - 1 / this.Z0); }
  update(dt) {
    const r = this.r, Z0 = this.Z0;
    this.t += dt;
    this.lanes.forEach((L, k) => {
      this.spawn[k] -= dt;
      if (this.spawn[k] > 0) return;
      const out = L < 0, mine = this.cars.filter(c => c.L === L);
      if (out ? mine.every(c => c.z < Z0 * 1.7 - 2.4) : mine.every(c => c.z > 1.4)) this.cars.push({ L, out, z: out ? Z0 * 1.7 : 0.92, v: 1.3 + r() * 1, col: pick(r, PAINT) });
      this.spawn[k] = 1.2 + r() * 3.6;
    });
    for (const c of this.cars) c.z += (c.out ? -1 : 0.75) * c.v * dt;
    this.cars = this.cars.filter(c => c.out ? c.z > 0.9 : c.z < Z0 * 1.7);
    this.cars.sort((a, b) => b.z - a.z);
  }
  paint(c) {
    const { w, h, u, y0, vx, mw, vpY, Z0, A } = this;
    c.drawImage(A, 0, 0, w, h);
    for (const car of this.cars) {
      const lit = car.out ? [255, 250, 230] : [255, 40, 28];
      if (car.z > Z0) {
        const f = min(1, (car.z - Z0) / (Z0 * 0.7)), x = vx + car.L * mw * 0.85 * (1 - f * 0.9), y = lerp(y0 - 4 * u, vpY + 8 * u, f), sp = 14 * u * (1 - f * 0.8);
        for (const s of [-1, 1]) glow(c, x + s * sp, y, 14 * u * (1 - f * 0.6), lit, 0.8 * (1 - f * 0.5));
        continue;
      }
      const y = y0 + this.proj(car.z) * (h * 1.04 - y0), hw = this.hw(y), cx = vx + car.L * hw, cw = hw * 0.3, ch = cw * 0.6;
      c.fillStyle = 'rgba(0,0,0,0.5)'; c.beginPath(); c.ellipse(cx, y, cw * 0.6, ch * 0.08, 0, 0, 2 * PI); c.fill();
      if (car.out) {
        const g = c.createLinearGradient(0, y, 0, y + (h - y) * 0.6 + cw * 0.5); g.addColorStop(0, 'rgba(255,245,215,0.08)'); g.addColorStop(1, 'rgba(255,245,215,0)');
        c.globalCompositeOperation = 'lighter';
        poly(c, [cx - cw * 0.45, y, cx + cw * 0.45, y, cx + cw * 1.2, y + (h - y) * 0.6 + cw * 0.5, cx - cw * 1.2, y + (h - y) * 0.6 + cw * 0.5], g);
        c.globalCompositeOperation = 'source-over';
      }
      c.fillStyle = vgrad(c, y - ch * 0.6, y, [[0, rgba(mul(car.col, 1.1))], [1, rgba(mul(car.col, 0.4))]]);
      c.beginPath(); c.roundRect(cx - cw / 2, y - ch * 0.58, cw, ch * 0.5, cw * 0.08); c.fill();
      poly(c, [cx - cw * 0.4, y - ch * 0.56, cx - cw * 0.3, y - ch, cx + cw * 0.3, y - ch, cx + cw * 0.4, y - ch * 0.56], rgba(mul(car.col, 0.75)));
      c.fillStyle = vgrad(c, y - ch * 0.95, y - ch * 0.58, [[0, car.out ? 'rgba(200,140,70,0.5)' : '#121822'], [1, '#0b0f16']]);
      poly(c, [cx - cw * 0.35, y - ch * 0.6, cx - cw * 0.27, y - ch * 0.94, cx + cw * 0.27, y - ch * 0.94, cx + cw * 0.35, y - ch * 0.6], c.fillStyle);
      c.fillStyle = '#060607'; c.fillRect(cx - cw * 0.46, y - ch * 0.1, cw * 0.14, ch * 0.12); c.fillRect(cx + cw * 0.32, y - ch * 0.1, cw * 0.14, ch * 0.12);
      if (car.out) {
        c.fillStyle = '#0a0a0c'; c.fillRect(cx - cw * 0.18, y - ch * 0.4, cw * 0.36, ch * 0.14);
        for (const s of [-1, 1]) {
          const hx = cx + s * cw * 0.34, hy = y - ch * 0.36;
          c.fillStyle = '#fffdf2'; c.beginPath(); c.ellipse(hx, hy, cw * 0.09, ch * 0.06, 0, 0, 2 * PI); c.fill();
          glow(c, hx, hy, cw * 0.45, lit, 0.5);
        }
        c.globalCompositeOperation = 'lighter';
        const fg = c.createLinearGradient(cx - cw * 1.4, 0, cx + cw * 1.4, 0);
        fg.addColorStop(0, 'rgba(200,220,255,0)'); fg.addColorStop(0.5, 'rgba(220,235,255,0.35)'); fg.addColorStop(1, 'rgba(200,220,255,0)');
        c.fillStyle = fg; c.fillRect(cx - cw * 1.4, y - ch * 0.37, cw * 2.8, max(u, ch * 0.025));
        c.globalCompositeOperation = 'source-over';
      } else {
        for (const s of [-1, 1]) {
          const tx = cx + s * cw * 0.34, ty = y - ch * 0.4;
          c.fillStyle = '#ff2a1a'; c.fillRect(tx - cw * 0.08, ty - ch * 0.04, cw * 0.16, ch * 0.08);
          glow(c, tx, ty, cw * 0.4, lit, 0.55);
        }
        c.fillStyle = '#e8e8f0'; c.fillRect(cx - cw * 0.1, y - ch * 0.28, cw * 0.2, ch * 0.07);
        glow(c, cx, y, cw * 0.5, [255, 30, 20], 0.15);
      }
    }
  }
  overlay(b) {
    const p = this.plate;
    b.text(round(b.cellX(p.x) - p.word.length / 2), round(b.cellY(p.y) - 0.5), p.word, [235, 240, 250], 0.4);
  }
}

// ======================================================================
const SCENES = [Skyline, Harbor, Crossing, Tunnel];
