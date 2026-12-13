#version 330 core
//COMMON
// 성운 속을 천천히 비행: 도메인 워핑 볼륨 구름 + 내부 항성이 밝히는 색 (허블 팔레트: 청록/적/황금)
const vec3 S0 = vec3(6., 2., 26.), S1 = vec3(-9., -3., 48.), S2 = vec3(2., 7., 70.);
float dens(vec3 p, out float hue){
  vec3 q = p * .05; vec3 w = vec3(noise3(q * 1.2 + T * .01), noise3(q * 1.2 + 7.), noise3(q * 1.2 + 13.)) - .5;
  q += w * 2.6; float d = fbm3(q * 2.1, 4); hue = smoothstep(.34, .66, fbm3(q * .30 + 20., 3));
  return smoothstep(.57, .80, d);
}
void main(){
  vec2 uv = (gl_FragCoord.xy - .5 * R) / R.y;
  float z = mod(T * 1.6, 240.); vec3 ro = vec3(2. * sin(T * .03), 1.4 * sin(T * .041), z);
  vec3 tgt = ro + vec3(sin(T * .023) * 4., sin(T * .031) * 2.5, 30.);
  vec3 f = normalize(tgt - ro), r = normalize(cross(vec3(0, 1, 0), f)), u = cross(f, r);
  vec3 rd = normalize(f * 1.3 + r * uv.x + u * uv.y);
  vec3 col = vec3(0.); float trans = 1.;
  const int N = 56; float dt = 2.4; float t = dt * hash(gl_FragCoord.xy + fract(T) * 7.);
  for (int i = 0; i < N; i++){
    vec3 p = ro + rd * t; t += dt;
    float hue; float d = dens(p, hue); if (d < .01) continue;
    // 내부 항성 빛
    float lit = 0.;
    for (int k = 0; k < 3; k++){ vec3 S = k == 0 ? S0 : (k == 1 ? S1 : S2); S.z += floor(ro.z / 240.) * 240.; vec3 dd = p - S; lit += 1. / (1. + dot(dd, dd) * .002); }
    vec3 cT = vec3(.08, .75, .85), cR = vec3(.95, .16, .22), cG = vec3(1., .72, .25);
    vec3 base = mix(cT, cR, smoothstep(.3, .65, hue)); base = mix(base, cG, smoothstep(.55, .85, hue) * d);
    vec3 em = base * (.07 + 2.6 * lit) * d * d;
    col += trans * em * dt * .55; trans *= exp(-d * .45 * dt);
    if (trans < .02) break;
  }
  // 항성(성운 속 밝은 별)의 글로우
  for (int k = 0; k < 3; k++){
    vec3 S = k == 0 ? S0 : (k == 1 ? S1 : S2); S.z += floor(ro.z / 240.) * 240.; if (S.z < ro.z - 5.) S.z += 240.;
    vec3 d0 = S - ro; float tc = dot(d0, rd); if (tc > 0.){ vec3 dv = d0 - rd * tc; float d2 = dot(dv, dv); col += trans * vec3(.8, .9, 1.) * (.5 / (1. + d2 * 6.) + .04 / (.02 + d2 * .08)) * 1.4; }
  }
  col += trans * backdrop(rd) * .9;
  o = vec4(col, 1.);
}
