#version 330 core
//COMMON
// 중성자별(펄서): 등대처럼 도는 두 빛줄기, 쌍극자 자기장선, 빛줄기에 밝혀지는 성간 먼지
void main(){
  vec2 uv = (gl_FragCoord.xy - .5 * R) / R.y;
  float az = T * .028, inc = radians(20. + 12. * sin(T * .022)); float dist = 26.;
  vec3 ro = dist * vec3(cos(inc) * sin(az), sin(inc), cos(inc) * cos(az));
  vec3 f = normalize(-ro), r = normalize(cross(vec3(0, 1, 0), f)), u = cross(f, r);
  vec3 rd = normalize(f * 1.45 + r * uv.x + u * uv.y);
  float ph = T * 1.7, tilt = radians(38.);
  vec3 ax = vec3(sin(tilt) * cos(ph), cos(tilt), sin(tilt) * sin(ph));
  vec3 col = vec3(0.);
  float tc = -dot(ro, rd); float t0 = max(tc - 20., 0.), t1 = tc + 20.; const int N = 72; float dt = (t1 - t0) / float(N);
  t0 += dt * hash(gl_FragCoord.xy + fract(T) * 5.);
  float starHit = 0.;
  for (int i = 0; i < N; i++){
    vec3 p = ro + rd * (t0 + dt * float(i)); float rr = length(p); if (rr < .45){ starHit = 1.; break; }
    vec3 n = p / rr; float ca = dot(n, ax); float acs = abs(ca);
    float beam = pow(acs, 70.) / (1. + rr * .12) * (.65 + .35 * sin(rr * 2.6 - T * 7.));
    float dust = smoothstep(.45, .8, fbm3(p * .22 + 3., 4)) * exp(-rr * .045);
    float dustLit = dust * (pow(acs, 26.) * 4. + .004);
    float field = 0.;
    for (int k = 0; k < 3; k++){ float L = k == 0 ? 3.2 : (k == 1 ? 5.6 : 9.); float s2 = 1. - ca * ca; float d = abs(rr / L - s2); field += exp(-pow(d * L / .06, 2.)) * exp(-rr * .05); }
    col += (beam * vec3(.55, .80, 1.) * 3.0 + dustLit * vec3(.45, .6, 1.) * .8 + field * vec3(.25, .75, 1.) * .22) * dt * .22;
  }
  // 별 본체와 후광
  vec3 d0 = -ro; float tcl = dot(d0, rd); float dmin = length(d0 - rd * max(tcl, 0.));
  col += vec3(.75, .88, 1.) * (1.6 / (1. + dmin * dmin * 16.) + .06 / (.03 + dmin * dmin * .2));
  if (starHit > .5) col = vec3(1.3, 1.5, 2.);
  float vis = starHit > .5 ? 0. : 1.; col += vis * backdrop(rd) * .55;
  o = vec4(col, 1.);
}
