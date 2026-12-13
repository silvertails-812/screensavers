/* ========== CODE ARCADE: 인베이더 · 팩 미로 · 아웃런 (모두 자동 플레이) ========== */
function rg(g, x, y, r, stops) { const gr = g.createRadialGradient(x, y, 0, x, y, r); for (const s of stops) gr.addColorStop(s[0], s[1]); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); }
const LT = {};
const dtOf = (k, t) => { const d = LT[k] === undefined ? 0 : clamp(t - LT[k], 0, 0.1); LT[k] = t; return d; };
const rnd = (() => { let s = 12345; return () => (s = (s * 1103515245 + 12345) >>> 0) / 4294967296; })();

/* --- 픽셀 글꼴 3x5 --- */
const F3 = { '0': '111101101101111', '1': '010110010010111', '2': '111001111100111', '3': '111001111001111', '4': '101101111001001', '5': '111100111001111', '6': '111100111101111', '7': '111001001001001', '8': '111101111101111', '9': '111101111001111',
  A: '010101111101101', C: '011100100100011', D: '110101101101110', E: '111100110100111', G: '011100101101011', H: '101101111101101', I: '111010010010111', K: '101101110101101', L: '100100100100111', M: '101111111101101', N: '110101101101101', O: '010101101101010', P: '110101110100100', R: '110101110101101', S: '011100010001110', T: '111010010010010', U: '101101101101111', V: '101101101101010', W: '101101111111101', Y: '101101010010010', '-': '000000111000000', '!': '010010010000010' };
function ptext(g, s, x, y, p, col, align) {
  const w = (s.length * 4 - 1) * p; if (align === 'c') x -= w / 2; else if (align === 'r') x -= w;
  g.fillStyle = col;
  for (let k = 0; k < s.length; k++) { const d = F3[s[k]]; if (!d) continue; for (let i = 0; i < 15; i++) if (d[i] === '1') g.fillRect(x + (k * 4 + i % 3) * p, y + ((i / 3) | 0) * p, p * 0.92, p * 0.92); }
}
function bmp(g, rows, x, y, p, col) {
  g.fillStyle = col;
  for (let r = 0; r < rows.length; r++) { const row = rows[r]; let c = 0; while (c < row.length) { if (row[c] === '1') { let e = c; while (e < row.length && row[e] === '1') e++; g.fillRect(x + c * p, y + r * p, (e - c) * p, p * 0.95); c = e; } else c++; } }
}
const pad = (n, k) => String(Math.max(0, n | 0)).padStart(k, '0');

