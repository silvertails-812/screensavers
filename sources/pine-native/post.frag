#version 330 core
// 후처리: 밉맵 블룸 + 색수차 + 필름 톤매핑 + 비네트 + 그레인
uniform vec2 R; uniform float T; uniform float Q; uniform sampler2D tex; uniform float Fd;
out vec4 o;
float hash(vec2 p){ p = fract(p * vec2(.1031, .1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
vec3 aces(vec3 x){ return clamp((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), 0., 1.); }
vec3 blur(vec2 uv, float lod){
  vec2 px = 1. / vec2(textureSize(tex, int(lod))); vec3 c = textureLod(tex, uv, lod).rgb * .30;
  c += textureLod(tex, uv + vec2(px.x * 1.5, 0.), lod).rgb * .175; c += textureLod(tex, uv - vec2(px.x * 1.5, 0.), lod).rgb * .175;
  c += textureLod(tex, uv + vec2(0., px.y * 1.5), lod).rgb * .175; c += textureLod(tex, uv - vec2(0., px.y * 1.5), lod).rgb * .175; return c;
}
void main(){
  vec2 uv = gl_FragCoord.xy / R; vec2 cc = uv - .5; float rr = dot(cc, cc);
  vec2 ca = cc * rr * .012;
  vec3 col = vec3(textureLod(tex, uv + ca, 0.).r, textureLod(tex, uv, 0.).g, textureLod(tex, uv - ca, 0.).b);
  vec3 bl = blur(uv, 2.) * .22 + blur(uv, 3.) * .26 + blur(uv, 4.) * .30 + blur(uv, 5.) * .36 + blur(uv, 6.) * .42 + blur(uv, 7.) * .5;
  col += bl * .10;
  col *= 1.0; col = aces(col);
  col = mix(vec3(dot(col, vec3(.299, .587, .114))), col, 1.12);
  col *= mix(.5, 1., smoothstep(1.05, .25, length(cc * vec2(1.0, 1.15)) * 1.4));
  col = pow(col, vec3(1. / 2.2));
  col += (hash(gl_FragCoord.xy + fract(T) * 91.) - .5) * .02;
  o = vec4(col * Fd, 1.);
}
