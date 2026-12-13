#version 330 core
//COMMON
// 나선은하: 두께 있는 원반 볼륨 (나선팔 + 먼지띠 + 성운 분홍빛 + 팽대부)
float armPhase(float r, float th){ return th * 2. - log(r + .6) * 3.6; }
void main(){
  vec2 uv = (gl_FragCoord.xy - .5 * R) / R.y;
  float az = T * .011, inc = radians(52. + 16. * sin(T * .019)); float dist = 40. + 4. * sin(T * .017);
  vec3 ro = dist * vec3(cos(inc) * sin(az), sin(inc), cos(inc) * cos(az));
  vec3 f = normalize(-ro), r = normalize(cross(vec3(0, 1, 0), f)), u = cross(f, r);
  r = normalize(r + u * .35 * sin(T * .021)); u = cross(f, r);
  vec3 rd = normalize(f * 1.45 + r * uv.x + u * uv.y);
  vec3 col = vec3(0.); float trans = 1.;
  float b = dot(ro, rd), c = dot(ro, ro) - 15. * 15., disc = b * b - c;
  if (disc > 0.){
    float s = sqrt(disc), t0 = max(-b - s, 0.), t1 = -b + s; const int N = 84; float dt = (t1 - t0) / float(N);
    t0 += dt * hash(gl_FragCoord.xy + fract(T) * 13.);
    for (int i = 0; i < N; i++){
      vec3 p = ro + rd * (t0 + dt * float(i)); float rr = length(p.xz);
      if (rr > 14.5) continue; float th = atan(p.z, p.x);
      float ph = armPhase(rr, th) - T * .03; float arms = pow(.5 + .5 * cos(ph), 4.5);
      float thick = .28 + .035 * rr; float vert = exp(-abs(p.y) / thick);
      float n = fbm3(p * vec3(1.3, 2.2, 1.3) + 3., 3);
      float disk = exp(-rr * .21) * vert * (.04 + 1.7 * arms) * (.5 + 1.0 * n);
      float bulge = exp(-(rr * rr + p.y * p.y * 3.2) * .22) * 1.5;
      float dust = vert * pow(.5 + .5 * cos(ph - .95), 3.) * exp(-rr * .09) * smoothstep(.45, .85, fbm3(p * vec3(2.6, 4., 2.6), 3)) * 2.4;
      float hii = smoothstep(.64, .82, noise3(p * 4.6 + 7.)) * arms * vert * exp(-rr * .14);
      float spark = pow(noise3(p * 34.), 14.) * (disk * 4. + bulge * 2.) * 7.;                 // 개별 별들의 반짝임
      vec3 warm = vec3(1., .72, .42), cool = vec3(.52, .70, 1.), pink = vec3(1., .33, .55);
      vec3 em = bulge * warm * 1.3 + disk * mix(warm, cool, smoothstep(1.5, 7., rr)) * 1.5 + hii * pink * 5. + spark * vec3(1., .95, .9);
      col += trans * em * dt * .20;
      trans *= exp(-(dust + disk * .15 + bulge * .08) * dt * 1.7);
      if (trans < .02) break;
    }
  }
  col += trans * backdrop(rd) * .9;
  o = vec4(col, 1.);
}