/* --- 1. 인베이더 --- */
const SPR = {
  squid: [['00011000', '00111100', '01111110', '11011011', '11111111', '00100100', '01011010', '10100101'], ['00011000', '00111100', '01111110', '11011011', '11111111', '01011010', '10000001', '01000010']],
  crab: [['00100000100', '00010001000', '00111111100', '01101110110', '11111111111', '10111111101', '10100000101', '00011011000'], ['00100000100', '10010001001', '10111111101', '11101110111', '11111111111', '01111111110', '00100000100', '01000000010']],
  octo: [['000011110000', '011111111110', '111111111111', '111001100111', '111111111111', '000110011000', '001101101100', '110000000011'], ['000011110000', '011111111110', '111111111111', '111001100111', '111111111111', '001110011100', '011001100110', '001100001100']],
  ship: ['0000001000000', '0000011100000', '0000011100000', '0111111111110', '1111111111111', '1111111111111', '1111111111111', '1111111111111'],
  ufo: ['0000011111100000', '0001111111111000', '0011111111111100', '0110110110110110', '1111111111111111', '0011100110011100', '0001000000001000'],
  boom: ['1000100010001', '0100010100010', '0010000000100', '0001000001000', '1100000000011', '0001000001000', '0010010100100', '0100100010010'],
};
const INV_ROWS = [['squid', '#ff5adc', 30], ['crab', '#4ff0ff', 20], ['crab', '#4ff0ff', 20], ['octo', '#7dff6a', 10], ['octo', '#7dff6a', 10]];
let IV = null;
function invInit(keepScore) {
  const old = IV; IV = { alive: Array.from({ length: 5 }, () => new Array(10).fill(true)), fx: 0, fy: 0, dir: 1, stepT: 0, frame: 0, px: 0.5, pb: null, bombs: [], booms: [], cool: 0, bombT: 1, score: keepScore && old ? old.score : 0, hi: old ? Math.max(old.hi, old.score) : 8990, lives: keepScore && old ? old.lives : 3, dead: 0, ufo: null, ufoT: 6, wave: keepScore && old ? old.wave + 1 : 1, msg: 2, shields: null };
}
function sceneInvaders(g, t) {
  const S = H, dt = dtOf('inv', t), p = S * 0.0078, PW = Math.min(refM.w * 0.82, S * 1.5), x0 = refM.x + (refM.w - PW) / 2, top = refM.y + S * 0.17, ground = refM.y + S * 0.86;
  if (!IV) invInit(false);
  const v = IV, cw = 15 * p, chh = 10.5 * p, pt = S * 0.012;
  if (!v.shields) { v.shields = []; for (let s = 0; s < 4; s++) { const cells = []; for (let r = 0; r < 8; r++) for (let c = 0; c < 14; c++) { const arch = r > 4 && c > 3 && c < 10, corner = r < 2 && (c < 2 - r || c > 11 + r); if (!arch && !corner) cells.push([c, r]); } v.shields.push({ x: (s + 0.5) / 4 * PW - 7 * p * 1.2, cells }); } }
  // 이동
  let alive = 0, minC = 9, maxC = 0, maxR = 0; v.alive.forEach((row, r) => row.forEach((a, c) => { if (a) { alive++; minC = Math.min(minC, c); maxC = Math.max(maxC, c); maxR = Math.max(maxR, r); } }));
  if (alive === 0) { invInit(true); return sceneInvaders(g, t); }
  v.stepT -= dt; const interval = 0.06 + 0.55 * alive / 50;
  if (v.stepT <= 0) { v.stepT = interval; v.frame ^= 1; const nx = v.fx + v.dir * p * 4;
    if (nx + (maxC + 1) * cw > PW || nx + minC * cw < 0) { v.dir *= -1; v.fy += chh * 0.5; } else v.fx = nx; }
  const invX = c => x0 + v.fx + c * cw, invY = r => top + S * 0.05 + v.fy + r * chh;
  if (v.dead <= 0 && invY(maxR) + 8 * p > ground - S * 0.09) { v.lives = 0; v.dead = 2.5; }
  // 플레이어 AI
  if (v.dead > 0) { v.dead -= dt; if (v.dead <= 0) { if (v.lives <= 0) { invInit(false); return sceneInvaders(g, t); } v.px = 0.5; } }
  else {
    let target = v.px, best = 1e9; v.alive.forEach((row, r) => row.forEach((a, c) => { if (!a) return; const cxp = (invX(c) + cw * 0.4 - x0) / PW, d = Math.abs(cxp - v.px) - r * 0.02; if (d < best) { best = d; target = cxp; } }));
    for (const b of v.bombs) if (b.y > ground - S * 0.25 && Math.abs((b.x - x0) / PW - v.px) < 0.04) target = v.px + ((b.x - x0) / PW < v.px ? 0.12 : -0.12);
    v.px += clamp(target - v.px, -0.35 * dt, 0.35 * dt); v.px = clamp(v.px, 0.03, 0.97);
    v.cool -= dt; if (!v.pb && v.cool <= 0 && Math.abs(target - v.px) < 0.02) { v.pb = { x: x0 + v.px * PW, y: ground - 9 * p }; v.cool = 0.25; }
  }
  if (v.pb) { v.pb.y -= S * 1.1 * dt; let hit = false;
    v.alive.forEach((row, r) => row.forEach((a, c) => { if (!a || hit) return; const ix = invX(c), iy = invY(r); if (v.pb.x > ix && v.pb.x < ix + 12 * p && v.pb.y > iy && v.pb.y < iy + 8 * p) { row[c] = false; hit = true; v.score += INV_ROWS[r][2]; v.booms.push({ x: ix, y: iy, t: 0.3 }); } }));
    if (!hit && v.ufo && Math.abs(v.pb.x - (v.ufo.x + 8 * p)) < 8 * p && Math.abs(v.pb.y - (top + 3 * p)) < 5 * p) { hit = true; v.score += 150; v.booms.push({ x: v.ufo.x, y: top, t: 0.6, big: 1 }); v.ufo = null; }
    if (!hit) for (const sh of v.shields) { const sx = x0 + sh.x, sy = ground - S * 0.17; for (let i = sh.cells.length - 1; i >= 0; i--) { const q = sh.cells[i]; if (Math.abs(sx + q[0] * p * 1.2 - v.pb.x) < p * 2 && Math.abs(sy + q[1] * p * 1.2 - v.pb.y) < p * 2) { sh.cells.splice(i, 1); hit = true; } } if (hit) break; }
    if (hit || v.pb.y < top) v.pb = null; }
  // 폭탄
  v.bombT -= dt; if (v.bombT <= 0) { v.bombT = 0.35 + rnd() * 0.9; const cs = []; for (let c = 0; c < 10; c++) for (let r = 4; r >= 0; r--) if (v.alive[r][c]) { cs.push([c, r]); break; } const q = cs[(rnd() * cs.length) | 0]; if (q) v.bombs.push({ x: invX(q[0]) + 6 * p, y: invY(q[1]) + 8 * p }); }
  for (let i = v.bombs.length - 1; i >= 0; i--) { const b = v.bombs[i]; b.y += S * 0.35 * dt; let gone = b.y > ground;
    for (const sh of v.shields) { const sx = x0 + sh.x, sy = ground - S * 0.17; for (let j = sh.cells.length - 1; j >= 0; j--) { const q = sh.cells[j]; if (Math.abs(sx + q[0] * p * 1.2 - b.x) < p * 1.8 && Math.abs(sy + q[1] * p * 1.2 - b.y) < p * 1.8) { sh.cells.splice(j, 1); gone = true; } } }
    if (!gone && v.dead <= 0 && Math.abs(b.x - (x0 + v.px * PW)) < 6 * p && b.y > ground - 8 * p) { gone = true; v.lives--; v.dead = 1.8; v.booms.push({ x: x0 + v.px * PW - 6 * p, y: ground - 8 * p, t: 1.2, big: 1 }); v.bombs.length = 0; break; }
    if (gone) v.bombs.splice(i, 1); }
  v.ufoT -= dt; if (!v.ufo && v.ufoT <= 0) { v.ufo = { x: x0 - 16 * p }; v.ufoT = 14 + rnd() * 10; } if (v.ufo) { v.ufo.x += S * 0.18 * dt; if (v.ufo.x > x0 + PW) v.ufo = null; }
  v.msg = Math.max(0, v.msg - dt);
  // 그리기
  g.fillStyle = 'rgb(3,2,12)'; g.fillRect(0, 0, W, WH);
  g.fillStyle = 'rgba(200,210,255,.5)'; for (let i = 0; i < 90; i++) { const f = fract(Math.sin(i * 31.7) * 999); g.fillRect(f * W, fract(f * 17.1) * WH, S * 0.003, S * 0.003); }
  g.globalCompositeOperation = 'lighter';
  ptext(g, 'SCORE', x0, refM.y + S * 0.04, pt, '#ffffff'); ptext(g, pad(v.score, 5), x0, refM.y + S * 0.04 + 7 * pt, pt, '#7dff6a');
  ptext(g, 'HI-SCORE', x0 + PW / 2, refM.y + S * 0.04, pt, '#ffffff', 'c'); ptext(g, pad(Math.max(v.hi, v.score), 5), x0 + PW / 2, refM.y + S * 0.04 + 7 * pt, pt, '#ff5adc', 'c');
  ptext(g, 'WAVE ' + v.wave, x0 + PW, refM.y + S * 0.04, pt, '#4ff0ff', 'r');
  v.alive.forEach((row, r) => row.forEach((a, c) => { if (!a) return; const sp = SPR[INV_ROWS[r][0]][v.frame], off = (12 - sp[0].length) / 2 * p; bmp(g, sp, invX(c) + off, invY(r), p, INV_ROWS[r][1]); }));
  if (v.ufo) bmp(g, SPR.ufo, v.ufo.x, top, p, '#ff4040');
  for (const sh of v.shields) { const sx = x0 + sh.x, sy = ground - S * 0.17; g.fillStyle = '#3fff70'; for (const q of sh.cells) g.fillRect(sx + q[0] * p * 1.2 - p * 0.6, sy + q[1] * p * 1.2 - p * 0.6, p * 1.2, p * 1.2); }
  if (v.dead <= 0) bmp(g, SPR.ship, x0 + v.px * PW - 6.5 * p, ground - 8 * p, p, '#7dff6a');
  if (v.pb) { g.fillStyle = '#ffffff'; g.fillRect(v.pb.x - p * 0.5, v.pb.y, p, p * 4); }
  g.fillStyle = '#ffffff'; for (const b of v.bombs) for (let k = 0; k < 4; k++) g.fillRect(b.x + ((k + ((t * 12) | 0)) % 2 ? p : -p) * 0.5, b.y + k * p, p, p);
  for (let i = v.booms.length - 1; i >= 0; i--) { const b = v.booms[i]; b.t -= dt; if (b.t <= 0) { v.booms.splice(i, 1); continue; } bmp(g, SPR.boom, b.x, b.y, p * (b.big ? 1.3 : 1), b.big ? '#ffcc40' : '#ffffff'); }
  g.fillStyle = '#3fff70'; g.fillRect(x0, ground + p * 2, PW, p * 0.6);
  for (let i = 0; i < v.lives; i++) bmp(g, SPR.ship, x0 + i * 16 * p, ground + p * 5, p * 0.7, '#7dff6a');
  if (v.msg > 0 || (v.dead > 0 && v.lives <= 0)) ptext(g, v.lives <= 0 ? 'GAME OVER' : 'WAVE ' + v.wave, x0 + PW / 2, top + S * 0.3, pt * 1.4, '#ffffff', 'c');
  else if (Math.floor(t * 1.5) % 2) ptext(g, 'INSERT COIN', x0 + PW, ground + p * 4, pt, '#ffcc40', 'r');
  g.globalCompositeOperation = 'source-over';
}

