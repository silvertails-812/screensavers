#version 330 core
//COMMON
// 블랙홀 + 강착원반: 슈바르츠실트 측지선 적분(중력 렌즈), 도플러 빔, 중력 적색편이, 두께 있는 원반 볼륨
const float RIN = 3.0, ROUT = 13.0;
vec3 blackbody(float k){
  vec3 c = mix(vec3(.9, .12, .015), vec3(1., .55, .12), smoothstep(0., .45, k));
  c = mix(c, vec3(1., .9, .68), smoothstep(.4, .9, k)); c = mix(c, vec3(.85, .93, 1.), smoothstep(.9, 1.7, k)); return c;
}
void main(){
  vec2 uv = (gl_FragCoord.xy - .5 * R) / R.y;
  float dist = 44. - 4. * sin(T * .021); float inc = radians(13. + 8. * sin(T * .027) + 2. * sin(T * .061)); float az = T * .017;
  vec3 ro = dist * vec3(cos(inc) * sin(az), sin(inc), cos(inc) * cos(az));
  vec3 f = normalize(-ro), r = normalize(cross(vec3(0, 1, 0), f)), u = cross(f, r);
  float roll = .06 * sin(T * .033); r = normalize(r + u * roll); u = cross(f, r);
  vec3 rd = normalize(f * 1.35 + r * uv.x + u * uv.y);
  vec3 p = ro, v = rd; vec3 L = cross(p, v); float h2 = dot(L, L);
  vec3 col = vec3(0.); float trans = 1.; bool horizon = false;
  float jit = hash(gl_FragCoord.xy + fract(T) * 37.);
  for (int i = 0; i < 300; i++){
    float r2 = dot(p, p), rr = sqrt(r2);
    if (rr < 1.02){ horizon = true; break; }
    if (rr > 60. && dot(p, v) > 0.) break;
    float rc = length(p.xz);
    float hy = .018 * rc + .30 * pow(rc / ROUT, 2.) + .02;
    // 원반 근처에서는 평면까지의 거리에 따라 부드럽게 스텝을 줄임 (이음선 방지)
    float dt = clamp(.045 * rr * (rr < 6. ? .55 : 1.), .02, 1.4);
    if (rc < ROUT * 1.25) dt = min(dt, .05 + .22 * max(abs(p.y) - hy, 0.));
    dt *= .85 + .3 * jit;
    vec3 a = -1.5 * h2 * p / (r2 * r2 * rr);
    v = normalize(v + a * dt); p += v * dt;
    rc = length(p.xz); rr = length(p);
    hy = .018 * rc + .30 * pow(rc / ROUT, 2.) + .02;
    float vert = exp(-pow(p.y / hy, 2.));
    float radial = smoothstep(RIN, RIN + .7, rc) * (1. - smoothstep(ROUT * .5, ROUT, rc));
    if (vert * radial > .004){
      float ang = atan(p.z, p.x), om = 1.2 * pow(rc, -1.5);
      float ca = ang - om * T * 2.2; vec3 q = vec3(cos(ca) * rc, p.y * 5., sin(ca) * rc);
      float t1 = fbm3(q * vec3(1.9, 1., 1.9), 4), t2 = fbm3(vec3(rc * 5., ang * 2. - om * T * 2.2, p.y * 3.), 3);
      float t3 = noise3(vec3(rc * 14., (ang - om * T * 2.2) * 5., p.y * 6.));                       // 가는 줄무늬
      float turb = t1 * .7 + .5 * t2 + .25 * t3;
      float ring = .72 + .28 * sin(rc * 9. + 3. * fbm3(q * .6, 3));
      float dens = vert * radial * (.05 + 2.8 * pow(turb, 3.2)) * ring;
      float temp = pow(RIN / rc, .75);
      vec3 vo = normalize(vec3(-p.z, 0., p.x)) * sqrt(.5 / rc);
      float beta2 = dot(vo, vo), D = sqrt(1. - beta2) / (1. + dot(vo, v));
      float g = D * sqrt(max(1. - 1. / rr, .001));
      vec3 em = blackbody(temp * g * 1.05) * pow(max(g, 0.), 3.2) * pow(temp, 3.0) * 3.4;
      col += trans * em * dens * dt * 1.6;
      trans *= exp(-dens * 3.5 * dt);
      if (trans < .01) break;
    }
  }
  if (!horizon && trans > .01) col += trans * backdrop(v);
  o = vec4(col, 1.);
}
