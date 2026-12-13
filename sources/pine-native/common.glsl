uniform vec2 R; uniform float T; uniform float Q; uniform float Fd;
out vec4 o;
float hash(vec2 p){ p = fract(p * vec2(.1031, .1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
vec3 hash33(vec3 p){ p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.xxy + p.yxx) * p.zyx); }
float hash13(vec3 p){ p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float noise3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(mix(hash13(i), hash13(i + vec3(1,0,0)), f.x), mix(hash13(i + vec3(0,1,0)), hash13(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(hash13(i + vec3(0,0,1)), hash13(i + vec3(1,0,1)), f.x), mix(hash13(i + vec3(0,1,1)), hash13(i + vec3(1,1,1)), f.x), f.y), f.z); }
float fbm3(vec3 p, int n){ float a = 0., b = .5; for (int i = 0; i < n; i++){ a += b * noise3(p); p = p * 2.03 + vec3(7.1, 3.3, 11.7); b *= .5; } return a; }

// ── 배경: 별 + 은하수 + 성운 (방향 d 로 조회; 렌즈로 휜 광선이 그대로 들어옴) ──
vec3 stars(vec3 d){
  vec3 c = vec3(0.);
  for (int L = 0; L < 3; L++){
    float sc = 55. + 70. * float(L) * float(L); vec3 p = d * sc, cell = floor(p), f = fract(p) - .5;
    vec3 h = hash33(cell + float(L) * 17.3);
    if (h.x > .72 - .1 * float(L)) {
      vec3 off = (hash33(cell + 5.1) - .5) * .7; float dd = length(f - off);
      float mag = pow(h.y, 10.) * 3.5 + .12; float size = .06 + .05 * h.y * h.y;
      vec3 tint = mix(vec3(1., .72, .5), vec3(.65, .78, 1.), h.z);
      c += tint * mag * exp(-dd * dd / (size * size) * 2.2) * (L == 0 ? 1.6 : 1.);
    }
  }
  return c;
}
vec3 backdrop(vec3 d){
  d = normalize(d); float a = T * .004; d.xz = mat2(cos(a), -sin(a), sin(a), cos(a)) * d.xz;
  vec3 n = normalize(vec3(.35, .8, .5)); float band = exp(-pow(dot(d, n) * 3.2, 2.));
  float cl = fbm3(d * 3.2 + 4., 5), dust = fbm3(d * 6. + 12., 4);
  vec3 neb = mix(vec3(.05, .07, .20), vec3(.35, .12, .28), cl) * band * (.4 + 1.5 * cl) * (1. - .75 * smoothstep(.45, .75, dust));
  neb += vec3(.5, .3, .15) * pow(band, 5.) * .25 * cl;
  neb += vec3(.12, .2, .45) * fbm3(d * 1.7 + 30., 4) * .25;
  return stars(d) * (.35 + band * 2.2) + neb * .22;
}