/* --- 2. 팩 미로 --- */
let PM = null;
function pmInit(keepScore) {
  const NX = 15, NY = 8, edges = new Map(), key = (a, b) => a < b ? a + ',' + b : b + ',' + a, id = (i, j) => j * NX + i;
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { if (i < NX - 1) edges.set(key(id(i, j), id(i + 1, j)), 1); if (j < NY - 1) edges.set(key(id(i, j), id(i, j + 1)), 1); }
  const nb = n => { const i = n % NX, j = (n / NX) | 0, r = []; for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = i + di, b = j + dj; if (a >= 0 && a < NX && b >= 0 && b < NY && edges.get(key(n, id(a, b)))) r.push(id(a, b)); } return r; };
  const connected = () => { const seen = new Set([0]), q = [0]; while (q.length) for (const m of nb(q.pop())) if (!seen.has(m)) { seen.add(m); q.push(m); } return seen.size === NX * NY; };
  const ks = [...edges.keys()]; let seed = 7 + ((PM && PM.level) || 0) * 13;
  for (let k = ks.length - 1; k > 0; k--) { seed = (seed * 16807) % 2147483647; const r = seed % (k + 1); [ks[k], ks[r]] = [ks[r], ks[k]]; }
  let removed = 0;
  for (const e of ks) { if (removed > ks.length * 0.3) break; const [a, b] = e.split(',').map(Number); if (nb(a).length <= 2 || nb(b).length <= 2) continue; edges.set(e, 0); if (connected()) removed++; else edges.set(e, 1); }
  const dots = new Map(); for (const [e, on] of edges) if (on) dots.set(e, 1);
  const nd = new Uint8Array(NX * NY).fill(1), power = new Set([id(0, 0), id(NX - 1, 0), id(0, NY - 1), id(NX - 1, NY - 1)]);
  const old = PM;
  PM = { NX, NY, edges, key, id, nb, dots, nd, power, level: old ? (keepScore ? old.level + 1 : 0) : 0, score: keepScore && old ? old.score : 0, hi: old ? Math.max(old.hi, old.score) : 12340, lives: keepScore && old ? old.lives : 3, fright: 0, flash: 0, dying: 0, ready: 2 };
  pmReset();
}
function pmReset() {
  const v = PM, mid = v.id(7, 6);
  v.pac = { a: mid, b: mid, u: 1, sp: 4.2, dir: [1, 0] };
  v.ghosts = [['#ff3030', v.id(6, 2)], ['#ffa0ff', v.id(8, 2)], ['#30ffff', v.id(6, 3)], ['#ffb040', v.id(8, 3)]].map((q, i) => ({ col: q[0], a: q[1], b: q[1], u: 1, sp: 3.6, eaten: 0, home: q[1], wait: i * 1.5 }));
}
function pmBfs(v, from, goal) { const prev = new Map([[from, -1]]), q = [from]; while (q.length) { const n = q.shift(); if (goal(n)) { let c = n; while (prev.get(c) !== from && prev.get(c) !== -1) c = prev.get(c); return c === from ? -1 : c; } for (const m of v.nb(n)) if (!prev.has(m)) { prev.set(m, n); q.push(m); } } return -1; }
function scenePac(g, t) {
  const S = H, dt = dtOf('pac', t); if (!PM) pmInit(false); const v = PM;
  const d = Math.min(Math.min(refM.w * 0.86, S * 1.62) / (v.NX - 1), S * 0.6 / (v.NY - 1)), PW = d * (v.NX - 1), PH = d * (v.NY - 1), x0 = refM.x + (refM.w - PW) / 2, y0 = refM.y + S * 0.25 + (S * 0.68 - PH) / 2;
  const nx = n => x0 + (n % v.NX) * d, ny = n => y0 + ((n / v.NX) | 0) * d;
  const pos = e => [lerp(nx(e.a), nx(e.b), e.u), lerp(ny(e.a), ny(e.b), e.u)];
  // 진행
  v.ready = Math.max(0, v.ready - dt);
  if (v.flash > 0) { v.flash -= dt; if (v.flash <= 0) pmInit(true); }
  else if (v.dying > 0) { v.dying -= dt; if (v.dying <= 0) { if (v.lives <= 0) pmInit(false); else pmReset(); v.ready = 1.5; } }
  else if (v.ready <= 0) {
    v.fright = Math.max(0, v.fright - dt);
    const pc = v.pac; pc.u += pc.sp * dt;
    if (pc.u >= 1) { pc.u = 0; const at = pc.b; pc.a = at;
      if (v.nd[at]) { v.nd[at] = 0; v.score += 10; if (v.power.has(at)) { v.power.delete(at); v.fright = 7; v.score += 40; v.chain = 200; } }
      const danger = new Set(); if (v.fright <= 1) for (const gh of v.ghosts) if (!gh.eaten && gh.wait <= 0) { danger.add(gh.b); if (gh.u < 0.6) danger.add(gh.a); }
      const opts = v.nb(at).filter(m => !danger.has(m));
      let nxt = -1;
      if (v.fright > 1.5) { const gs = new Set(v.ghosts.filter(gh => !gh.eaten).map(gh => gh.b)); nxt = pmBfs(v, at, n => gs.has(n)); }
      if (nxt < 0 || !v.nb(at).includes(nxt)) { const direct = opts.filter(m => v.dots.get(v.key(at, m))); if (direct.length) nxt = direct[(rnd() * direct.length) | 0]; }
      if (nxt < 0) { nxt = pmBfs(v, at, n => v.nb(n).some(m => v.dots.get(v.key(n, m)))); if (danger.has(nxt)) nxt = -1; }
      if (nxt < 0) nxt = opts.length ? opts[(rnd() * opts.length) | 0] : v.nb(at)[0];
      pc.b = nxt; const e = v.key(at, nxt); if (v.dots.get(e)) { v.dots.set(e, 0); v.score += 20; }
      pc.dir = [Math.sign(nx(nxt) - nx(at)), Math.sign(ny(nxt) - ny(at))];
      let left = 0; for (const on of v.dots.values()) left += on; if (!left) v.flash = 2; }
    const pp = pos(pc);
    for (const gh of v.ghosts) {
      if (gh.wait > 0) { gh.wait -= dt; continue; }
      const sp = gh.eaten ? 9 : v.fright > 0 ? 2.2 : gh.sp + v.level * 0.2; gh.u += sp * dt;
      if (gh.u >= 1) { gh.u = 0; gh.a = gh.b; if (gh.eaten && gh.a === gh.home) gh.eaten = 0;
        const ns = v.nb(gh.a), back = gh.prev; let nxt;
        if (gh.eaten) nxt = pmBfs(v, gh.a, n => n === gh.home);
        else if (v.fright > 0 || rnd() < 0.25) { const c = ns.filter(m => m !== back); nxt = (c.length ? c : ns)[(rnd() * (c.length || ns.length)) | 0]; }
        else nxt = pmBfs(v, gh.a, n => n === pc.b);
        if (nxt < 0 || nxt === undefined) nxt = ns[0]; gh.prev = gh.a; gh.b = nxt; }
      const gp = pos(gh);
      if (Math.hypot(gp[0] - pp[0], gp[1] - pp[1]) < d * 0.45 && !gh.eaten) { if (v.fright > 0) { gh.eaten = 1; v.score += v.chain || 200; v.chain = (v.chain || 200) * 2; } else { v.dying = 1.6; v.lives--; } }
    }
  }
  // 미로
  g.fillStyle = 'rgb(0,0,6)'; g.fillRect(0, 0, W, WH);
  const flashOn = v.flash > 0 && Math.floor(v.flash * 6) % 2, wall = flashOn ? '#ffffff' : '#2846ff', wallIn = 'rgb(6,8,40)', m = d * 0.27, b = d * 0.06, pad0 = d * 0.6;
  const corr = (hw, col) => { g.fillStyle = col; for (const [e, on] of v.edges) { if (!on) continue; const [a, c] = e.split(',').map(Number); const xa = Math.min(nx(a), nx(c)), xb = Math.max(nx(a), nx(c)), ya = Math.min(ny(a), ny(c)), yb = Math.max(ny(a), ny(c)); g.fillRect(xa - hw, ya - hw, xb - xa + hw * 2, yb - ya + hw * 2); } };
  g.fillStyle = wall; g.fillRect(x0 - pad0, y0 - pad0, PW + pad0 * 2, PH + pad0 * 2);
  g.fillStyle = wallIn; g.fillRect(x0 - pad0 + b, y0 - pad0 + b, PW + (pad0 - b) * 2, PH + (pad0 - b) * 2);
  corr(m + b, wall); corr(m, 'rgb(0,0,6)');
  g.globalCompositeOperation = 'lighter';
  // 점
  g.fillStyle = '#ffd8b0';
  for (const [e, on] of v.dots) { if (!on) continue; const [a, c] = e.split(',').map(Number); g.fillRect(lerp(nx(a), nx(c), 0.5) - d * 0.04, lerp(ny(a), ny(c), 0.5) - d * 0.04, d * 0.08, d * 0.08); }
  for (let n = 0; n < v.nd.length; n++) if (v.nd[n]) { if (v.power.has(n)) { if (Math.floor(t * 4) % 2) { g.beginPath(); g.arc(nx(n), ny(n), d * 0.17, 0, R2); g.fill(); } } else g.fillRect(nx(n) - d * 0.04, ny(n) - d * 0.04, d * 0.08, d * 0.08); }
  // 팩
  { const [px, py] = pos(v.pac), r = d * 0.36, dir = v.pac.dir, ang = Math.atan2(dir[1], dir[0]);
    let mouth = (0.05 + 0.22 * Math.abs(Math.sin(t * 14))) * Math.PI; if (v.dying > 0) mouth = Math.PI * (1 - v.dying / 1.6) * 0.98 + 0.05;
    g.fillStyle = '#ffe820'; g.beginPath(); g.moveTo(px, py); g.arc(px, py, r * (v.dying > 0 ? 0.3 + 0.7 * v.dying / 1.6 : 1), ang + mouth, ang + R2 - mouth); g.closePath(); g.fill(); }
  // 유령
  if (v.dying <= 0) for (const gh of v.ghosts) { const [gx, gy] = pos(gh), r = d * 0.36, fr = v.fright > 0 && !gh.eaten, blink = fr && v.fright < 2 && Math.floor(t * 6) % 2;
    if (!gh.eaten) { g.fillStyle = fr ? (blink ? '#ffffff' : '#2030ff') : gh.col; g.beginPath(); g.arc(gx, gy - r * 0.15, r, Math.PI, 0); g.lineTo(gx + r, gy + r * 0.8);
      for (let k = 0; k < 4; k++) { const xx = gx + r - (k + 0.5) * r / 2, wv = Math.sin(t * 16 + k) > 0 ? 0.55 : 0.85; g.lineTo(xx, gy + r * wv); g.lineTo(gx + r - (k + 1) * r / 2, gy + r * 0.8); } g.closePath(); g.fill(); }
    const dx = Math.sign(nx(gh.b) - nx(gh.a)), dy = Math.sign(ny(gh.b) - ny(gh.a));
    if (!fr) for (const s of [-1, 1]) { g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(gx + s * r * 0.38, gy - r * 0.25, r * 0.26, r * 0.32, 0, 0, R2); g.fill(); g.fillStyle = '#1030ff'; g.beginPath(); g.arc(gx + s * r * 0.38 + dx * r * 0.12, gy - r * 0.25 + dy * r * 0.14, r * 0.13, 0, R2); g.fill(); }
    else { g.fillStyle = '#ffc0a0'; g.fillRect(gx - r * 0.4, gy - r * 0.35, r * 0.18, r * 0.18); g.fillRect(gx + r * 0.22, gy - r * 0.35, r * 0.18, r * 0.18); } }
  const p = S * 0.012;
  ptext(g, '1UP', x0, refM.y + S * 0.03, p, '#ffffff'); ptext(g, pad(v.score, 6), x0, refM.y + S * 0.03 + 7 * p, p, '#ffe820');
  ptext(g, 'HIGH SCORE', x0 + PW / 2, refM.y + S * 0.03, p, '#ffffff', 'c'); ptext(g, pad(Math.max(v.hi, v.score), 6), x0 + PW / 2, refM.y + S * 0.03 + 7 * p, p, '#ff5adc', 'c');
  for (let i = 0; i < v.lives; i++) { const lx = x0 + PW - i * d * 0.9 - d * 0.3, ly = refM.y + S * 0.08; g.fillStyle = '#ffe820'; g.beginPath(); g.moveTo(lx, ly); g.arc(lx, ly, d * 0.25, Math.PI + 0.7, Math.PI + R2 - 0.7); g.closePath(); g.fill(); }
  if (v.ready > 0) ptext(g, v.lives <= 0 ? 'GAME OVER' : 'READY!', x0 + PW / 2, ny(v.id(7, 4)) - 2.5 * p, p, '#ffe820', 'c');
  g.globalCompositeOperation = 'source-over';
}

