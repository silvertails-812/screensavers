#version 330 core
// 새벽 안개 낀 소나무 계곡 — 레이마칭 지형 + 절차적 소나무 + 대기 산란
uniform vec2 R; uniform float T; uniform float Q;
out vec4 o;

const vec3 SUN = normalize(vec3(-0.34, 0.15, 0.93));
const float WATER = 0.0;

float hash(vec2 p){ p = fract(p * vec2(.1031, .1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
float hash13(vec3 p){ p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
float noise3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(mix(hash13(i), hash13(i + vec3(1,0,0)), f.x), mix(hash13(i + vec3(0,1,0)), hash13(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(hash13(i + vec3(0,0,1)), hash13(i + vec3(1,0,1)), f.x), mix(hash13(i + vec3(0,1,1)), hash13(i + vec3(1,1,1)), f.x), f.y), f.z); }
float fbm(vec2 p, int n){ float a = 0., b = .5; for (int i = 0; i < n; i++){ a += b * noise(p); p = p * 2.02 + vec2(11.3, 7.7); b *= .5; } return a; }
float ridge(vec2 p, int n){ float a = 0., b = .5; for (int i = 0; i < n; i++){ float v = 1. - abs(noise(p) * 2. - 1.); a += b * v * v; p = p * 2.03 + vec2(17., 9.); b *= .5; } return a; }

float valleyX(float z){ return -26. * sin(z * .008) - 12. * sin(z * .019 + 1.3); }
float H(vec2 p, int oct){
  float vx = abs(p.x - valleyX(p.y));
  float v = smoothstep(16., 110., vx);
  float mtn = 120. * ridge(p * .0036, oct) * (v * v) ;
  float rolling = 9. * fbm(p * .018, oct) + 3. * fbm(p * .07, 2);
  float floorH = -9. + 5. * fbm(p * .03, 3) - 6. * smoothstep(40., 0., vx) ;
  return mix(floorH, rolling + mtn - 4., smoothstep(2., 38., vx)) ;
}
float Hcheap(vec2 p){ return H(p, 3); }

// ── 소나무 ──
const float CELL = 6.5;
vec3 gq; float gid; // 마지막으로 가장 가까웠던 나무의 지역 좌표
float treeDensity(vec2 p){ return smoothstep(.30, .55, fbm(p * .012 + 3.1, 3)); }
float trees(vec3 p){
  vec2 c0 = floor(p.xz / CELL); vec2 f = fract(p.xz / CELL);
  float best = 1e9;
  for (int j = 0; j < 2; j++) for (int i = 0; i < 2; i++){
    vec2 c = c0 + vec2(float(i) - (f.x < .5 ? 1. : 0.), float(j) - (f.y < .5 ? 1. : 0.));
    vec2 pos = (c + .18 + .64 * vec2(hash(c + 7.1), hash(c + 3.3))) * CELL;
    float dens = treeDensity(pos);
    if (hash(c + 91.) > dens * .98 + .02) continue;
    float gy = Hcheap(pos);
    if (gy < 1.4 || gy > 92.) continue;
    float s = .62 + .85 * hash(c + 11.5) * hash(c + 5.5) + .25 * hash(c + 2.);
    float Ht = 12. * s, Rb = 2.7 * s;
    vec3 q = p - vec3(pos.x, gy - .6, pos.y);
    float y = clamp(q.y / Ht, 0., 1.);
    float tier = fract(q.y * .62 / s + hash(c) * 3.);
    float r = Rb * (1. - y) * (.50 + .50 * tier) * (1. - .30 * y);
    float d = max(length(q.xz) - r, max(-q.y, q.y - Ht)) * .55;
    if (d < best){ best = d; gq = q; gid = hash(c + 21.); }
  }
  return best;
}

float map(vec3 p, float t, out float kind){
  float h = H(p.xz, 4);
  float dT = (p.y - h) * .55;
  float dt = 1e9; kind = 0.;
  if (t < 240. && p.y < h + 15.){ dt = trees(p); }
  if (dt < dT){ kind = 1.; return dt; }
  return dT;
}

vec3 sky(vec3 rd, float sunAmt){
  float sd = max(dot(rd, SUN), 0.);
  float up = max(rd.y, 0.);
  vec3 horizon = vec3(1.0, .60, .36), mid = vec3(.55, .66, .86), zen = vec3(.14, .28, .62);
  vec3 c = mix(horizon, mid, smoothstep(0., .22, up)); c = mix(c, zen, smoothstep(.12, .85, up));
  c += vec3(1., .55, .25) * pow(sd, 6.) * .8 + vec3(1., .75, .5) * pow(sd, 40.) * 1.4;
  c += sunAmt * vec3(1., .85, .6) * smoothstep(.9994, .9999, sd) * 24.;
  if (rd.y > .01){ // 구름
    float tt = 2400. / rd.y; vec2 cp = rd.xz * tt * .0009 + vec2(T * .004, 0.);
    float dn = smoothstep(.45, .85, fbm(cp * 1.4, 5)) * smoothstep(.0, .25, rd.y);
    float lit = .55 + .55 * pow(sd, 3.) + .25 * fbm(cp * 4., 3);
    vec3 cc = mix(vec3(.62, .52, .6), vec3(1.0, .72, .5), clamp(lit, 0., 1.)) * (.8 + .6 * pow(sd, 4.));
    c = mix(c, cc, dn * .85);
  }
  return c;
}

vec3 normalT(vec2 p, float e){
  float hx = H(p + vec2(e, 0.), 5) - H(p - vec2(e, 0.), 5), hz = H(p + vec2(0., e), 5) - H(p - vec2(0., e), 5);
  return normalize(vec3(-hx, 2. * e, -hz));
}
float softShadow(vec3 p, vec3 l){
  float res = 1., t = 1.2;
  for (int i = 0; i < 22; i++){ vec3 q = p + l * t; float d = (q.y - H(q.xz, 3)); res = min(res, 7. * d / t); t += clamp(d * .8, .9, 14.); if (res < .02 || t > 160.) break; }
  return clamp(res, 0., 1.);
}

vec3 shade(vec3 ro, vec3 rd, float t, float kind, out float fogDepth){
  vec3 p = ro + rd * t; vec3 col; fogDepth = t;
  if (kind > .5){ // 나무
    vec3 q = gq; vec3 n = normalize(vec3(q.x, .45, q.z) + (vec3(noise3(q * 3.), noise3(q * 3. + 9.), noise3(q * 3. + 21.)) - .5) * .9);
    float hgt = clamp(q.y / 13., 0., 1.);
    float nd = noise3(q * vec3(9., 14., 9.) + gid * 9.) * .6 + noise3(q * 28.) * .4; vec3 base = mix(vec3(.012, .035, .02), vec3(.07, .12, .045), nd * nd * 1.6) * (.7 + .7 * gid);
    base = mix(base, vec3(.12, .17, .05), .18 * hash(vec2(gid, 3.)));
    float dif = clamp(dot(n, SUN) * .9 + .1, 0., 1.), ao = mix(.18, 1., smoothstep(0., .5, hgt)) * (.65 + .35 * smoothstep(-1., 1., dot(normalize(vec3(q.x, 0., q.z)), vec3(0., 0., 1.)) * 0. + 1.));
    float sh = softShadow(p + n * .3, SUN);
    float back = pow(clamp(dot(rd, SUN), 0., 1.), 5.) * .55;           // 역광 투과
    vec3 sunC = vec3(1., .68, .42) * 3.0;
    col = base * (sunC * dif * sh + vec3(.12, .17, .28) * (.5 + .5 * n.y) * 1.2) * ao + base * vec3(1., .72, .4) * back * 2.5 * (.5 + sh);
  } else {
    vec3 n = normalT(p.xz, .5 + t * .0016);
    float slope = 1. - n.y, hgt = p.y;
    float nz = noise(p.xz * .8) * .6 + noise(p.xz * 3.1) * .4;
    vec3 grass = mix(vec3(.10, .16, .05), vec3(.20, .24, .09), nz);
    vec3 rock = mix(vec3(.28, .25, .23), vec3(.40, .36, .32), nz);
    vec3 forest = mix(vec3(.025, .06, .03), vec3(.05, .105, .05), nz);
    float fd = treeDensity(p.xz);
    vec3 alb = mix(grass, forest, fd * smoothstep(1.2, 4., hgt));
    alb = mix(alb, rock, smoothstep(.34, .6, slope + .004 * (hgt - 55.)));
    alb = mix(alb, vec3(.78, .8, .86), smoothstep(80., 105., hgt + 14. * nz) * smoothstep(.35, .15, slope));   // 만년설
    alb = mix(alb, vec3(.22, .2, .14), smoothstep(2.4, 0., hgt) * .9);                               // 물가 진흙
    float sh = softShadow(p + n * .2, SUN), dif = clamp(dot(n, SUN), 0., 1.);
    float tshade = 1. - .45 * fd * smoothstep(1.2, 4., hgt);
    col = alb * (vec3(1., .68, .42) * 3.0 * dif * sh * tshade + vec3(.16, .22, .34) * (.55 + .45 * n.y) * 1.4);
  }
  return col;
}

vec3 water(vec3 ro, vec3 rd, float t){
  vec3 p = ro + rd * t; vec2 w = p.xz;
  vec2 g = vec2(noise(w * .35 + T * vec2(.15, .08)), noise(w * .33 - T * vec2(.1, .13))) - .5;
  vec2 g2 = vec2(noise(w * 1.4 + T * vec2(-.3, .2)), noise(w * 1.3 + T * vec2(.25, .3))) - .5;
  vec3 n = normalize(vec3(g.x * .16 + g2.x * .05, 1., g.y * .16 + g2.y * .05));
  vec3 rr = reflect(rd, n); rr.y = abs(rr.y);
  float fres = .02 + .98 * pow(1. - clamp(dot(-rd, n), 0., 1.), 5.);
  vec3 refl = sky(rr, 1.);
  // 거울 반사: 지형(나무 제외)을 한 번 더 추적
  float tt = 2.; vec3 rp = p + vec3(0., .05, 0.); bool hit = false;
  for (int i = 0; i < 40; i++){ vec3 q = rp + rr * tt; float d = q.y - H(q.xz, 3); if (d < .6){ hit = true; break; } tt += max(d * .7, .6) * (1. + tt * .02); if (tt > 600.) break; }
  if (hit){ vec3 q = rp + rr * tt; vec3 nn = normalT(q.xz, 1.); float fd = treeDensity(q.xz);
    vec3 alb = mix(vec3(.12, .17, .06), vec3(.03, .07, .035), fd); float dif = clamp(dot(nn, SUN), 0., 1.);
    vec3 rc = alb * (vec3(1., .68, .42) * 2.6 * dif * .7 + vec3(.2, .26, .4));
    float fogR = 1. - exp(-tt * .0032); refl = mix(rc, mix(vec3(.62, .55, .6), vec3(1., .66, .42), pow(max(dot(rr, SUN), 0.), 4.)), fogR);
  }
  vec3 deep = vec3(.012, .04, .05) + vec3(.02, .045, .04) * (1. - clamp(rd.y * 3., 0., 1.));
  vec3 col = mix(deep, refl, fres);
  col += vec3(1., .7, .4) * pow(max(dot(reflect(rd, n), SUN), 0.), 400.) * 12.;
  return col;
}

vec3 aces(vec3 x){ return clamp((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), 0., 1.); }

void main(){
  vec2 uv = (gl_FragCoord.xy - .5 * R) / R.y;
  // 카메라: 계곡을 따라 천천히 전진
  float z = T * 3.2 + 40.; float cx = valleyX(z + 30.) * .85 + 7. * sin(T * .05);
  vec3 ro = vec3(cx, 0., z); ro.y = max(Hcheap(ro.xz), WATER) + 24. + 4. * sin(T * .037);
  float ahead = z + 140.; vec3 tgt = vec3(valleyX(ahead) * .55, ro.y - 16. + 3. * sin(T * .04), ahead);
  vec3 f = normalize(tgt - ro), r = normalize(cross(vec3(0, 1, 0), f)), u = cross(f, r);
  vec3 rd = normalize(f * 1.55 + r * uv.x + u * uv.y);
  vec3 col; float kind = 0., t = 0.; bool hitG = false; float tw = 1e9;
  if (rd.y < -.0005) tw = (WATER - ro.y) / rd.y;
  t = 1.; float lastD = 1e9;
  for (int i = 0; i < 130; i++){
    vec3 p = ro + rd * t; float k; float d = map(p, t, k);
    if (d < .0018 * t){ hitG = true; kind = k; break; }
    t += d; lastD = d; if (t > 1700. || t > tw) break;
  }
  float fogD;
  if (hitG && t < tw){ col = shade(ro, rd, t, kind, fogD); }
  else if (tw < 1e9 && tw < 1700.){ t = tw; col = water(ro, rd, tw); fogD = tw; }
  else { col = sky(rd, 1.); fogD = 2400.; t = 2400.; }
  if (!(hitG && t < tw) && !(tw < 1e9)) {}
  // 안개 (높이 + 거리) + 태양 방향 산란
  vec3 p = ro + rd * min(t, 2400.);
  float dens = .0016 * exp(-max(p.y, 0.) * .022) + .00012;
  float fogA = 1. - exp(-t * dens);
  float sd = max(dot(rd, SUN), 0.);
  vec3 fogC = mix(vec3(.46, .52, .68), vec3(1., .66, .40), pow(sd, 3.)) * (.8 + .5 * pow(sd, 8.));
  if (rd.y > .2) fogA *= .0;
  col = mix(col, fogC, clamp(fogA, 0., .97));
  // 태양 빛줄기
  float shaft = pow(sd, 5.) * (1. - exp(-min(t, 900.) * .0026)) * (.55 + .45 * fbm(uv * 3. + T * .02, 3));
  col += vec3(1., .62, .34) * shaft * .28;
  // 후처리
  col *= 1.05; col = aces(col * .95);
  float lum = dot(col, vec3(.299, .587, .114)); col = mix(vec3(lum), col, 1.08);
  col = pow(col, vec3(1. / 2.2));
  float vg = smoothstep(1.25, .35, length(uv * vec2(.9, 1.1))); col *= mix(.55, 1., vg);
  col += (hash(gl_FragCoord.xy + fract(T)) - .5) * .018;
  float fade = smoothstep(0., 2.5, T);
  o = vec4(col * fade, 1.);
}
