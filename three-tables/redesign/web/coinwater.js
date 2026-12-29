import{begin}from"./linkahead.js";import{PLAN_FN,planSay}from"./plans.js";export const COINHALL=1;export const COINHALL_ON=typeof location==="undefined"?COINHALL===1:COINHALL===1?new URLSearchParams(location.search).get("coinhall")!=="0":new URLSearchParams(location.search).get("coinhall")==="1";const TAU=Math.PI*2,NINE=9;const DEEP=9,SINK=3.7,R_COIN=.32,THICK=.13;const REST_Z=-21.8;const FLAT=.16;const EYE_Z=9.3,EYE_IN=1.4;const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v;const smooth=v=>{const t=clamp(v);return t*t*(3-2*t)};const mix=(a,b,k)=>a+(b-a)*k;const lean=i=>-.02-.09*hash(i,11);const hash=(a,b)=>{const v=Math.sin(a*12.9898+b*78.233)*43758.5453;return v-Math.floor(v)};const HEAD=`#version 300 es
precision highp float;
uniform vec3 u_eye, u_F, u_R, u_U; uniform vec4 u_cam; // tan half width, tan half height, the picture's shift up, the pixel's angle
uniform float u_time, u_light; uniform vec4 u_hit[10];
const vec3 BONE = vec3(1.0, 0.968, 0.915), SUN = vec3(0.0, 0.8575, -0.5145);
const float DEEP = ${DEEP.toFixed(2)}, REST_Z = ${REST_Z.toFixed(2)}, PI = 3.14159265;
float sq(float x) { return x * x; }
float h21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
`;const PROJ=`
uniform float u_mir; // 1 = as it stands, -1 = upside down in the water
vec4 put(vec3 p) { vec3 q = p - u_eye; float z = dot(q, u_F); return vec4(dot(q, u_R) / u_cam.x, dot(q, u_U) / u_cam.y + u_cam.z * z, z * 1.004 - 0.2, z); }
`;const LIGHT=`
float sky(vec3 r) { float a = dot(r, SUN); return 1.5 * smoothstep(0.945, 0.990, a) + 0.52 * exp((a - 1.0) * 9.0) + 0.05 * smoothstep(-0.2, 1.0, r.y); }
float fall(vec3 p) { float w = max(0.9, 2.75 - 0.24 * max(0.0, p.y)); return exp(-sq(length(vec2(p.x, p.z * 0.8)) / w)); }
`;const WAVE=`
vec4 wave(vec2 p, float keep) {
  vec4 o = vec4(0.0);
  for (int i = 0; i < 10; i++) {
    vec4 h = u_hit[i]; if (h.w <= 0.0 || h.z <= 0.0) continue;
    vec2 d = p - h.xy; float r = length(d) + 1e-4, T = h.z, c = 1.22, k = 17.0 / (0.72 + 0.28 * h.w);
    float w = 0.14 + 0.34 * T, m = c * T * 0.80, e = (r - m) / w;
    if (abs(e) > 3.2) continue;
    float env = 0.066 * h.w * exp(-e * e) * exp(-(h.w > 1.2 ? 0.40 : 0.62) * T) * smoothstep(0.0, 0.09, T) / (0.72 + 0.42 * r);
    float ph = k * (r - c * T), s = sin(ph), q = cos(ph);
    o.xy += d / r * env * (-k * s - 2.0 * e / w * q); o.z += env * q; o.w += env * k * k * q;
  }
  o *= keep;
  // the swell: six long waves
  for (int i = 0; i < 6; i++) { float f = float(i), a = f * 2.17 + 0.6, k = 1.15 * pow(1.52, f); vec2 u = vec2(cos(a), sin(a)); float ph = dot(p, u) * k + u_time * (0.55 + 0.30 * f) + f * 1.9, A = 0.019 / k; o.xy += u * A * k * cos(ph); o.z += A * sin(ph); }
  return o;
}
`;const NET=`
float net(vec2 p) {
  vec2 q = p * 1.25; float T = u_time * 0.62, n = 0.0;
  for (int i = 0; i < 3; i++) { float k = float(i); q += 0.46 * vec2(sin(q.y * 1.9 + T * 1.3 + k * 2.1), cos(q.x * 1.7 - T + k * 1.3)); n += 1.0 - abs(sin(q.x * 1.45 + q.y * 0.85 + k * 1.9 + T * 0.6)); }
  return pow(n / 3.0, 7.0) * 4.6;
}
`;const CUT=PLAN_FN+`
float cutD(float fam, vec2 q) {
`+planSay("q","0.0","fam")+`  if (fam < 0.5) { float a = length(q), b = length(1.0 - q); return min(min(abs(a - 0.333), abs(a - 0.667)), min(abs(b - 0.333), abs(b - 0.667))); }
  if (fam < 1.5) { float a = q.x + q.y; return min(min(abs(a - 0.333), abs(a - 0.667)), min(abs(a - 1.333), abs(a - 1.667))) * 0.707; }
  if (fam < 2.5) return min(abs(q.y - 0.333), abs(q.y - 0.667));
  float l = length(min(q, 1.0 - q)); return min(abs(l - 0.333), min(abs(l - 0.140) + 0.012, abs(l - 0.500) + 0.018));
}
float cut(float fam, vec2 p, float w, float soft) { vec2 id = floor(p), q = fract(p); if (fam < 1.5) { if (h21(id + 3.0) < 0.5) q.x = 1.0 - q.x; } else if (fam < 2.5 && mod(id.x + id.y, 2.0) < 0.5) q = q.yx; return 1.0 - smoothstep(w - soft, w + soft, cutD(fam, q)); }
`;const FULL_VS="#version 300 es\nlayout(location=0) in vec2 q; out vec2 v; void main() { v = q; gl_Position = vec4(q, 0.0, 1.0); }";const FLOOR_FS=HEAD+`
in vec2 v; out vec4 o; uniform vec4 u_rest[9];
void main() {
  vec3 d = normalize(u_F + u_R * v.x * u_cam.x + u_U * (v.y - u_cam.z) * u_cam.y); o = vec4(0.0, 0.0, 0.0, 1.0);
  if (d.y > -0.004) return;
  vec3 Q = u_eye - d * ((u_eye.y + DEEP) / d.y); vec2 at = Q.xz, B = at - vec2(0.0, REST_Z);
  float r = length(B * vec2(0.62, 0.42)), pool = exp(-sq(r / 3.0)), up = 0.0; if (r > 9.0) return;
  float al = 0.30 + 0.05 * sin(B.x * 1.1 + 1.5 * sin(B.y * 0.6)) + 0.04 * sin(B.y * 1.4 + 1.2 * sin(B.x * 0.9));
  for (int i = 0; i < 9; i++) { vec4 h = u_rest[i]; if (h.z <= 0.0) continue; float e = length((at - h.xy) * vec2(1.0, 0.62)); up += (0.26 + 0.74 * exp(-h.z * 1.1)) * smoothstep(0.0, 0.25, h.z) * (0.7 * exp(-sq(e / 0.72)) + 0.3 * exp(-sq(e / 1.7))); }
  o.rgb = BONE * al * (pool * u_light * 0.045 + up * 0.46);
}`;const COIN_VS=HEAD+PROJ+`
layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in vec4 at; layout(location=3) in vec4 rot; layout(location=4) in vec2 has; // family, how lit
out vec3 v_l, v_n, v_ln, v_w; flat out vec2 v_has; flat out vec4 v_rot;
vec3 turn(vec4 q, vec3 v) { return v + 2.0 * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
void main() {
  vec3 w = at.xyz + turn(rot, p) * at.w; v_l = p; v_ln = n; v_n = turn(rot, n); v_w = w; v_has = has; v_rot = rot;
  gl_Position = put(vec3(w.x, u_mir * w.y, w.z));
}`;const COIN_FS=HEAD+LIGHT+CUT+NET+`
uniform float u_mir, u_wet; // u_wet: 1 = only what is under the water, 0 = only what is over it
in vec3 v_l, v_n, v_ln, v_w; flat in vec2 v_has; flat in vec4 v_rot; out vec4 o;
vec3 turn(vec4 q, vec3 v) { return v + 2.0 * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
float face(vec2 q, float px) { // how high the face stands: its beaded rim, its field, the family's cut
  float r = length(q), a = atan(q.y, q.x), field = 1.0 - smoothstep(0.80 - px, 0.80 + px, r);
  float g = cut(v_has.x, q * 1.62 + 7.5, 0.085, 0.02 + px * 1.6) * field, bead = length(vec2((fract(a / (2.0 * PI) * 44.0) - 0.5) * 2.0 * PI * r / 44.0, r - 0.905)) / 0.052;
  return 0.040 * smoothstep(0.795, 0.835, r) + 0.030 * sqrt(max(0.0, 1.0 - bead * bead)) - 0.050 * g;
}
void main() {
  float al = 0.80, px = clamp(fwidth(length(v_l.xz)) * 1.2, 0.004, 0.3);   // (measured before anything is thrown away)
  if (u_wet > 0.5 ? v_w.y > 0.0 : v_w.y < 0.0) discard;
  vec3 e = normalize(v_w - u_eye), n = normalize(v_n);
  if (abs(v_ln.y) > 0.9) {
    float h = 0.010, a = face(v_l.xz, px); vec2 g = vec2(face(v_l.xz + vec2(h, 0.0), px) - a, face(v_l.xz + vec2(0.0, h), px) - a) / h;
    n = normalize(turn(v_rot, normalize(vec3(-g.x * v_ln.y, 1.0, -g.y * v_ln.y) * vec3(v_ln.y, v_ln.y, v_ln.y) * 1.0)));
    if (dot(n, v_n) < 0.0) n = -n;
    float r = length(v_l.xz); al *= 1.0 - 0.62 * cut(v_has.x, v_l.xz * 1.62 + 7.5, 0.085, 0.02 + px * 1.6) * (1.0 - smoothstep(0.78, 0.80, r));
    al *= 0.94 + 0.12 * h21(floor(v_l.xz * 34.0));
  } else { float a = atan(v_l.z, v_l.x) / (2.0 * PI) * 88.0; al *= 0.34 + 0.72 * smoothstep(0.16, 0.46, abs(fract(a) - 0.5)) * (1.0 - smoothstep(0.02, 0.30, px)); }
  float under = v_w.y < 0.0 ? 1.0 : 0.0, deep = -min(v_w.y, 0.0), F = fall(v_w);
  vec3 K = normalize(vec3(-0.42, 0.74, 0.62));
  float d = max(0.0, dot(n, SUN)) * 0.85 + max(0.0, dot(n, K)) * 0.80 + 0.13;
  float s = sky(reflect(e, n)) * (0.55 + 0.45 * al);
  float L = max(u_light, 0.78) * mix(0.74, 1.12, F) * v_has.y;
  vec3 c = BONE * (al * d * 1.12 + s * 0.42) * L;
  if (under > 0.5) c *= (0.40 + 0.60 * exp(-deep * 0.42)) * mix(0.80 + 0.40 * net(v_w.xz), 0.66 + 1.5 * net(v_w.xz * vec2(1.6, 0.7)), smoothstep(0.6, 1.0, deep / DEEP));   // (at the bottom they glint as the light goes over them)
  if (u_mir < 0.0) c *= 1.0 - smoothstep(0.25, 1.1, v_w.y);   // (its picture comes up to meet it: from high up it would look like one that lies below)
  o = vec4(c, 1.0);
}`;const SHADE_VS=HEAD+PROJ+`
layout(location=0) in vec2 q; layout(location=2) in vec4 at; out vec2 v; flat out float a;
void main() { v = q; a = exp(-max(0.0, at.y + DEEP - 0.05) * 1.3); gl_Position = put(vec3(at.x + q.x * at.w * 1.75, -DEEP + 0.002, at.z + q.y * at.w * 1.75)); }`;const SHADE_FS=`#version 300 es
precision highp float; in vec2 v; flat in float a; out vec4 o;
void main() { float r = length(v); o = vec4(0.0, 0.0, 0.0, 0.80 * a * (1.0 - smoothstep(0.30, 1.0, r))); }`;const HALL_HIGH=1760/2048,HALL_FOOT=.667;const HALL=`
float footAt(float x) { return ${HALL_FOOT.toFixed(4)} + 0.27 * (x - 0.46) * (x - 0.46); }
uniform sampler2D u_pic, u_win; uniform vec4 u_hall; uniform vec3 u_lamp[9]; // how far the wall is, how wide, which part of it stands in the middle, how much of it there is; each window: where on the picture, how lit
vec3 hall(vec2 h) {
  vec2 uv = vec2(u_hall.z + h.x / u_hall.y, 0.0); uv.y = footAt(uv.x) - h.y / (u_hall.y * ${HALL_HIGH.toFixed(6)});
  if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || h.y < 0.0) return vec3(0.0);
  float g = textureLod(u_pic, uv, 0.6).r, near = 0.0, on = 0.0, halo = 0.0, core = 0.0; vec3 m = textureLod(u_win, uv, 0.0).rgb;
  // (the map of the windows is small: five looks round the place and a firm edge, so a sharp screen sees no steps)
  vec2 t = 0.65 / vec2(textureSize(u_win, 0)); float r = 0.2 * (m.r + textureLod(u_win, uv + t * vec2(1.0, 0.4), 0.0).r + textureLod(u_win, uv + t * vec2(-0.4, 1.0), 0.0).r + textureLod(u_win, uv + t * vec2(-1.0, -0.4), 0.0).r + textureLod(u_win, uv + t * vec2(0.4, -1.0), 0.0).r); r = smoothstep(0.26, 0.70, r) * (0.55 + 0.45 * r);
  for (int i = 0; i < 9; i++) { vec2 e = (uv - u_lamp[i].xy) * vec2(1.0, ${HALL_HIGH.toFixed(6)}); float q = dot(e, e), o = length(max(abs(e - vec2(0.0, 0.002)) - vec2(0.017, 0.023), 0.0)); near += u_lamp[i].z * (1.15 * exp(-o * 62.0) * mix(0.85, 1.25, smoothstep(-0.026, 0.026, e.y)) + 0.30 * exp(-q * 80.0)); halo += u_lamp[i].z * exp(-o * 34.0); core += u_lamp[i].z * exp(-dot(e - vec2(0.0, 0.006), e - vec2(0.0, 0.006)) * 1900.0); on += u_lamp[i].z * (1.0 - smoothstep(0.012, 0.026, length(m.gb - u_lamp[i].xy))); }
  float cloud = 0.5 + 0.5 * sin(uv.x * 95.0 + m.g * 40.0 + 2.2 * sin(uv.y * 120.0 + m.b * 30.0) + u_time * 0.12), high = clamp((m.b - uv.y) * 14.0 + 0.55, 0.0, 1.0);
  float foot = 0.10 + 0.90 * smoothstep(0.0, 2.4, h.y), edge = smoothstep(0.0, 0.10, uv.x) * smoothstep(0.0, 0.10, 1.0 - uv.x) * smoothstep(0.0, 0.10, uv.y);
  // (the lamp stands behind the glass: brightest low in the middle, and the stone round the window has its light, the sill most)
  return edge * u_hall.w * (BONE * (g * foot * (0.030 * u_light + 0.74 * near) + 0.017 * halo) + mix(BONE, vec3(1.0, 0.945, 0.85), 0.6) * r * on * ((0.46 + 0.30 * high) * (0.80 + 0.20 * cloud) + 0.62 * core));
}
// the same light in the water: each lit window a soft pane, as wide as the water's bend spreads it over one pixel (foot, in the wall's own measure), so no ring breaks up into dots
vec3 shine(vec2 h, vec2 foot) {
  vec2 uv = vec2(u_hall.z + h.x / u_hall.y, 0.0), s = vec2(0.0045, 0.0150) + foot / u_hall.y; uv.y = footAt(uv.x) - h.y / (u_hall.y * ${HALL_HIGH.toFixed(6)}); float L = 0.0, near = 0.0;
  for (int i = 0; i < 9; i++) { if (u_lamp[i].z <= 0.0) continue; vec2 e = uv - u_lamp[i].xy, a = tanh(clamp((e + vec2(0.017, 0.026)) / s, -9.0, 9.0)) - tanh(clamp((e - vec2(0.017, 0.026)) / s, -9.0, 9.0)); L += u_lamp[i].z * 0.25 * a.x * a.y; near += u_lamp[i].z * exp(-dot(e, e) * 90.0); }
  return BONE * u_hall.w * (0.78 * L + textureLod(u_pic, clamp(uv, 0.0, 1.0), clamp(log2(1.0 + foot.y * 2048.0 / u_hall.y), 2.2, 6.0)).r * (0.030 * u_light + 0.17 * near) * step(0.0, uv.y));
}
`;const WATER_FS=HEAD+LIGHT+WAVE+(COINHALL_ON?HALL:"")+`
in vec2 v; out vec4 o; uniform sampler2D u_under, u_over; uniform vec4 u_sink[9]; // where each coin is under the water, the light round it
float beam(vec2 q) { // the light that falls, seen from the side: q = across, up
  float w = max(0.45, 2.05 - 0.215 * q.y), x = q.x / w, k = 0.0;
  for (int i = 0; i < 4; i++) { float f = float(i); k += sin(x * (2.6 + 3.1 * f) + f * 2.3 + u_time * (0.10 + 0.05 * f) * (mod(f, 2.0) < 0.5 ? 1.0 : -1.0)); }
  return (exp(-x * x * 1.7) * (0.80 + 0.075 * k) + 0.55 * exp(-x * x * 9.0)) * smoothstep(-0.35, 1.7, q.y) * mix(0.72, 1.35, smoothstep(1.0, 6.0, q.y));
}
void main() {
  vec3 d = normalize(u_F + u_R * v.x * u_cam.x + u_U * (v.y - u_cam.z) * u_cam.y);
  float s0 = -u_eye.z / d.z; vec2 b = vec2(u_eye.x + d.x * s0, u_eye.y + d.y * s0);
  vec3 c = BONE * beam(b) * 0.125 * u_light;`+(COINHALL_ON?`
  if (u_hall.w > 0.0) { float sh = (-u_hall.x - u_eye.z) / d.z; c += hall(vec2(u_eye.x + d.x * sh, u_eye.y + d.y * sh)); }`:"")+`
  if (d.y < -0.002) {
    vec3 P = u_eye - d * (u_eye.y / d.y); float dist = length(P - u_eye), far = exp(-sq(max(0.0, dist - 6.0) / 9.5)), px = u_cam.w * dist / max(0.05, -d.y);
    vec4 w = wave(P.xz, 1.0 / (1.0 + sq(px * 9.0))); vec3 n = normalize(vec3(-w.x, 1.0, -w.y));
    vec2 uv = v * 0.5 + 0.5; vec3 dn = vec3(-w.x, 0.0, -w.y) * n.y; vec2 dq = vec2(dot(dn, u_R), dot(dn, u_U) - dot(dn, u_F) * 0.8);
    float F = 0.02 + 0.98 * pow(clamp(1.0 - dot(n, -d), 0.0, 1.0), 5.0);
    vec3 R = reflect(d, n); R.y = abs(R.y);
    vec3 un = texture(u_under, uv + dq * vec2(0.030, 0.022)).rgb, ov = texture(u_over, uv + dq * vec2(0.11, 0.07)).rgb;
    // the falling light stands in the water too, broken by it
    float s1 = -P.z / min(-0.02, R.z); vec2 m = vec2(P.x + R.x * s1, R.y * s1);
    float col = beam(vec2(m.x, max(0.0, m.y))) * 0.40 * u_light;
    vec3 re = BONE * (sky(R) * 1.05 * u_light * (0.25 + 0.75 * fall(P)) + col) + ov;`+(COINHALL_ON?`
    vec3 wall = vec3(0.0); if (u_hall.w > 0.0 && P.z > -u_hall.x) { float sh = (-u_hall.x - P.z) / min(-0.02, R.z); float bend = 2.0 * (abs(w.w) + 9.0 * length(w.xy)) * sh; wall = shine(vec2(P.x + R.x * sh, R.y * sh), bend * vec2(u_cam.w * dist, px)) * 1.55; re += wall; }`:"")+`
    // what the eye passes on its way down: the light goes in and thins out, and a haze of light goes with every coin
    vec3 dw = normalize(d - vec3(w.x, 0.0, w.y) * 0.22); float len = min(DEEP / max(0.12, -dw.y), 30.0), vol = 0.0, lamp = 0.0;
    for (int i = 0; i < 9; i++) { vec3 X = P + dw * len * (float(i) + 0.5) / 9.0; float dp = -X.y, x = X.x / (1.25 + 0.26 * dp); vol += exp(-x * x - sq((X.z - REST_Z * dp / DEEP) / (1.7 + 0.42 * dp))) * exp(-dp * 0.36) * (1.0 - exp(-dp * 2.2)) * sq(0.64 + 0.06 * sin(x * 4.6 + u_time * 0.07 + 4.6) + 0.09 * sin(x * 8.3 - u_time * 0.09 + 3.6) + 0.09 * sin(x * 14.9 + u_time * 0.08 + 4.2) + 0.06 * sin(x * 23.0 - u_time * 0.06 + 1.1)); }
    for (int i = 0; i < 9; i++) { vec4 h = u_sink[i]; if (h.w <= 0.0) continue; vec3 C = h.xyz - P; float q = length(C - dw * clamp(dot(C, dw), 0.0, len)); lamp += h.w * (0.30 * exp(-q * 3.0) + 0.13 * exp(-q * 1.3)); }
    un += BONE * (vol * len / 9.0 * 0.046 * mix(0.50, 1.0, smoothstep(0.18, 0.50, u_cam.x)) * u_light + lamp * 0.17);
    vec3 t = un * (1.0 - F) + re * F * 1.55;
    // the slope that faces the light, lit; the trough behind it, dark
    float sl = dot(w.xy, vec2(0.0, 1.0)), st = length(w.xy);
    float glim = smoothstep(0.030, 0.085, st) * smoothstep(0.0, 0.06, sl) * fall(P); t += BONE * 0.075 * glim * u_light;
    float hi = smoothstep(0.02, 0.62, st) * smoothstep(-0.02, 0.45, sl), wob = 0.62 + 0.38 * sin(P.x * 2.3 + P.z * 1.1 + u_time * 0.8) * sin(P.x * 1.1 - P.z * 2.6 - u_time * 0.5);
    t += BONE * ((0.85 * hi * hi + 0.16 * hi + 0.10 * smoothstep(0.10, 0.45, -sl) * smoothstep(0.0, 0.2, st)) * wob * (0.45 + 0.55 * fall(P)) * (0.35 + 0.65 * u_light));
    t *= 1.0 - 0.45 * smoothstep(0.03, 0.28, -sl);
    // the light a touch leaves in the water
    for (int i = 0; i < 10; i++) { vec4 h = u_hit[i]; if (h.w <= 0.0 || h.z <= 0.0) continue; float r = length(P.xz - h.xy); t += BONE * h.w * (0.70 * exp(-sq(r / (0.36 + 0.5 * h.z))) * exp(-h.z * 3.4) + 0.055 * exp(-r * 0.9) * exp(-h.z * 1.3)); }
    c = c * exp(-max(0.0, -b.y) * 0.9) + t * far;`+(COINHALL_ON?`
    c += wall * F * 0.80 * (1.0 - far) * (1.0 - smoothstep(17.0, 33.0, dist + 1.6 * sin(P.x * 0.7 + 1.3 * sin(P.x * 0.23 + u_time * 0.3))));   // (the far water, up to the wall's foot: it stands in it; dark where they meet, so no straight line is seen)`:"")+`
  }
  vec2 e = v * vec2(0.80, 0.92); c *= 1.0 - 0.55 * smoothstep(0.45, 1.45, dot(e, e));
  c = mix(c, 0.62 + 0.38 * (1.0 - exp(-(c - 0.62) / 0.38)), step(0.62, c));
  o = vec4(max(c, vec3(0.0196)) + (h21(gl_FragCoord.xy + 0.37) - 0.5) / 255.0, 1.0);
}`;const SPLASH_VS=HEAD+PROJ+`
layout(location=0) in vec2 q; uniform vec4 u_at; uniform vec2 u_what; out vec3 v_n, v_w; out float v_a;
vec3 body(float a, float y) { // u_at: x, z, age, size
  float T = u_at.z, S = u_at.w, k = a * 2.0 * PI, sd = u_what.y;
  if (u_what.x < 0.5) {
    float g = clamp(T / 0.56, 0.0, 1.0), h = S * 1.22 * pow(max(0.0, sin(PI * pow(g, 0.80))), 0.90), w = 0.20 * sin(k * 3.0 + sd) + 0.14 * sin(k * 5.0 + sd * 2.3) + 0.10 * sin(k * 2.0 - sd);
    float kk = k * 7.5 + w * 4.2 + sd, id = floor(kk / PI + 0.5), rn = fract(sin(id * 12.7 + sd * 3.1) * 437.5), fin = pow(abs(cos(kk)), 3.0 + 6.0 * rn) * (0.30 + 0.80 * rn), top = mix(0.80, 0.46 + 0.62 * fin + 0.24 * w, smoothstep(0.0, 0.34, g));
    float R = S * (0.80 + 0.95 * sqrt(g)), fl = 0.10 + 0.62 * y * y * (0.4 + 0.6 * g) + 0.10 * fin * y * y * y;
    R *= 1.0 + fl + (0.020 * sin(k * 17.0 + sd) + 0.012 * sin(k * 41.0 - sd * 2.0)) * y;
    float bead = fin * smoothstep(0.86, 0.95, y) * (1.0 - smoothstep(0.97, 1.0, y)) * smoothstep(0.25, 0.5, g); R += S * 0.05 * bead;
    return vec3(cos(k) * R, y * h * top, sin(k) * R);
  }
  float g = clamp((T - 0.36) / 0.80, 0.0, 1.0), h = S * 2.9 * pow(max(0.0, sin(PI * pow(g, 0.80))), 0.9), t = 1.0 - pow(max(0.0, 1.0 - max(0.0, y)), 1.9);
  float r = S * (0.62 * exp(-t * 7.5) * (1.0 - 0.6 * g) + 0.115 * (1.0 - 0.55 * t) + 0.0) * (1.0 + 0.10 * sin(t * 15.0 - T * 13.0)) - S * 0.030 * exp(-sq((t - 0.84) / 0.05));
  float bl = 0.155 * S, tb = (h * (1.0 - t)) / max(1e-4, bl); if (tb < 2.0) r = max(r * smoothstep(0.0, 0.8, tb), bl * sqrt(max(0.0, 1.0 - sq(tb - 1.0))));
  return vec3(cos(k) * r + S * (0.30 * sin(sd * 1.9 + 0.8) * t * t + 0.045 * t * sin(t * 6.5 + sd * 2.0 - T * 6.0)), h * t, sin(k) * r);
}
void main() {
  float e = 0.012; vec3 p = body(q.x, q.y), a = body(q.x + e * 0.5, q.y) - body(q.x - e * 0.5, q.y), b = body(q.x, min(1.0, q.y + e)) - body(q.x, q.y - e);
  v_n = normalize(cross(b, a) + 1e-7); v_w = p + vec3(u_at.x, 0.0, u_at.y); v_a = q.y;
  gl_Position = put(vec3(v_w.x, u_mir * v_w.y, v_w.z));
}`;const SPLASH_FS=HEAD+LIGHT+`
uniform vec4 u_at; uniform vec2 u_what; in vec3 v_n, v_w; in float v_a; out vec4 o;
void main() {
  vec3 e = normalize(v_w - u_eye), n = normalize(v_n); if (dot(n, e) > 0.0) n = -n;
  float f = pow(max(0.0, 1.0 - abs(dot(n, e))), 3.4), T = u_at.z, crown = u_what.x < 0.5 ? 1.0 : 0.0, lip = crown * smoothstep(0.90, 0.995, v_a), go = u_what.x < 0.5 ? 1.0 - smoothstep(0.38, 0.58, T) : (1.0 - smoothstep(0.98, 1.16, T)) * smoothstep(0.34, 0.46, T);
  // clear in the middle, bright where it turns away; it takes the light above and the dark under it
  float s = sky(reflect(e, n)), t = sky(refract(e, n, 0.75)) * 0.5, L = max(u_light, 0.62) * (0.62 + 0.45 * fall(v_w));
  float thin = mix(1.0, mix(1.0, 0.42, v_a), crown), w = (0.035 + 0.80 * f + 0.62 * s + 0.30 * t) * thin + 0.40 * lip;
  w = w / (1.0 + 0.95 * w);
  float al = clamp((0.05 + 0.50 * f + 0.25 * s) * thin + 0.40 * lip, 0.0, 0.85) * go;
  o = vec4(BONE * w * L * go, al);
}`;const DOT_VS=HEAD+PROJ+`
layout(location=0) in vec4 s; uniform vec4 u_at; uniform vec3 u_kind; out float v_a; flat out float v_k; flat out vec3 v_d; // kind, dot's size in px a unit, seed
void main() {
  float T = u_at.z, S = u_at.w, k = u_kind.x; vec3 p = vec3(0.0); float r = 0.0; v_a = 0.0; v_k = k; v_d = vec3(0.0, 1.0, 1.0);
  vec4 h = fract(s + vec4(0.37, 0.71, 0.13, 0.57) * u_kind.z);
  if (k < 0.5) {
    float t = T - 0.05 - 0.24 * h.x, a = 2.0 * PI * h.y, up = (1.6 + 3.1 * h.z * h.z) * sqrt(S * 3.0), go = (0.35 + 1.15 * h.w) * sqrt(S * 3.0), R0 = S * (1.0 + 1.3 * h.x);
    p = vec3(u_at.x + cos(a) * (R0 + go * t), S * 0.5 * h.x + up * t - 5.6 * t * t, u_at.y + sin(a) * (R0 + go * t));
    if (t > 0.0 && p.y > 0.0) { v_a = 0.55 + 0.45 * h.x; r = S * (0.022 + 0.115 * h.w * h.w * h.w * h.w); vec2 m = vec2(cos(a) * go, up - 11.2 * t); float q = length(m) + 1e-4; v_d = vec3(m / q, 1.0 + 0.16 * min(q, 5.0)); r *= v_d.z; }
  } else if (k < 1.5) {
    float t = T - 0.06 - 1.9 * h.x, y0 = -DEEP * clamp((0.06 + 1.9 * h.x) / ${SINK.toFixed(2)}, 0.0, 1.0) * 1.05;
    p = vec3(u_at.x + (h.y - 0.5) * S * 1.5 + 0.05 * sin(t * 9.0 + h.z * 6.0), y0 + t * (0.75 + 0.9 * h.w), u_at.y + (h.z - 0.5) * S * 1.5); p.z += REST_Z * max(0.0, -p.y) / DEEP;
    if (t > 0.0 && p.y < -0.03) { v_a = smoothstep(0.0, 0.12, t) * exp(p.y * 0.25); r = S * (0.030 + 0.070 * h.w * h.w); }
  } else if (k > 2.5) { // what floats in the deep: it says how far down the water goes
    float t = fract(h.x + u_time * 0.005 * (0.4 + h.w)); p = vec3((h.y - 0.5) * 6.4 + 0.2 * sin(u_time * 0.17 + h.z * 9.0), -0.25 - (DEEP - 0.6) * t, REST_Z * t + (h.z - 0.5) * 4.6);
    v_a = smoothstep(0.0, 0.1, t) * (1.0 - smoothstep(0.9, 1.0, t)) * exp(-sq(p.x / 2.3)) * exp(p.y * 0.15) * (0.25 + 0.75 * h.w); r = 0.010 + 0.014 * h.w;
  } else {
    float t = fract(h.x + u_time * (0.010 + 0.014 * h.w));
    p = vec3((h.y - 0.5) * 4.6 + 0.25 * sin(u_time * 0.21 + h.z * 9.0), 5.6 * (1.0 - t) + 0.1, (h.z - 0.5) * 4.0);
    v_a = smoothstep(0.0, 0.12, t) * (1.0 - smoothstep(0.86, 1.0, t)) * exp(-sq(p.x / 1.75)) * (0.35 + 0.65 * h.w); r = 0.010 + 0.012 * h.w;
  }
  gl_Position = v_a > 0.0 ? put(vec3(p.x, (k > 0.5 && k < 1.5) || k > 2.5 ? p.y : u_mir * p.y, p.z)) : vec4(2.0, 2.0, 2.0, 1.0);
  gl_PointSize = clamp(2.0 * r * u_kind.y / max(0.1, gl_Position.w), 1.0, 40.0); if (k < 0.5 || k > 1.5) v_a *= clamp(2.0 * r * u_kind.y / max(0.1, gl_Position.w), 0.25, 1.0);
}`;const DOT_FS=HEAD+`
in float v_a; flat in float v_k; flat in vec3 v_d; out vec4 o;
void main() {
  vec2 q = gl_PointCoord * 2.0 - 1.0; if (v_k < 0.5) { vec2 u = vec2(v_d.x, -v_d.y); q = vec2(dot(q, vec2(-u.y, u.x)) * v_d.z * 1.05, dot(q, u)); q = vec2(-u.y, u.x) * q.x + u * q.y; }
  float r = length(q), in1 = 1.0 - smoothstep(0.86, 1.0, r);
  if (v_k > 1.5) { float g = exp(-r * r * 3.0) * v_a * u_light * 0.42; o = vec4(BONE * g, 0.0); return; }
  // a drop: dark in its middle, a bright foot (the picture in it stands on its head), a spark at its head
  float rim = smoothstep(0.35, 1.0, r), foot = smoothstep(0.1, 0.9, q.y) * 0.75, spark = exp(-sq(length(q - vec2(-0.25, -0.42)) / 0.24)) * 1.5;
  float w = (v_k < 0.5 ? 0.06 + 0.40 * rim + foot + spark : 0.05 + 0.55 * rim + 0.6 * spark) * (0.35 + 0.65 * u_light);
  o = vec4(BONE * w, v_k < 0.5 ? 0.22 : 0.18) * in1 * v_a * (v_k < 0.5 ? 1.0 : 0.8);
}`;const P={floor:0,coin:1,shade:2,water:3,splash:4,dot:5};export const COINWATER_SOURCES=[{vs:FULL_VS,fs:FLOOR_FS},{vs:COIN_VS,fs:COIN_FS},{vs:SHADE_VS,fs:SHADE_FS},{vs:FULL_VS,fs:WATER_FS},{vs:SPLASH_VS,fs:SPLASH_FS},{vs:DOT_VS,fs:DOT_FS}];const qAxis=(x,y,z,a)=>{const s=Math.sin(a/2),l=Math.hypot(x,y,z)||1;return[x/l*s,y/l*s,z/l*s,Math.cos(a/2)]};const qMul=(a,b)=>[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]];const INST=10,DROPS_N=46,BUBBLES_N=26,DUST_N=56,SEG=64;let kept=null;function stage(){const cv=document.createElement("canvas");cv.style.cssText="position:absolute;inset:0;width:100%;height:100%";try{const g=cv.getContext("webgl2",{antialias:true,alpha:false});return g?{cv,g,begun:begin(g,COINWATER_SOURCES)}:null}catch(e){console.warn("coin water unavailable:",e);return null}}export class CoinWater{ok=false;cv;g=null;begun=null;pr=[];un=[];drops;heaps;up;calm;quad=null;seeds=null;skin=null;skinN=0;coinA=null;coinB=null;body=0;live=new Float32Array(NINE*INST);tx=[];fb=[];db=[];soft=null;key="";spread=1;big=1;spots=[];ease=1;slow=0;last=0;static wall=()=>[null,null];hall=[];hallAt=0;hallW=0;bye=0;byeFor=240;static ahead(){if(!kept)kept=stage();return!kept||kept.begun.done()}constructor(heaps,drops,up=()=>0,calm=false){this.heaps=heaps;this.drops=drops;this.up=up;this.calm=calm;const s=kept&&!kept.g.isContextLost()?kept:stage();kept=null;this.cv=s?s.cv:document.createElement("canvas");if(!s)return;this.g=s.g;this.begun=s.begun;try{this.make();this.ok=true}catch(e){console.warn("coin water unavailable:",e)}}vao(set){const g=this.g,v=g.createVertexArray();g.bindVertexArray(v);set(g);g.bindVertexArray(null);return v}make(){const g=this.g;const data=a=>{const b=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,b);g.bufferData(g.ARRAY_BUFFER,a,g.STATIC_DRAW);return b};this.quad=this.vao(()=>{data(new Float32Array([-1,-1,1,-1,-1,1,1,1]));g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0)});const sd=new Float32Array(DUST_N*4);for(let i=0;i<DUST_N;i++)for(let j=0;j<4;j++)sd[i*4+j]=hash(i+1,j+3);this.seeds=this.vao(()=>{data(sd);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,4,g.FLOAT,false,0,0)});const sk=[],A=112,Y=24,pt=(a,y)=>{sk.push(a/A,y/Y)};for(let y=0;y<Y;y++)for(let a=0;a<A;a++){pt(a,y);pt(a+1,y);pt(a+1,y+1);pt(a,y);pt(a+1,y+1);pt(a,y+1)}this.skinN=sk.length/2;this.skin=this.vao(()=>{data(new Float32Array(sk));g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0)});const v=[],T=THICK/2,B=.035,put=(r,y,a,nr,ny)=>{const c=Math.cos(a),s=Math.sin(a);v.push(r*c,y,r*s,nr*c,ny,nr*s)};const band=(r0,y0,r1,y1,nr,ny)=>{for(let i=0;i<SEG;i++){const a=i/SEG*TAU,b=(i+1)/SEG*TAU;put(r0,y0,a,nr,ny);put(r1,y1,a,nr,ny);put(r1,y1,b,nr,ny);put(r0,y0,a,nr,ny);put(r1,y1,b,nr,ny);put(r0,y0,b,nr,ny)}};for(const s of[1,-1]){band(0,s*T,1-B,s*T,0,s);band(1-B,s*T,1,s*(T-B),.7071,.7071*s)}band(1,T-B,1,-(T-B),1,0);this.body=v.length/6;const bd=data(new Float32Array(v)),disc=data(new Float32Array([-1,-1,1,-1,-1,1,1,1]));const kind=(n,use)=>{const buf=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,buf);g.bufferData(g.ARRAY_BUFFER,Math.max(1,n)*INST*4,use);const inst=()=>{g.bindBuffer(g.ARRAY_BUFFER,buf);for(const[l,s,o]of[[2,4,0],[3,4,16],[4,2,32]]){g.enableVertexAttribArray(l);g.vertexAttribPointer(l,s,g.FLOAT,false,INST*4,o);g.vertexAttribDivisor(l,1)}};return{buf,n:0,vao:this.vao(()=>{g.bindBuffer(g.ARRAY_BUFFER,bd);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,3,g.FLOAT,false,24,0);g.enableVertexAttribArray(1);g.vertexAttribPointer(1,3,g.FLOAT,false,24,12);inst()}),shade:this.vao(()=>{g.bindBuffer(g.ARRAY_BUFFER,disc);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);inst()})}};this.coinA=kind(NINE,g.DYNAMIC_DRAW);this.coinB=kind(this.heaps.reduce((a,b)=>a+b,0),g.STATIC_DRAW);this.soft={fb:g.createFramebuffer(),c:g.createRenderbuffer(),d:g.createRenderbuffer()};for(let i=0;i<2;i++){this.tx.push(g.createTexture());this.fb.push(g.createFramebuffer());this.db.push(g.createRenderbuffer())}}lay(W,H){const wide=W/H,half=this.tan(W,H)[0]*(EYE_Z-EYE_IN);this.spread=Math.min(1,half*.66/2.75);this.big=wide<.8?.8:1;const out=[],n=this.heaps.length;for(let j=0;j<n;j++){const c=this.heaps[n-1-j],th=j*1.05+.4,rr=1.3*Math.sqrt(j),hx=Math.cos(th)*rr*1.2,hz=REST_Z+Math.sin(th)*rr,R=.21;for(let i=0;i<c;i++){const q=Math.sqrt((i+.4)/Math.max(6,c)),a=i*2.399963+j,W0=R*.62*Math.sqrt(Math.max(6,c)),y=(1-q)*Math.min(.46,.056*Math.sqrt(c))+.022*hash(i,j),t=.14+.42*hash(i+3,j)*(c>4?1:.2);out.push(hx+Math.cos(a)*q*W0,-DEEP+R*THICK*.5+y,hz+Math.sin(a)*q*W0,R,...qMul(qAxis(0,1,0,a*3),qAxis(Math.cos(a*2),0,Math.sin(a*2),t)),Math.floor(hash(i,j+9)*4),.62+.3*hash(i,j+5))}}const g=this.g,B=this.coinB;if(B){B.n=out.length/INST;if(B.n){g.bindBuffer(g.ARRAY_BUFFER,B.buf);g.bufferSubData(g.ARRAY_BUFFER,0,new Float32Array(out))}}const lie=[];for(let i=0;i<out.length;i+=INST)lie.push([out[i],out[i+1],out[i+2],out[i+3]]);const at=i=>{const last=this.drops.length-1,a=i*2.399963+1.4,r=i===last?0:Math.sqrt((last-i+.9)/(last+.9))*2.5,z0=Math.sin(a)*r*(this.spread<.8?1.15:.92);return[Math.cos(a)*r*1.1*this.spread,z0>0?z0*.6:z0]};const bed=this.drops.map((_,i)=>{const[x,z]=at(i);return[x*1.75+(hash(i,1)-.5)*1.6,z*1.5+(hash(i,2)-.5)*3.2]});for(let k=0;k<40;k++)for(let i=0;i<bed.length;i++)for(let j=0;j<i;j++){const dx=bed[i][0]-bed[j][0],dz=(bed[i][1]-bed[j][1])*.36,q=Math.hypot(dx,dz)+.001,over=1.02*this.big-q;if(over>0){const p=over/q*.5;bed[i][0]+=dx*p;bed[j][0]-=dx*p;bed[i][1]+=dz*p/.36*.5;bed[j][1]-=dz*p/.36*.5}}this.spots=this.drops.map((_,i)=>{const[x,z]=at(i),R=R_COIN*this.big,rx=bed[i][0],rz=REST_Z+bed[i][1];let ry=-DEEP+R*(THICK*.5+.75*Math.sin(-lean(i)));for(const[a1,b1,c1,r1]of lie)if(Math.hypot(rx-a1,rz-c1)<(R+r1)*.92)ry=Math.max(ry,b1+(R+r1)*THICK*.5+.012);lie.push([rx,ry,rz,R]);return{x,z,r:R,rx,ry,rz}})}tan(W,H){const t=Math.tan((W/H<.8?21.5:18)*Math.PI/180);return[t*W/H,t]}coin(i,s){const d=this.drops[i],p=this.spots[i],a=s-d.drop/1e3,fall=(d.touch-d.drop)/1e3,u=s-d.touch/1e3;if(a<0)return null;const face=hash(i,7)*TAU,ax=[Math.cos(face*.31+.2),0,Math.sin(face*.31+.2)*.45],ninth=i===this.drops.length-1,w=ninth?4.4:8.5,w0=ninth?-.95:i*1.3,end=w*fall+w0;if(u<0){const k2=a/fall,y0=6.4;return{x:p.x,y:y0*(1-k2*k2)+p.r*.2*k2*k2,z:p.z,q:qMul(qAxis(...ax,w*a+w0),qAxis(0,1,0,face))}}const k=clamp(u/SINK),e=.42*(1-(1-k)*(1-k))+.58*k,rock=Math.sin(u*4.4+i*1.7)*smooth(u/.35)*(1-smooth((u-SINK*.82)/(SINK*.18)));const flat=Math.round((end+1.4)/Math.PI)*Math.PI+Math.sign(ax[0])*lean(i),turn=mix(end+2.2*(1-Math.exp(-u/.35))*(1-k),flat,smooth(k*1.15));return{x:mix(p.x,p.rx,e)+rock*.16,y:mix(0,p.ry,e),z:mix(p.z,p.rz,e)+rock*.05,q:qMul(qMul(qAxis(0,0,1,-rock*.55),qAxis(...ax,turn)),qAxis(0,1,0,face+u*.4*(1-k)))}}pads(w,h){const g=this.g;[1,.5].forEach((k,i)=>{const a=Math.max(2,Math.round(w*k)),b=Math.max(2,Math.round(h*k));g.bindTexture(g.TEXTURE_2D,this.tx[i]);g.texImage2D(g.TEXTURE_2D,0,g.RGBA8,a,b,0,g.RGBA,g.UNSIGNED_BYTE,null);for(const[p,v]of[[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D,p,v);g.bindRenderbuffer(g.RENDERBUFFER,this.db[i]);g.renderbufferStorage(g.RENDERBUFFER,g.DEPTH_COMPONENT16,a,b);g.bindFramebuffer(g.FRAMEBUFFER,this.fb[i]);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,this.tx[i],0);g.framebufferRenderbuffer(g.FRAMEBUFFER,g.DEPTH_ATTACHMENT,g.RENDERBUFFER,this.db[i])});const m=this.soft;if(!m)return;const n=Math.min(4,g.getParameter(g.MAX_SAMPLES));g.bindFramebuffer(g.FRAMEBUFFER,m.fb);g.bindRenderbuffer(g.RENDERBUFFER,m.c);g.renderbufferStorageMultisample(g.RENDERBUFFER,n,g.RGBA8,w,h);g.framebufferRenderbuffer(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.RENDERBUFFER,m.c);g.bindRenderbuffer(g.RENDERBUFFER,m.d);g.renderbufferStorageMultisample(g.RENDERBUFFER,n,g.DEPTH_COMPONENT16,w,h);g.framebufferRenderbuffer(g.FRAMEBUFFER,g.DEPTH_ATTACHMENT,g.RENDERBUFFER,m.d);if(g.checkFramebufferStatus(g.FRAMEBUFFER)!==g.FRAMEBUFFER_COMPLETE)this.soft=null}frame(el){const g=this.g,A=this.coinA,B=this.coinB;if(!g||!A||!B||!this.begun||!this.ok)return;if(g.isContextLost()){this.ok=false;return}if(!this.pr.length)try{COINWATER_SOURCES.forEach((_,i)=>{this.un.push({});this.pr.push(this.begun.take(i,this.un[i]))})}catch(e){console.warn("coin water unavailable:",e);this.ok=false;return}const rc=this.cv.getBoundingClientRect(),W=this.cv.clientWidth||rc.width,H=this.cv.clientHeight||rc.height;if(W<8||H<8)return;const now=performance.now(),dt=now-this.last;this.last=now;if(el>400&&dt>0&&dt<500){this.slow=dt>38?this.slow+1:Math.max(0,this.slow-2);if(this.slow>20&&this.ease>.6){this.slow=0;this.ease*=.75}}const dpr=Math.min(devicePixelRatio||1,W*H>7e5?1.5:2)*this.ease,w=Math.round(W*dpr),h=Math.round(H*dpr),key=w+"x"+h;if(key!==this.key){this.key=key;this.hallW=0;this.cv.width=w;this.cv.height=h;this.pads(w,h);this.lay(W,H)}const s=el/1e3,end=this.drops[this.drops.length-1].touch/1e3;const c=this.calm?0:1,go=smooth(s/(end+3)),rise=smooth((s-end-1.3)/3.6),ex=c*.2*Math.sin(s*.31)*(1-rise),ez=EYE_Z-EYE_IN*(c?go:.6)-c*1.15*rise,ey=ez*FLAT/Math.sqrt(1-FLAT*FLAT);const[tx,ty]=this.tan(W,H),pitch=-.2,F=[-ex/14,Math.sin(pitch),-Math.cos(pitch)],fl=Math.hypot(...F);F[0]/=fl;F[1]/=fl;F[2]/=fl;const rl=Math.hypot(F[0],F[2]),R=[-F[2]/rl,0,F[0]/rl],U=[R[1]*F[2]-R[2]*F[1],R[2]*F[0]-R[0]*F[2],R[0]*F[1]-R[1]*F[0]];const vw=innerWidth,vh=innerHeight,plate=Math.min(.42*vh,(vw<560?.44:.36)*vw),line=H/2-38-this.up(vw,vh)+.37*plate+.035*H;const q=[-ex,-ey,-ez],z=q[0]*F[0]+q[1]*F[1]+q[2]*F[2],y=(q[0]*U[0]+q[1]*U[1]+q[2]*U[2])/z/ty,shift=1-2*line/H-y;let light=.66*smooth(s/.8)+.45*rise;const hits=new Float32Array((NINE+1)*4),rest=new Float32Array(NINE*4);this.drops.forEach((d,i)=>{const u=s-d.touch/1e3,p=this.spots[i],ninth=i===this.drops.length-1,S=ninth?1.3:1;if(u<=0)return;light+=.095*smooth(u/.5)*(ninth?2.4:1)+(ninth?.34:.12)*Math.exp(-u*(ninth?1.5:3))*smooth(u/.05);hits.set([p.x,p.z,u,S],i*4);if(u>SINK*.94)rest.set([p.rx,p.rz,u-SINK*.94,S],i*4)});if(s>end+1.32){const p=this.spots[this.spots.length-1];hits.set([p.x+.07,p.z,s-end-1.32,.95],NINE*4)}const L=this.live,deep=new Float32Array(NINE*4);A.n=0;let air=false;this.drops.forEach((d,i)=>{const m=this.coin(i,s);if(!m)return;const p=this.spots[i];const u=s-d.touch/1e3-SINK;L.set([m.x,m.y,m.z,p.r,...m.q,i%4,u>-.2?1+1.6*smooth((u+.2)/.35)*Math.exp(-Math.max(0,u)*.9):1],A.n*INST);if(u>-SINK)deep.set([m.x,m.y,m.z,smooth((u+SINK)/.25)*(u>0?.12+.88*Math.exp(-u*.9):1)],i*4);A.n++;if(m.y>-p.r)air=true});g.bindBuffer(g.ARRAY_BUFFER,A.buf);if(A.n)g.bufferSubData(g.ARRAY_BUFFER,0,L.subarray(0,A.n*INST));const use=(k,mir=1)=>{const n2=this.un[k];g.useProgram(this.pr[k]);g.uniform3f(n2.u_eye,ex,ey,ez);g.uniform3fv(n2.u_F,F);g.uniform3fv(n2.u_R,R);g.uniform3fv(n2.u_U,U);g.uniform4f(n2.u_cam,tx,ty,shift,2*ty/h);g.uniform1f(n2.u_time,s+20);g.uniform1f(n2.u_light,light);if(n2.u_hit)g.uniform4fv(n2.u_hit,hits);if(n2.u_mir)g.uniform1f(n2.u_mir,mir);return n2};const coins=(wet,mir,heaps)=>{g.disable(g.BLEND);g.enable(g.DEPTH_TEST);const n2=use(P.coin,mir);g.uniform1f(n2.u_wet,wet);for(const k of heaps?[A,B]:[A])if(k.n){g.bindVertexArray(k.vao);g.drawArraysInstanced(g.TRIANGLES,0,this.body,k.n)}};const dots=(kind,count,mir,i)=>{const n2=use(P.dot,mir),p=this.spots[i]||this.spots[0];g.uniform4f(n2.u_at,p.x,p.z,i<0?0:s-this.drops[i].touch/1e3,p.r);g.uniform3f(n2.u_kind,kind,h/2/ty*(mir<0?.5:1),i+1);g.bindVertexArray(this.seeds);g.drawArrays(g.POINTS,0,count)};const splashes=mir=>{g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);g.enable(g.DEPTH_TEST);g.depthMask(false);this.drops.forEach((d,i)=>{const u=s-d.touch/1e3,p=this.spots[i];if(u<=0||u>1.7)return;for(const what of[0,1]){if(what===0?u>.58:u<.36||u>1.16)continue;const n2=use(P.splash,mir);g.uniform4f(n2.u_at,p.x,p.z,u,p.r);g.uniform2f(n2.u_what,what,i*1.7);g.bindVertexArray(this.skin);g.enable(g.CULL_FACE);for(const f of[g.FRONT,g.BACK]){g.cullFace(mir>0?f:f===g.FRONT?g.BACK:g.FRONT);g.drawArrays(g.TRIANGLES,0,this.skinN)}g.disable(g.CULL_FACE)}dots(0,i===this.drops.length-1?DROPS_N+14:DROPS_N,mir,i)});g.depthMask(true)};g.bindFramebuffer(g.FRAMEBUFFER,this.soft?this.soft.fb:this.fb[0]);g.viewport(0,0,w,h);g.depthMask(true);g.disable(g.BLEND);g.disable(g.DEPTH_TEST);g.clearColor(0,0,0,1);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);const fl0=use(P.floor);g.uniform4fv(fl0.u_rest,rest);g.bindVertexArray(this.quad);g.drawArrays(g.TRIANGLE_STRIP,0,4);g.enable(g.BLEND);g.blendFuncSeparate(g.SRC_ALPHA,g.ONE_MINUS_SRC_ALPHA,g.ZERO,g.ONE);use(P.shade);for(const k of[B,A])if(k.n){g.bindVertexArray(k.shade);g.drawArraysInstanced(g.TRIANGLE_STRIP,0,4,k.n)}coins(1,1,true);g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);g.depthMask(false);this.drops.forEach((d,i)=>{const u=s-d.touch/1e3;if(u>0&&u<5)dots(1,BUBBLES_N,1,i)});dots(3,DUST_N,1,-1);g.depthMask(true);if(this.soft){g.bindFramebuffer(g.READ_FRAMEBUFFER,this.soft.fb);g.bindFramebuffer(g.DRAW_FRAMEBUFFER,this.fb[0]);g.blitFramebuffer(0,0,w,h,0,0,w,h,g.COLOR_BUFFER_BIT,g.NEAREST)}g.bindFramebuffer(g.FRAMEBUFFER,this.fb[1]);g.viewport(0,0,Math.max(2,Math.round(w*.5)),Math.max(2,Math.round(h*.5)));g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);if(air)coins(0,-1,false);splashes(-1);g.bindFramebuffer(g.FRAMEBUFFER,null);g.viewport(0,0,w,h);g.disable(g.BLEND);g.disable(g.DEPTH_TEST);g.clear(g.DEPTH_BUFFER_BIT);const n=use(P.water);g.uniform4fv(n.u_sink,deep);for(const[i,k]of[[0,"u_under"],[1,"u_over"]]){g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,this.tx[i]);g.uniform1i(n[k],i)}g.activeTexture(g.TEXTURE0);if(COINHALL_ON)this.wallUp(n,s,W/H,tx,px=>{const v=(1-2*px/H-shift)*ty;return ey+(F[1]+U[1]*v)/-(F[2]+U[2]*v)*(26+ez)});g.bindVertexArray(this.quad);g.drawArrays(g.TRIANGLE_STRIP,0,4);if(air)coins(0,1,false);splashes(1);g.disable(g.DEPTH_TEST);g.blendFunc(g.ONE,g.ONE);g.enable(g.BLEND);dots(2,DUST_N,1,-1);g.bindVertexArray(null)}wallUp(n,s,wide,tx,highAt){const g=this.g,[pic,win]=CoinWater.wall();if(!this.hall.length&&pic&&win){[pic,win].forEach((p,i)=>{const t=g.createTexture();g.activeTexture(g.TEXTURE2+i);g.bindTexture(g.TEXTURE_2D,t);if(i)g.texImage2D(g.TEXTURE_2D,0,g.RGB8,g.RGB,g.UNSIGNED_BYTE,p);else g.texImage2D(g.TEXTURE_2D,0,g.R8,g.RED,g.UNSIGNED_BYTE,p);g.generateMipmap(g.TEXTURE_2D);for(const[k,v]of[[g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D,k,v);this.hall.push(t)});this.hallAt=s}if(!this.hall.length){g.uniform4f(n.u_hall,26,43,.5,0);return}this.hall.forEach((t,i)=>{g.activeTexture(g.TEXTURE2+i);g.bindTexture(g.TEXTURE_2D,t);g.uniform1i(i?n.u_win:n.u_pic,2+i)});g.activeTexture(g.TEXTURE0);const far=26,off=far+EYE_Z-EYE_IN,gate=wide<1.15,last=this.drops.length-1;const AT=gate?[[.376,.565],[.369,.494],[.361,.408],[.416,.337],[.518,.267],[.612,.337],[.643,.416],[.667,.486],[.682,.565]]:[.22,.298,.376,.455,.525,.604,.682,.761,.855].map(x=>[x,.565]);const by=this.drops.map((_,i)=>i).filter(i=>i<last).sort((a,b)=>this.spots[a].x-this.spots[b].x);by.splice(4,0,last);const lamp=new Float32Array(27);const done=s-this.drops[last].touch/1e3-.3;by.forEach((c,k)=>{const u=s-this.drops[c].touch/1e3-.22,a=done-Math.abs(k-4)*.13;lamp.set([AT[k][0],AT[k][1],u<=0?0:smooth(u/.55)*(.72+.55*Math.exp(-u*1.6))+(k!==4&&a>0?.42*smooth(a/.22)*Math.exp(-a*1.7):0)+.1*smooth(done/1.6)],k*3)});g.uniform3fv(n.u_lamp,lamp);if(!this.hallW)this.hallW=gate?Math.min(2*tx*off/.385,highAt(66)/((HALL_FOOT-.267+.026)*HALL_HIGH)):Math.min(1.12*2*tx*off,highAt(40)/((.709-.565+.034)*HALL_HIGH));g.uniform4f(n.u_hall,far,this.hallW,gate?.521:.525,smooth((s-this.hallAt+(this.hallAt<.5?2:0))/1.2)*(this.bye?1-smooth((performance.now()-this.bye)/this.byeFor):1))}free(){const g=this.g;this.g=null;if(g){const x=g.getExtension("WEBGL_lose_context");if(x)x.loseContext()}}}