/* --- 3. 아웃런 --- */
function palm(g, x, y, s, t) {
  g.strokeStyle = 'rgb(60,10,70)'; g.lineWidth = s * 0.07; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + s * 0.18, y - s * 0.5, x + s * 0.08, y - s); g.stroke();
  g.fillStyle = 'rgb(20,0,40)'; const tx = x + s * 0.08, ty = y - s;
  for (let k = 0; k < 7; k++) { const a = -Math.PI / 2 + (k - 3) * 0.5 + Math.sin(t * 1.5 + k) * 0.05, ex = tx + Math.cos(a) * s * 0.55, ey = ty + Math.sin(a) * s * 0.3 + s * 0.22 * Math.abs(k - 3) / 3;
    g.beginPath(); g.moveTo(tx, ty); g.quadraticCurveTo((tx + ex) / 2, ty - s * 0.18, ex, ey + s * 0.08); g.quadraticCurveTo((tx + ex) / 2, ty - s * 0.05, tx, ty + s * 0.03); g.fill(); }
}
function sceneOutrun(g, t) {
  const S = H, hz = refM.y + refM.h * 0.56, cx0 = refM.x + refM.w * 0.5, bot = WH;
  const curve = Math.sin(t * 0.13) + 0.6 * Math.sin(t * 0.071 + 1), speed = 1, travel = t * 2.4 * speed;
  // 하늘
  let gr = g.createLinearGradient(0, 0, 0, hz); gr.addColorStop(0, 'rgb(12,2,40)'); gr.addColorStop(0.5, 'rgb(70,10,110)'); gr.addColorStop(0.85, 'rgb(220,40,140)'); gr.addColorStop(1, 'rgb(255,140,90)'); g.fillStyle = gr; g.fillRect(0, 0, W, hz);
  g.fillStyle = 'rgba(255,255,255,.7)'; for (let i = 0; i < 110; i++) { const f = fract(Math.sin(i * 51.3) * 999); if (fract(f * 7.7) * hz > hz * 0.55) continue; g.fillRect(f * W, fract(f * 7.7) * hz, S * 0.003, S * 0.003); }
  // 태양
  { const sx = cx0 - curve * S * 0.25, sy = hz - S * 0.1, R = S * 0.24; g.globalCompositeOperation = 'lighter'; rg(g, sx, sy, R * 1.8, [[0, 'rgba(255,120,80,.45)'], [1, 'rgba(0,0,0,0)']]); g.globalCompositeOperation = 'source-over';
    const sg = g.createLinearGradient(0, sy - R, 0, sy + R); sg.addColorStop(0, 'rgb(255,240,120)'); sg.addColorStop(0.55, 'rgb(255,120,90)'); sg.addColorStop(1, 'rgb(255,40,150)'); g.fillStyle = sg; g.beginPath(); g.arc(sx, sy, R, 0, R2); g.fill();
    g.fillStyle = 'rgb(170,30,130)'; for (let k = 0; k < 7; k++) { const yy = sy + R * (0.05 + k * 0.14) + mod(t * S * 0.02, R * 0.14), hh = R * (0.015 + k * 0.012); g.fillRect(sx - R, yy, R * 2, hh); } }
  // 산
  const mtn = (seed, hgt, col, edge, par) => { g.fillStyle = col; g.strokeStyle = edge; g.lineWidth = S * 0.003; g.beginPath(); g.moveTo(0, hz);
    for (let x = 0; x <= W + 10; x += S * 0.02) { const u = (x + curve * S * par) / S, y = hz - hgt * Math.abs(Math.sin(u * 2.1 + seed) * 0.6 + Math.sin(u * 5.3 + seed * 2) * 0.3 + Math.sin(u * 11 + seed) * 0.1); g.lineTo(x, y); }
    g.lineTo(W, hz); g.closePath(); g.fill(); g.stroke(); };
  mtn(1.2, S * 0.2, 'rgb(40,8,70)', 'rgba(255,80,220,.7)', 0.4); mtn(3.4, S * 0.11, 'rgb(22,4,44)', 'rgba(80,220,255,.7)', 0.8);
  // 땅
  g.fillStyle = 'rgb(16,2,30)'; g.fillRect(0, hz, W, bot - hz);
  const N = 60, cam = S * 0.5, proj = z => hz + cam / z, roadX = z => cx0 + curve * S * 1.2 / (z * z + 0.6) - curve * S * 0.15, RW = S * 1.25;
  // 격자(가로선)
  g.strokeStyle = 'rgba(255,60,220,.75)'; g.lineWidth = S * 0.003; g.beginPath();
  for (let k = 0; k < 26; k++) { const z = 0.5 + ((k - fract(travel)) * 0.7) ** 1.0; if (z < 0.5) continue; const y = proj(z); if (y < hz + 1) continue; g.moveTo(0, y); g.lineTo(W, y); }
  for (let k = -14; k <= 14; k++) { g.moveTo(roadX(40) + k * S * 0.02, hz); g.lineTo(roadX(0.55) + k * S * 0.45, bot); } g.stroke();
  // 도로(뒤에서 앞으로)
  for (let i = N; i > 0; i--) { const z1 = 0.55 + i * 0.35, z0 = 0.55 + (i - 1) * 0.35, y1 = proj(z1), y0 = Math.min(bot, proj(z0)), x1 = roadX(z1), x0 = roadX(z0), w1 = RW / z1, w0 = RW / z0, ph = Math.floor(z0 * 1.4 + travel * 1.4) % 2;
    g.fillStyle = ph ? 'rgb(44,30,60)' : 'rgb(36,24,52)'; g.beginPath(); g.moveTo(x1 - w1, y1); g.lineTo(x1 + w1, y1); g.lineTo(x0 + w0, y0); g.lineTo(x0 - w0, y0); g.fill();
    g.fillStyle = ph ? '#ffffff' : '#ff2050'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(x1 + s * w1, y1); g.lineTo(x1 + s * w1 * 1.1, y1); g.lineTo(x0 + s * w0 * 1.1, y0); g.lineTo(x0 + s * w0, y0); g.fill(); }
    if (ph) { g.fillStyle = 'rgba(255,240,200,.9)'; g.beginPath(); g.moveTo(x1 - w1 * 0.03, y1); g.lineTo(x1 + w1 * 0.03, y1); g.lineTo(x0 + w0 * 0.03, y0); g.lineTo(x0 - w0 * 0.03, y0); g.fill(); } }
  // 야자수
  const items = []; for (let k = 0; k < 12; k++) { const z = 0.6 + mod(k * 1.8 - travel * 1.2, 21.6); for (const s of [-1, 1]) items.push([z, s, k]); }
  items.sort((a, b) => b[0] - a[0]);
  for (const [z, s, k] of items) { const y = proj(z), x = roadX(z) + s * RW / z * (1.5 + (k % 3) * 0.25), sz = S * 1.3 / z; if (y > bot + sz) continue; palm(g, x, y, sz, t + k); }
  // 앞차
  for (let k = 0; k < 2; k++) { const z = 2.2 + mod(k * 9 - t * 0.9, 18), y = proj(z), x = roadX(z) + (k ? 0.45 : -0.45) * RW / z, s = S * 0.42 / z;
    g.fillStyle = 'rgb(40,200,255)'; g.fillRect(x - s * 0.5, y - s * 0.45, s, s * 0.35); g.fillStyle = 'rgb(20,60,120)'; g.fillRect(x - s * 0.35, y - s * 0.62, s * 0.7, s * 0.18); g.fillStyle = '#ff2030'; g.fillRect(x - s * 0.48, y - s * 0.32, s * 0.18, s * 0.08); g.fillRect(x + s * 0.3, y - s * 0.32, s * 0.18, s * 0.08); }
  // 내 차
  { const s = S * 0.32, x = cx0 + Math.sin(t * 0.13) * S * 0.05, y = bot - S * 0.06 + Math.sin(t * 17) * S * 0.002, lean = -curve * s * 0.05;
    g.fillStyle = 'rgb(10,0,10)'; g.fillRect(x - s * 0.52, y - s * 0.16, s * 0.2, s * 0.17); g.fillRect(x + s * 0.32, y - s * 0.16, s * 0.2, s * 0.17);
    g.fillStyle = 'rgb(220,20,50)'; g.beginPath(); g.moveTo(x - s * 0.55, y - s * 0.12); g.lineTo(x + s * 0.55, y - s * 0.12); g.lineTo(x + s * 0.5 + lean, y - s * 0.34); g.lineTo(x - s * 0.5 + lean, y - s * 0.34); g.fill();
    g.fillStyle = 'rgb(150,10,40)'; g.beginPath(); g.moveTo(x - s * 0.36 + lean, y - s * 0.34); g.lineTo(x + s * 0.36 + lean, y - s * 0.34); g.lineTo(x + s * 0.26 + lean * 1.5, y - s * 0.5); g.lineTo(x - s * 0.26 + lean * 1.5, y - s * 0.5); g.fill();
    g.fillStyle = 'rgb(40,180,255)'; g.fillRect(x - s * 0.22 + lean * 1.5, y - s * 0.47, s * 0.44, s * 0.09);
    g.fillStyle = 'rgb(20,0,20)'; g.fillRect(x - s * 0.5 + lean, y - s * 0.27, s + 0 , s * 0.07);
    g.globalCompositeOperation = 'lighter'; for (const sg of [-1, 1]) { g.fillStyle = 'rgb(255,40,60)'; g.fillRect(x + sg * s * 0.42 - s * 0.08 + lean, y - s * 0.27, s * 0.16, s * 0.06); rg(g, x + sg * s * 0.42 + lean, y - s * 0.24, s * 0.22, [[0, 'rgba(255,40,60,.45)'], [1, 'rgba(0,0,0,0)']]); }
    g.globalCompositeOperation = 'source-over'; }
  const p = S * 0.012; g.globalCompositeOperation = 'lighter';
  ptext(g, 'TIME', refM.x + refM.w / 2, refM.y + S * 0.05, p, '#ffe820', 'c'); ptext(g, pad(99 - (t % 100), 2), refM.x + refM.w / 2, refM.y + S * 0.05 + 7 * p, p * 1.3, '#ffffff', 'c');
  ptext(g, 'SPEED', refM.x + refM.w * 0.82, refM.y + S * 0.05, p, '#ff5adc', 'c'); ptext(g, pad(278 + Math.sin(t * 0.7) * 14, 3) + 'KM', refM.x + refM.w * 0.82, refM.y + S * 0.05 + 7 * p, p, '#4ff0ff', 'c');
  g.globalCompositeOperation = 'source-over';
}

const SCN = [sceneInvaders, scenePac, sceneOutrun];
const TINT = [[120, 255, 140], [255, 225, 90], [255, 90, 210]];
const SCN_NAME = ['INVADERS', 'PAC-MAZE', 'OUTRUN'];
const HUD = [
  () => ['score', IV ? pad(IV.score, 5) : '00000'],
  () => ['score', PM ? pad(PM.score, 6) : '000000'],
  t => ['speed', (278 + Math.sin(t * 0.7) * 14 | 0) + ' km/h'],
];
const RAIN0 = 0.06;
const CODE = `# [arcade]  insert coin -> autopilot
FPS, LIVES   = 30, 3
SCORE        = {"squid": 30, "crab": 20, "octo": 10, "ufo": 150}

def step_invaders(g, dt):
    g.timer -= dt
    if g.timer <= 0:
        g.timer = 0.06 + 0.55 * g.alive / 50    # fewer = faster
        g.x += g.dir * 4
        if hits_wall(g): g.dir, g.y = -g.dir, g.y + 1

def pac_ai(node):
    if danger(node.next):  return flee(node)
    return bfs(node, has_dot)                    # nearest dot wins

def road(z):
    return CENTER + curve / (z * z + 0.6)        # outrun projection

# GAME OVER is just another loop
`;
