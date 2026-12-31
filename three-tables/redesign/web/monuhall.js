import{begin}from"./linkahead.js";import{HALL_FN}from"./tablehall.js";import{MASON_ON,strokes}from"./mason.js";const TOWERLIT=1;const TL_=typeof location==="undefined"?null:new URLSearchParams(location.search).get("towerlit");export const TOWERLIT_ON=TOWERLIT===1?TL_!=="0":TL_==="1";const TOWERSTAIR=1;const TS_=typeof location==="undefined"?null:new URLSearchParams(location.search).get("towerstair");export const TOWERSTAIR_ON=TOWERLIT_ON&&(TOWERSTAIR===1?TS_!=="0":TS_==="1");const LOSTWALL=1;const LW_=typeof location==="undefined"?null:new URLSearchParams(location.search).get("lostwall");export const LOSTWALL_ON=LOSTWALL===1?LW_!=="0":LW_==="1";const EDGELIGHT=1;const EL_=typeof location==="undefined"?null:new URLSearchParams(location.search).get("edgelight");export const EDGELIGHT_ON=EDGELIGHT===1?EL_!=="0":EL_==="1";const STAIRTURN=1;const ST_=typeof location==="undefined"?null:new URLSearchParams(location.search).get("stairturn");export const STAIRTURN_ON=STAIRTURN===1?ST_!=="0":ST_==="1";export const PIER={F:1200,EH:560,CZ:33,PY:82,MZ:1888,MR:92,DH:118,TH:226,BASE:25,Z:1722,HZ:282,HX:120,FZ:1571,FS:50,WL:-72,ZF:2010,BX:130,BZ:1430,BY:-14,col:i=>-523.5+349*i,pier:i=>-523.5+349*i+(i===1?-14:i===2?14:0)};const VS="#version 300 es\nlayout(location=0) in vec2 q;void main(){gl_Position=vec4(q,0.,1.);}";const COMMON=`#version 300 es
precision highp float; precision highp int;
uniform vec2 u_res; uniform vec3 u_cam;    // the middle, the horizon (px, y down), px a unit at the lens
uniform float u_cx;                        // the eye's x
uniform vec4 u_mon, u_up, u_drop, u_lamp;  // each lane: stones (-1 none), the pier's rise, the newest stone's height over its place, its temple's lamp
uniform int u_l;                           // the lanes, 4 (a number the compiler cannot unroll by)
uniform float CZ;                          // where the eye stands along the hall
const float F = 1200.0, EH = 560.0, WL = -72.0, PY = 82.0, MZ = 1888.0, MR = 92.0, DH = 118.0, ZF = 2010.0, FZ = 1571.0, FS = 50.0;
const vec3 BONE = vec3(1.0, 0.965, 0.905), ACC = vec3(0.902, 0.302, 0.161), LAMP = vec3(1.0, 0.90, 0.74), WARM = vec3(1.0, 0.985, 0.95);
float h21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }
float of(vec4 v, float i) { return i < 0.5 ? v.x : i < 1.5 ? v.y : i < 2.5 ? v.z : v.w; }
float col(float i) { return -523.5 + 349.0 * i; }
float pier(float i) { return col(i) + (i > 0.5 && i < 2.5 ? (i < 1.5 ? -14.0 : 14.0) : 0.0); }
vec3 tone(vec3 c) { c = max(c, 0.0); c /= 1.0 + 0.42 * max(c.r, max(c.g, c.b)); return pow(c, vec3(0.86)); }
vec3 ray(vec2 px) { return vec3((px.x - u_cam.x) / u_cam.z, (u_cam.y - px.y) / u_cam.z, F); }
/** where a finished temple's lamp burns */
vec3 lampAt(float i) { return vec3(col(i), of(u_up, i) + of(u_drop, i) + PY + 25.0 + 3.0 * DH + 80.0, MZ); }
`;const FAR_FS=COMMON+`
uniform int u_n; out vec4 o_;
`+HALL_FN+`
vec3 far(vec3 p, vec3 n, float u) {
  float al = 0.27 * (0.8 + 0.25 * vn(p.xy * 0.02 + p.z * 0.01) + 0.2 * vn(vec2(p.x + p.z, p.y) * 0.15));
  if (hi == 1.0) {
    float X = hc.x > 0.0 ? 1.0 : -1.0, row = abs(hc.x) > 1400000.0 ? 1.0 : 0.0, zi = hc.y, h = p.y + 318.0, e = min(fract(h / 296.0), 1.0 - fract(h / 296.0)) * 296.0; vec2 q = vec2(p.x - X * (row > 0.5 ? 1730.0 : 1110.0), p.z - 1080.0 - 540.0 * zi);
    al *= (1.0 - 0.55 * (1.0 - smoothstep(1.5, 4.0 + u, e))) * (1.0 - 0.45 * exp(-(590.0 - p.y) / 34.0));
    if (h > 296.0 && h < 592.0) { vec2 g = vec2(atan(q.x, q.y) / 3.14159265 * 4.0, h / 74.0); float w = 0.02 + u / 74.0; al *= 1.0 - 0.52 * (1.0 - smoothstep(0.095 - w, 0.095 + w, mot(fract(g), step(0.5, h21(floor(g) + zi * 7.0)), mod(zi + row + hc.z, 4.0)))); }
  } else if (hi == 3.0) { if (n.y > 0.9) al *= 0.30; } else if (hi == 4.0) al *= hc.x > 0.5 ? 0.28 : 0.40; else if (hi == 5.0) al *= 1.0 - 0.5 * blocks(p.xy, vec2(170.0, 80.0), 5.0 + u);
`+(MASON_ON?`  if (hi == 3.0) al *= 0.62; if (hi > 2.5 && abs(n.y) < 0.9) al *= ${strokes("p.x + p.z","p.y","u","96.0")};
  if (hi == 1.0) { float X = hc.x > 0.0 ? 1.0 : -1.0, row = abs(hc.x) > 1400000.0 ? 1.0 : 0.0, th = atan(p.x - X * (row > 0.5 ? 1730.0 : 1110.0), p.z - 1080.0 - 540.0 * hc.y); al *= ${strokes("th * 78.0","p.y","u","96.0",.22,"floor((p.y + 318.0) / 296.0) * 3.0 + hc.y + row * 7.0 + hc.z")}; }
`:"")+`  al *= 0.10 + 0.90 * smoothstep(1770.0, 1830.0, p.z + max(560.0 - p.y, 0.0) * 4.0);
  vec3 lm = vec3(0.0); float b = smoothstep(-420.0, 900.0, p.y);
  for (int i = 0; i < u_l; i++) { float k = of(u_lamp, float(i)); if (k <= 0.0) continue; vec3 q = lampAt(float(i)) - p; float e = length(q); lm += LAMP * 3.0 * k * (max(dot(n, q / e), 0.0) * 0.85 + 0.15) * exp(-e / 420.0); }
  al += 0.10 * exp(-max(p.y - WL, 0.0) / 3.5);
  return (WARM * (0.10 + 0.80 * b * b) * (0.18 + 0.95 * max(dot(n, normalize(vec3(-p.x, 700.0, 1500.0 - p.z))), 0.0)) + lm) * al * (0.35 + 0.65 * smoothstep(-430.0, -150.0, p.y)) * (1.0 - smoothstep(800.0, 1040.0, p.y)) * exp(-max(p.z - 1700.0, 0.0) / 1700.0);
}
void main() {
  vec4 a = vec4(0.0);
  for (int j = 0; j < u_n; j++) {
    vec2 f = floor(gl_FragCoord.xy) + (u_n < 2 ? vec2(0.5) : vec2(fract(0.5 + float(j) * 0.7549), fract(0.5 + float(j) * 0.5698)));
    vec3 o = vec3(u_cx, EH, CZ), d = normalize(ray(vec2(f.x, u_res.y - f.y))), c = vec3(0.004); float tw = 1e9, k = 1.0, st = 1.0;
    // (over the water a column stands on its own; under its line it is that same column turned over: the ray is turned there, once)
    if (d.y < 0.0) { tw = (WL - EH) / d.y; }
    vec3 q = o, e = d; hall(q, e);
    if (tw < ht) { float s = 1.0 + d.y; st = 0.0; k = (0.30 + 0.70 * s * s) * 0.95 * exp(-max(tw - 2200.0, 0.0) / 2300.0); q = o + d * tw; e.y = -d.y; hall(q, e); c = vec3(0.0); }
    if (hi > 0.0) c = far(q + e * ht, hn, (ht + (st < 0.5 ? tw : 0.0)) / (u_cam.z * F));
    a += vec4(tone(c * k + (st < 0.5 ? 0.0035 : 0.0)), st);
  }
  a /= float(u_n); o_ = vec4(a.rgb + (h21(gl_FragCoord.xy) - 0.5) / 200.0, a.a);
}`;const SCENE_FS=COMMON+`
uniform int u_n, u_b;                      // looks a pixel; the thing itself and what it gives back, 2
`+(TOWERLIT_ON?"uniform float u_tw; uniform vec4 u_nl, u_tf, u_tg; const vec3 LIT = vec3(1.0, 0.955, 0.885);\n":"")+`uniform vec4 u_act, u_shut, u_wr;          // the lamp's share a lane; how far its seats have closed; the arches' sheet on the window (px)
uniform vec3 u_seat; uniform vec2 u_aim;   // the coin's stone; the lamp's x and its cone
uniform ivec4 u_pat, u_rm, u_cr;           // the tiles each pier is laid from
uniform sampler2D u_wall, u_far; out vec4 o_;
uniform vec4 u_own; uniform vec4 u_or; uniform sampler2D u_osh;   // HALLPULL: the wall the rides left standing: how much of it, its top, how far its fifth arch has gone down into the water, its arches' crown; where its sheet hangs (px)
`+HALL_FN+`
/** a flat round, seen from over it or from under it */
void disk(vec3 o, vec3 d, vec4 k, vec3 c) {
  float t = (k.x - o.y) / d.y; vec2 p = o.xz + d.xz * t; float q = dot(p, p);
  if (t < 0.02 || t > ht || q > k.y * k.y || q < k.z * k.z) return;
  ht = t; hn = vec3(0.0, -sign(d.y), 0.0); hi = k.w; hc = c;
}
// THE PARTS, in tables: a round is y from, y to, its radius from, to, then how far its face rounds over and what it is; a flat is its
// y, its radius, the hole in it and what it is. The first two of each are the column's base, the rest the temple on its third drum
const vec4 RD[8] = vec4[8](vec4(0.0, 16.0, 116.0, 116.0), vec4(16.0, 25.0, 103.0, 103.0), vec4(0.0, 14.0, 101.0, 101.0), vec4(14.0, 23.0, 93.0, 93.0), vec4(23.0, 134.0, 42.0, 42.0), vec4(133.0, 149.0, 88.0, 88.0), vec4(149.0, 157.0, 100.0, 100.0), vec4(157.0, 214.0, 97.0, 4.0));
const vec2 RE[8] = vec2[8](vec2(1.0, 13.0), vec2(1.0, 13.0), vec2(0.5, 16.0), vec2(0.5, 16.0), vec2(0.0, 17.0), vec2(0.3, 16.0), vec2(0.5, 16.0), vec2(0.0, 18.0));
const vec4 DD[6] = vec4[6](vec4(16.0, `+(TOWERSTAIR_ON?"116.0":"113.0")+`, 90.0, 13.0), vec4(25.0, `+(TOWERSTAIR_ON?"103.0":"101.0")+`, 0.0, 13.0), vec4(14.0, `+(TOWERSTAIR_ON?"101.0":"100.0")+`, 60.0, 16.0), vec4(23.0, `+(TOWERSTAIR_ON?"93.0":"92.0")+`, 30.0, 16.0), vec4(133.0, 88.0, 0.0, 16.0), vec4(149.0, 100.0, 86.0, 16.0));
const vec4 RS[3] = vec4[3](vec4(31.0, 126.0, 8.8, 7.5), vec4(23.0, 31.0, 11.5, 11.5), vec4(125.0, 133.0, 8.5, 13.0));
const vec3 BC[5] = vec3[5](vec3(0.0, -200.0, 1722.0), vec3(0.0, -214.0, 1722.0), vec3(0.0, 37.0, 1888.0), vec3(0.0, -127.0, 2100.0), vec3(0.0, -197.0, 0.0));
const vec3 BH[5] = vec3[5](vec3(120.0, 200.0, 282.0), vec3(130.0, 200.0, 292.0), vec3(118.0, 45.0, 112.0), vec3(742.0, 130.0, 96.0), vec3(0.0, 200.0, 0.0));
const float BI[5] = float[5](10.0, 11.0, 12.0, 20.0, 19.0);
/** where a point of the arches' face lies on their sheet, and the sheet there */
vec4 ownSheet(vec3 p) {
  if (p.x > 733.0) { p.y += u_own.z; if (p.y > u_own.y) return vec4(0.0); }
  vec2 px = vec2(u_cam.x + (p.x - u_cx) * u_cam.z * F / (p.z - CZ), u_cam.y - (p.y - EH) * u_cam.z * F / (p.z - CZ)), q = (px - u_or.xy) / u_or.zw;
  return q.x > 0.0 && q.x < 1.0 && q.y > 0.0 && q.y < 1.0 ? textureLod(u_osh, vec2(q.x, 1.0 - q.y), 0.0) : vec4(0.0);
}
vec4 sheet(vec3 p) {
  vec2 px = vec2(u_cam.x + (p.x - u_cx) * u_cam.z * F / (p.z - CZ), u_cam.y - (p.y - EH) * u_cam.z * F / (p.z - CZ)), q = (px - u_wr.xy) / u_wr.zw;
  return q.x > 0.0 && q.x < 1.0 && q.y > 0.0 && q.y < 1.0 ? textureLod(u_wall, vec2(q.x, 1.0 - q.y), 0.0) : vec4(0.0);
}
`+(TOWERSTAIR_ON?`/** THE STAIR of a stone: a turn of steps round its drum, from y0 up to y1; it begins and ends behind it. Over the steps it is cut, under them it runs smooth. The ray is
 *  walked through the ring they stand in, then the place is found closer; what it came from tells the face it meets */
const float SO = 115.0, SI = 87.0, NS = 18.0, TK = 9.0;
/** how deep a point lies in it (over 0 = in the stone); s = its step, its height over that step's top */
float tread(vec3 p, float y0, float y1, out vec2 s) {
  float f = fract(atan(p.x, -p.z) / 6.2831853 + 0.5), k = floor(f * NS), top = (k + 1.0) / NS * DH, y = mod(p.y - y0, DH), a = min(top - y, y - f * DH + TK); s = vec2(k, y - top);
  if (p.y + DH - y < y1) { float b = min(top + DH - y, y - (f + 1.0) * DH + TK); if (b > a) { a = b; s.y = y - top - DH; } }
  return p.y < y0 || p.y > y1 ? -1.0 : min(a, SO - length(p.xz));
}
void stairs(vec3 o, vec3 d, float y0, float y1, vec3 k) {
  float a = dot(d.xz, d.xz), b = dot(o.xz, d.xz), c = dot(o.xz, o.xz), h = b * b - a * (c - SO * SO), q = b * b - a * (c - SI * SI); if (h <= 0.0) return;
  float tc = (-b - sqrt(h)) / a, t2 = q > 0.0 ? (-b - sqrt(q)) / a : (-b + sqrt(h)) / a, ya = (y0 - o.y) / d.y, yb = (y1 - o.y) / d.y, t1 = max(max(tc, min(ya, yb)), 0.02); t2 = min(min(t2, max(ya, yb)), ht); if (t1 >= t2) return;
  float s = (t2 - t1) / 22.0, t = t1 + 0.02; vec2 e, g; bool on = false; int n0 = 0;
  for (int i = 0; i < u_l * 5 + 3; i++) { if (tread(o + d * t, y0, y1, e) > 0.0) { on = true; break; } t += s; n0++; }
  if (!on || t > ht) return;
  vec3 n = vec3(0.0, -sign(d.y), 0.0), p = o + d * t; float r = length(p.xz); vec3 ou = vec3(p.x, 0.0, p.z) / r;
  if (n0 > 0) {
    float lo = t - s, hi2 = t; for (int i = 0; i < u_l * 2; i++) { float m = (lo + hi2) * 0.5; if (tread(o + d * m, y0, y1, e) > 0.0) hi2 = m; else lo = m; }
    t = hi2; p = o + d * t; tread(p, y0, y1, e); tread(o + d * lo, y0, y1, g); r = length(p.xz); ou = vec3(p.x, 0.0, p.z) / r;
    n = g.y > 0.0 && g.x == e.x ? vec3(0.0, 1.0, 0.0) : g.x != e.x && dot(vec3(-p.z, 0.0, p.x), d) > 0.0 ? vec3(p.z, 0.0, -p.x) / r : g.y > 0.0 ? vec3(0.0, 1.0, 0.0) : normalize(ou * 0.3 - vec3(0.0, 1.0, 0.0));
  } else if (t1 == tc) n = ou;
  ht = t; hn = n; hi = 14.5; hc = k;
}
`:"")+`void scene(vec3 o, vec3 d) {
  ht = 1e9; hi = 0.0; hc = vec3(0.0); float dl = length(d.xz);
  for (int i = 0; i <= u_l; i++) {        // the four lanes, then the quay the wall stands on and the coin's stone
    float L = float(i), n = i < u_l ? of(u_mon, L) : 0.0; if (n < -0.5) continue;
    bool ln = i < u_l; float up = ln ? of(u_up, L) : 0.0, dr = ln ? of(u_drop, L) : 0.0, X = ln ? col(L) : 0.0; vec3 k = vec3(L, n, 0.0);
    // (a ray that passes the lane by asks nothing more of it)
    vec2 m = 1.0 / d.xz, e = m * (o.xz - vec2(X, 1722.0)), b = abs(m) * vec2(152.0, 300.0), t1 = -e - b, t2 = -e + b; if (ln && max(t1.x, t1.y) > min(t2.x, t2.y)) continue;
    for (int j = ln ? 0 : 3; j < (ln ? 3 : 5); j++) {
      vec3 c = BC[j], h = BH[j]; if (ln) c += vec3(j < 2 ? pier(L) : X, up, 0.0); else if (j == 4) { if (u_seat.x <= 0.0) break; c.x = u_cx; c.z = (u_seat.y + u_seat.z) * 0.5; h.x = u_seat.x; h.z = (u_seat.z - u_seat.y) * 0.5; }
      box(o - c, d, h, BI[j], k);
    }
    if (!ln) break;
    vec3 q = o - vec3(X, up + PY, MZ); if (abs(q.x * d.z - q.z * d.x) > 122.0 * dl) continue;
    float a = min(dr > 0.0 ? n - 1.0 : n, 3.0), y = 25.0 + a * DH, r = MR - 0.012 * y; vec3 t = q - vec3(0.0, 25.0 + 3.0 * DH + dr, 0.0); bool tp = n > 3.5;
    for (int j = 0; j < (tp ? u_l * 2 : 2); j++) round_(j < 2 ? q : t, d, RD[j].x, RD[j].y, RD[j].z, RD[j].w, RE[j].x, RE[j].y, k);
    for (int j = 0; j < (tp ? u_l + 2 : 2); j++) disk(j < 2 ? q : t, d, DD[j], k);
    for (int j = 0; j < (tp ? u_l * 6 : 0); j++) {      // its eight columns: a shaft, a foot and a head each
      float w = (float(j / 3) + 0.5) * 0.7853982; vec3 c = t - vec3(sin(w) * 74.0, 0.0, cos(w) * 74.0); vec4 z = RS[j % 3];
      if (abs(c.x * d.z - c.z * d.x) < 14.0 * dl) round_(c, d, z.x, z.y, z.z, z.w, j % 3 == 1 ? 1.0 : 0.0, 16.0, k);
    }
    // the drums that stand, and the newest one on its way down: its round, its top, its underside
    for (int j = 0; j < (dr > 0.0 && !tp ? 2 : 1); j++) {
      vec3 w = q; float y0 = 25.0, y1 = y, r1 = r; if (j == 1) { w.y -= y + dr; y0 = 0.0; y1 = DH; r1 = r - 1.4; k.z = 1.0; } else if (a < 0.5) continue;
      round_(w, d, y0, y1, j == 1 ? r : MR, r1, 0.0, 14.0, k);
      if (d.y < 0.0 ? !tp || dr > 0.0 : j == 1) disk(w, d, vec4(d.y < 0.0 ? y1 : 0.0, r1, 0.0, 15.0), k);
`+(TOWERSTAIR_ON?`      if (u_tw > -0.5) stairs(w, d, y0, y1, k);
`:"")+`    }
    if (tp) { vec3 s = t - vec3(0.0, 217.0, 0.0); float b2 = dot(s, d), h = b2 * b2 - dot(s, s) + 81.0; if (h > 0.0) { float u = -b2 - sqrt(h); if (u > 0.02 && u < ht) { ht = u; hn = normalize(s + d * u); hi = 16.0; hc = k; } } }
  }
  float t = (ZF - o.z) / d.z; if (t > 0.02 && t < ht) { vec3 p = o + d * t; if (u_own.x < 1.0 && p.y > 0.0 && abs(p.x) < 790.0 && sheet(p).a > 0.5) { ht = t; hn = vec3(0.0, 0.0, -1.0); hi = 21.0; hc = vec3(0.0); } }
  t = (2003.0 - o.z) / d.z; if (u_own.x > 0.0 && t > 0.02 && t < ht) { vec3 p = o + d * t; if (p.y > (u_own.x < 1.0 ? 20.0 : WL - 1.0) && p.y < u_own.y && p.x > -765.0 && p.x < 1120.0) { vec4 s = ownSheet(p); bool rim = p.y > u_own.w || p.x < -700.0 || p.x > 700.0;   // (past its edges the sheet is quite black, and no stone is)
    if (s.a > 0.5 && !(rim && max(s.r, max(s.g, s.b)) < 0.012)) { ht = t; hn = vec3(0.0, 0.0, -1.0); hi = 22.0; hc = vec3(0.0); } } }
}
/** how much of the lamp reaches a point past the four columns (its own never shades a column) */
float shade(vec3 p, vec3 l, float own) {
  float s = 1.0;
  for (int i = 0; i < u_l; i++) {
    float L = float(i), n = of(u_mon, L), dr = of(u_drop, L); if (n < 0.5 || L == own) continue;
    float a = min(dr > 0.0 ? n - 1.0 : n, 3.0), h = of(u_up, L) + PY + 25.0 + a * DH + (n > 3.5 && dr <= 0.0 ? 200.0 : 0.0);
    vec2 c = vec2(col(L), MZ) - p.xz; float t = max(dot(c, l.xz) / dot(l.xz, l.xz), 0.0), w = 5.0 + 0.05 * t, y = p.y + l.y * t;
    s *= 1.0 - (1.0 - smoothstep(MR - w, MR + w, length(c - l.xz * t))) * (1.0 - smoothstep(h - w, h + w, y)) * step(1.0, t);
  }
  return s;
}
float bit(int m, float i) { return float((m >> int(i)) & 1); }
int lane(ivec4 v, float L) { return L < 0.5 ? v.x : L < 1.5 ? v.y : L < 2.5 ? v.z : v.w; }
/** a line cut w wide at e */
float cut(float e, float w, float u) { return 1.0 - smoothstep(w * 0.45, w + u, abs(e)); }
/** a point of the stone, lit. gl = how much of what stands round it, it gives back */
vec3 face(vec3 p, vec3 n, vec3 v, float u, out float gl) {
  // what it is: how pale, how it shines, whose shade it never takes, the light of its own; its grain; its pillar's cut
  float L = hc.x, A = of(u_act, L), sp = 0.05, own = -1.0, al = 0.27, id = hi, lift = L > 3.5 ? 0.0 : of(u_up, L), dr = L > 3.5 ? 0.0 : of(u_drop, L); vec3 add = vec3(0.0), W = vec3(1.0, 0.985, 0.955); gl = 0.0;
  vec2 c = p.xz - vec2(col(L), MZ), g1 = p.xz * 0.011, g2 = p.xz * vec2(0.09, 0.07) + 9.0, mg = vec2(0.0), jb = vec2(1e3), jl = vec2(0.0); vec3 gw = vec3(0.86, 0.22, 0.22); float mk = 0.0, mf = 0.0, mw = 0.02, mo = 0.0, mt = 0.070, jk = 0.0, jw = 2.0, y = p.y - lift - PY - 25.0 - (hc.z > 0.5 || id > 15.5 ? dr : 0.0);
  if (id < 13.5 || id > 18.5) {
    al = 0.182; sp = 0.20;
    vec2 m = id == 19.0 ? vec2(u_cx, (u_seat.y + u_seat.z) * 0.5) : id == 12.0 ? vec2(col(L), MZ) : vec2(pier(L), 1722.0), h = id == 19.0 ? vec2(u_seat.x, (u_seat.z - u_seat.y) * 0.5) : id == 12.0 ? vec2(118.0, 112.0) : vec2(120.0, 282.0); float h0 = p.y - lift, r = length(c);
    if (n.y > 0.8 && id != 20.0) {                    // a face to walk on: polished, a groove round it, four seats in it
      vec2 e2 = h - abs(p.xz - m); float e = min(e2.x, e2.y); gl = id == 11.0 ? 0.15 : id == 12.0 ? 0.6 : id == 13.0 ? 0.0 : id == 19.0 ? 0.3 : 1.0; al *= id == 19.0 ? 1.25 : id == 11.0 ? 0.62 : id == 13.0 ? 1.6 : 1.0;
      if (id == 10.0 || id == 19.0) { al *= 1.0 - 0.62 * cut(e - 10.0, 2.8, u); al += 0.16 * cut(e - 6.6, 1.8, u) + 0.10 * (1.0 - smoothstep(0.4, 1.6 + u, e)); }
      if (id == 12.0) al *= 1.0 - 0.55 * exp(-max(r - 114.0, 0.0) / 7.0);
      if (id == 13.0 && of(u_mon, L) - step(0.01, dr) > 0.5) al *= 1.0 - 0.6 * exp(-max(r - MR, 0.0) / 5.0);
      if (id == 10.0) {
        vec2 b = max(abs(c) - vec2(118.0, 112.0), 0.0), q = p.xz - vec2(pier(L), FZ); al *= 1.0 - 0.60 * exp(-length(b) / 14.0);
        if (of(u_shut, L) < 1.0 && max(abs(q.x), abs(q.y)) < FS * 2.0 + 6.0) {
          vec2 s = sign(q) * FS, w = abs(q - s) - (FS - 5.0); float k = max(w.x, w.y), al0 = al, sh = of(u_shut, L); vec3 ad0 = add;
          if (k < 0.0) {                              // in a seat: down to its floor, or onto the wall the ray meets first
            vec3 f = p - v / v.y * 9.0; vec2 z = abs(f.xz - vec2(pier(L), FZ) - s) - (FS - 5.0); float o = max(z.x, z.y); gl = 0.0; al = o > 0.0 ? 0.30 : 0.105 * (1.0 - 0.5 * exp(o / 7.0)); add = A * W * (o > 0.0 ? 0.05 : 0.02);
          } else { float o = 1.0 - smoothstep(0.9, 2.4 + u, abs(k - 1.2)); al = mix(al, 0.62, o * 0.80); add = A * BONE * 0.10 * o; }
          al = mix(al, al0, sh); add = mix(add, ad0, sh); gl = max(gl, sh);
        }
      }
    } else if (id == 12.0) {                          // the plinth: a panel for its sign
      vec2 w = vec2(118.0, PY * 0.5) - abs(vec2(c.x, h0 - PY * 0.5)); float k = min(w.x, w.y); al *= 1.45 * (1.0 - 0.5 * exp(-max(h0, 0.0) / 9.0)); al += 0.07 * (1.0 - smoothstep(0.0, 2.6 + u, PY - h0));
      if (n.z < -0.7) { al *= 1.0 - 0.40 * cut(k - 6.0, 2.0, u); al += 0.05 * cut(k - 4.4, 1.6, u); }
    } else if (id == 13.0) { al *= 1.6; sp = 0.12; }
    else {                                            // its sides, in courses; its front is laid from the ten and the rooms' six
      al *= 1.35; float fr = step(n.z, -0.7);
      if (id == 11.0 && fr > 0.5) { vec2 g = vec2((p.x - m.x + 130.0) / 52.0, (-14.0 - h0) / 29.0), f = min(fract(g), 1.0 - fract(g)) * vec2(52.0, 29.0), b = floor(g); al *= (b.y < 2.0 && b.y >= 0.0 ? mix(0.88, 1.52, bit(lane(u_pat, L), b.x + 5.0 * b.y)) : 1.0) * (1.0 - 0.55 * (1.0 - smoothstep(0.7, 1.9 + u, min(f.x, f.y)))); }
      else if (id == 10.0 && fr > 0.5) { float g = (p.x - m.x + 120.0) / 40.0, b = floor(g); al *= mix(0.85, 1.65, bit(lane(u_rm, L), b * 2.0 + step(0.5, fract(g)))) * (1.0 - 0.6 * (1.0 - smoothstep(0.7, 1.9 + u, min(fract(g), 1.0 - fract(g)) * 40.0))); add = ACC * 0.10 * bit(lane(u_cr, L), b); }
`+(LOSTWALL_ON?`      else if (id == 20.0) { al *= 0.80; jb = vec2(349.0, 900.0); jl = vec2(p.x + 698.0, h0 + 450.0); jk = 0.66; jw = 2.6 + u; al *= 1.0 - 0.5 * exp(-max(-h0 + 3.0, 0.0) / 7.0); }   // (LOSTWALL: a stone an arch, smooth; the ledge over it throws its shade)
`:"")+`      else { jb = vec2(76.0, 29.0); jl = vec2(p.x + p.z, h0); jk = 0.45; jw = 2.0 + u; if (id == 19.0) al *= 1.0 - 0.5 * cut(p.y + 16.0, 2.6, u); }
      al *= 0.45 + 0.55 * smoothstep(WL - 4.0, WL + 40.0, p.y); if (id != 20.0) al += 0.05 * (1.0 - smoothstep(0.0, 3.0 + u, -h0));
    }
  } else {                                            // the column: darker at its foot, pale as it rises
    float th = atan(c.x, -c.y); own = L; sp = 0.12; g1 = p.xy * 0.05 + L * 9.0; g2 = vec2(c.x * 0.3, y * 0.08); gw = vec3(0.88, 0.18, 0.10); al = mix(0.26, 0.86, smoothstep(0.0, 0.85, clamp(y / (3.0 * DH + 190.0), 0.0, 1.0)));
    if (id == 14.0) {                                 // a drum: its pillar's cut all round it, its blocks' joints, the joint it stands on
      float j = abs(fract(y / DH + 0.5) - 0.5) * DH; mg = vec2(th / 6.2831853 * 10.0, y / 59.0); mk = 0.66 * smoothstep(3.0, 8.0, j); mf = L; mw = 0.016 + u / 58.0; mo = L * 5.0;
      vec2 e = min(fract(mg), 1.0 - fract(mg)) * vec2(57.8, 59.0); al *= (1.0 - 0.42 * (1.0 - smoothstep(0.5, 1.7 + u, min(e.x, e.y)))) * (1.0 - 0.60 * (1.0 - smoothstep(0.8, 3.2 + u, j))) * (1.0 - 0.45 * exp(-max(y, 0.0) / 9.0) * (1.0 - step(0.5, hc.z)));
`+(TOWERSTAIR_ON?`      { float f = fract(th / 6.2831853 + 0.5), un = f * DH - TK - mod(y, DH); if (un < 0.0) un += DH; if (u_tw > -0.5) al *= 1.0 - 0.74 * exp(-un / 11.0); }   // (the stair's own shade on the drum)
    } else if (id == 14.5) {                          // the stair: pale stone, its tread worn bright at the edge, and the lit floor's light on it from the side
      float r = length(c), at = (of(u_mon, L) - 1.0 + of(u_nl, L) * 1.45) * DH, lit = max(u_tw, 0.0) * (hc.z > 0.5 || of(u_mon, L) < 0.5 ? 0.0 : 1.0 - smoothstep(at - 40.0, at + 6.0, y)); al *= n.y > 0.5 ? 1.10 : n.y < -0.5 ? 0.45 : 0.80;
      float sf = -dot(c / r, normalize(v.xz)); `+(STAIRTURN_ON?"bool rt = c.x > 0.0; float bk = rt ? smoothstep(-0.50, 0.30, sf) : 1.0; sf = rt ? smoothstep(-0.55, 0.75, sf) : smoothstep(0.06, 0.86, sf);":"sf = n.y > 0.5 && c.x > 0.0 ? smoothstep(-0.75, 0.55, sf) : smoothstep(0.06, 0.86, sf);")+`   // (it goes darker as it turns away round the drum, so its end reads as a bend and not as a cut)
      if (n.y > 0.5) al += 0.10 * smoothstep(SO - 5.0, SO - 2.0, r); add += lit * mix(0.60, 1.0, A) * LIT * exp(-max(r - 90.0, 0.0) / 13.0) * (n.y > 0.5 ? 0.62 : n.y < -0.5 ? 0.30 : 0.20) * mix(0.12, 1.0, sf)`+(STAIRTURN_ON?" * mix(0.30, 1.0, bk)":"")+`; al *= mix(n.y > 0.5 ? 0.34 : `+(STAIRTURN_ON?"rt ? 0.42 : 0.16":"0.16")+`, 1.0, sf)`+(STAIRTURN_ON?" * mix(0.40, 1.0, bk)":"")+`;
`:"")+`    } else if (id == 15.0) al *= n.y < 0.0 ? 0.5 : 1.05 * (1.0 - 0.35 * cut(length(c) - 74.0, 2.4, u));
    else if (id == 18.0) al *= 0.80 * (1.0 - 0.35 * (1.0 - smoothstep(0.05, 0.12 + u * 0.05, abs(fract(th / 6.2831853 * 24.0) - 0.5))));
    else if (id == 17.0) al = 0.30;
  }
  al *= gw.x + gw.y * vn(g1) + gw.z * vn(g2);
`+(MASON_ON?`  // (the mason's chisel, on every face; a column's drums are rubbed)
  if (id < 13.5 || id > 18.5 && id != 21.0) al *= ${strokes("n.y > 0.8 ? p.x : p.x + p.z","n.y > 0.8 ? p.z : p.y","u","96.0",.26)};
`:"")+`  if (jk > 0.0) al *= 1.0 - jk * blocks(jl, jb, jw);
  if (mk > 0.0`+(TOWERSTAIR_ON?" && u_tw > -0.5":"")+`) {
    float ln = 0.0, lp = 0.0;
    for (int i = 0; i < u_l / 2; i++) { vec2 g = mg + vec2(0.0, i == 0 ? 0.0 : 0.045); float m = 1.0 - smoothstep(mt - mw, mt + mw, mot(fract(g), step(0.5, h21(floor(g) + mo)), mf)); if (i == 0) ln = m; else lp = m; }
    al *= 1.0 - mk * ln; al += 0.12 * mk * max(lp - ln, 0.0);
`+(TOWERLIT_ON?`    if (hc.z < 0.5 && u_tw > 0.0) {                   // (a floor with light in it: glass between the lead, brightest where one looks straight in)
      vec2 q = fract(mg), e = min(q, 1.0 - q) * vec2(57.8, 59.0), b = q - vec2(0.5, 0.42); float jn = abs(fract(y / DH + 0.5) - 0.5) * DH, in_ = max(dot(normalize(-v.xz), normalize(n.xz + 1e-5)), 0.0);
      float w = (1.0 - ln) * smoothstep(1.6, 4.4 + u, min(e.x, e.y)) * smoothstep(5.0, 8.0 + u, jn), nw = of(u_nl, L), at = (of(u_mon, L) - 1.0 + nw * 1.45) * DH;
      if (nw < 1.0 && of(u_mon, L) < 3.5) w *= 1.0 - smoothstep(at - 0.45 * DH, at, y);        // (it climbs into the newest one from the floor under it)
      add += u_tw * mix(0.60, 1.0, A) * LIT * w * (0.05 + 0.95 * pow(in_, 2.7)) * (0.40 + 0.85 * exp(-dot(b, b) * 3.6)) * (0.70 + 0.60 * vn(mg * 2.3 + L * 5.0)) * 1.42; al *= (1.0 - 0.70 * w * u_tw) * mix(1.0, 0.30 + 0.46 * in_, u_tw);
    }
`:"")+`  }
  // THE LIGHT: the lamp and its cone, what the columns keep from it, the dark's own, and every finished temple
  vec3 lm = vec3(0.0);
  for (int i = 0; i < u_l; i++) { float b = of(u_lamp, float(i)); if (b <= 0.0) continue; vec3 q = lampAt(float(i)) - p; float e = length(q); lm += LAMP * 2.3 * b * (max(dot(n, q / e), 0.0) * 0.8 + 0.2) * exp(-e / 360.0); }
`+(TOWERLIT_ON?`  if (u_tw > 0.0) for (int i = 0; i < u_l; i++) {     // what the lit floors give: a standing light as high as they are, on all that is near
    float Li = float(i), m = of(u_tf, Li); if (m * of(u_tg, Li) < 0.02 || (own == Li && id == 14.0)) continue;
    float yb = of(u_up, Li) + PY + 25.0, hh = m * DH; if (own == Li && of(u_mon, Li) > 3.5 && p.y > yb + hh + 1.0) continue;       // (the temple's floor is stone: none of it comes up through it)
    vec3 q = vec3(col(Li), clamp(p.y, yb + min(26.0, hh * 0.5), yb + max(hh - 16.0, hh * 0.5)), MZ) - p; float e = length(q);
    lm += u_tw * of(u_tg, Li) * mix(0.62, 1.0, of(u_act, Li)) * (id == 19.0 || id == 20.0 ? 0.5 : 1.0) * LIT * 2.7 * sqrt(hh / 354.0) * (max(dot(n, q / e), 0.0) * 0.86 + 0.08) * exp(-max(e - MR, 0.0) / 165.0);
  }
`:"")+`  vec3 lp = vec3(u_aim.x - 325.0, 1700.0, 1000.0), l = lp - p, a = normalize(vec3(325.0, -1580.0, 800.0)); l /= length(l);
  float h = dot(p - lp, a), pool = 1.0 - smoothstep(u_aim.y * 0.25, u_aim.y, length(p - lp - a * h) / max(h, 1.0));
  if (n.y < 0.5) al += 0.05 * exp(-max(p.y - WL, 0.0) / 3.0);
  if (id == 19.0) pool *= 0.35;
  vec3 k = WARM * (0.55 + 2.6 * pool) * shade(p + n, l, own) * (max(dot(n, l), 0.0) + sp * pow(max(dot(reflect(v, n), l), 0.0), 40.0)) + 0.15 * vec3(0.93, 0.96, 1.0) * (max(dot(n, vec3(0.3303, 0.7550, -0.5663)), 0.0) * 0.7 + 0.3) + 0.10 * max(dot(n, vec3(0.8453, 0.1409, 0.5166)), 0.0) * WARM + lm;
`+(EDGELIGHT_ON?`  if (id > 13.5 && id < 18.5) {                       // (EDGELIGHT: the lit house stands behind the towers; it draws their edges, the side that looks at its light the clearest. A tower to come is darkened as a picture afterwards, table.ts, so there it is given stronger)
    vec3 s = normalize(vec3(0.0, 330.0, ZF + 160.0) - p); float w = max(dot(n, s) + 0.22, 0.0) / 1.22, r = 1.0 - max(dot(normalize(-v.xz), normalize(n.xz + 1e-5)), 0.0);
    if (u_tw < 0.0) al *= 0.70; add += BONE * (u_tw < 0.0 ? 6.5 : 1.0) * (id == 17.0 ? 0.0 : id == 16.0 ? 0.045 * w : 0.40 * w * w * smoothstep(0.02, 1.0, r) + 0.06 * r * r * r);   // (the temple's thin columns take it all over: an edge on them was a pixel wide and looked nibbled)
  }
`:"")+`  if (id == 22.0) {                                   // (HALLPULL: the wall as the rides left it; at the end of the way it gives way to this place's own, line on line)
    vec3 b = pow(ownSheet(p).rgb, vec3(1.1628)), e = vec3(0.0); b /= 1.0 - 0.42 * max(b.r, max(b.g, b.b));
    if (u_own.x < 1.0 && abs(p.x) < 790.0) { vec4 s = sheet(p); e = pow(s.rgb, vec3(1.1628)); e /= 1.0 - 0.42 * max(e.r, max(e.g, e.b)); e *= s.a * (0.78 + 1.20 * k); }
    return mix(e, b, u_own.x);
  }
  if (id == 21.0) {                                   // the arches, as they stand in the split
    vec3 b = pow(sheet(p).rgb, vec3(1.1628)); b /= 1.0 - 0.42 * max(b.r, max(b.g, b.b)); return b * (0.78 + 1.20 * k) * smoothstep(-2.0, 60.0, p.y + 14.0);
  }
  if (gl > 0.0) gl *= 0.075 + 0.80 * pow(1.0 - max(dot(-v, n), 0.0), 2.6);
  k = k * al * W + add;
  if (id == 17.0) {                                   // the cella: its door stands open, and the lamp burns in it
    float t = y - 3.0 * DH, o = (1.0 - smoothstep(13.0, 13.5 + u * 2.0, abs(c.x))) * step(c.y, 0.0) * (1.0 - smoothstep(104.0, 104.5 + u * 2.0, t)); k = mix(k * (1.0 - 0.85 * o), LAMP * mix(0.60, 2.3, o) * (0.75 + 0.25 * (1.0 - smoothstep(30.0, 130.0, t))), of(u_lamp, L));
  }
  return k;
}
void main() {
  vec4 a = vec4(0.0);`+(TOWERSTAIR_ON?" float only = 0.0;":"")+`
  for (int j = 0; j < u_n; j++) {
    vec2 f = floor(gl_FragCoord.xy) + (u_n < 2 ? vec2(0.5) : vec2(fract(0.5 + float(j) * 0.7549), fract(0.5 + float(j) * 0.5698)));
    vec3 o = vec3(u_cx, EH, CZ), d = normalize(ray(vec2(f.x, u_res.y - f.y))), c = vec3(0.0); float k = 1.0, st = 1.0, far_ = 0.0; bool none = false;
    for (int b = 0; b < u_b; b++) {                   // the thing itself, then what lies on its face
      scene(o, d); float tw = b == 0 && d.y < 0.0 ? (WL - o.y) / d.y : 1e9;
      if (tw < ht) { float e = 1.0 + d.y; st = 0.0; c = vec3(0.0035); k = (0.30 + 0.70 * e * e) * 0.95 * exp(-max(tw - 2200.0, 0.0) / 2300.0); far_ = tw; o += d * tw; d.y = -d.y; continue; }
      if (ht > 1e8) { none = b == 0 || st < 0.5; break; }
`+(TOWERSTAIR_ON?`      if (b == 0 && hi > 13.6 && hi < 18.5) only += 1.0;
`:"")+`      vec3 p = o + d * ht, n = hn; far_ += ht; float g; vec3 q = face(p, n, d, far_ / (u_cam.z * F)`+(TOWERLIT_ON?" + (b > 0 && st < 0.5 ? 7.0 : 0.0)":"")+`, g);
      c += k * mix(vec3(0.004), q, exp(-max(far_ - 1500.0, 0.0) / 2300.0)) * (b > 0 && st > 0.5 ? exp(-ht / 210.0) : 1.0);
      // (how much of the water's light it takes: what stands low and upright near it)
      if (b == 0) st = 1.0 - 0.45 * (1.0 - abs(n.y)) * exp(-max(p.y - WL, 0.0) / `+(LOSTWALL_ON?"(hi == 20.0 ? 16.0 : 95.0)":"95.0")+`);
      if (g <= 0.0) break; k *= g; o = p + n * 0.6; d = reflect(d, n);
    }
    // (past every stone: the hall as it stands there, or as the water turns it over)
    if (none) { a += texelFetch(u_far, ivec2(gl_FragCoord.xy), 0); continue; }
    a += vec4(tone(c), st);
  }
  a /= float(u_n); o_ = vec4(a.rgb + (h21(gl_FragCoord.xy) - 0.5) / 200.0, a.a);
`+(TOWERSTAIR_ON?`  if (u_tw < 0.0) o_ = vec4(a.rgb, only / float(u_n));   // (asked for the towers alone: where they are)
`:"")+`}`;const LIVE_FS=COMMON+`
uniform sampler2D u_scene; uniform float u_time, u_on; uniform vec4 u_ring[6]; uniform int u_nr; out vec4 o_;
`+(TOWERLIT_ON?"uniform vec4 u_tf, u_tg, u_to;\n":"")+`void main() {
  vec2 px = vec2(gl_FragCoord.x, u_res.y - gl_FragCoord.y), uv = gl_FragCoord.xy / u_res; vec3 o = vec3(u_cx, EH, CZ), d = ray(px); vec4 r = texture(u_scene, uv); float wet = 1.0 - smoothstep(0.0, 0.5, r.a);
  if (wet > 0.01 && d.y < 0.0) {                      // the black water's own slow sway, and the rings a black leaves in it
    vec3 w = o + d * ((WL - o.y) / d.y); float s = F / (w.z - CZ) * u_cam.z, gl = 0.0;
    vec2 n = vec2((vn(w.xz * vec2(0.010, 0.022) + vec2(0.0, u_time * 0.11)) - 0.5) + 0.22 * (vn(w.xz * vec2(0.04, 0.10) + vec2(7.0 - u_time * 0.10, u_time * 0.21)) - 0.5), (vn(w.xz * vec2(0.012, 0.03) + 31.0 + u_time * 0.09) - 0.5)); float nr = exp(-max(w.z - 1500.0, 0.0) / 420.0); n *= 0.12 + 0.88 * nr;
    for (int i = 0; i < 6; i++) {
      if (i >= u_nr) break;
      vec4 q = u_ring[i]; vec2 e = w.xz - q.xy; float l = length(e), R = 14.0 + q.z * 150.0, a = q.w * exp(-q.z * 1.5), h = (l - R) / (10.0 + 16.0 * q.z);
      float g = a * exp(-h * h * 0.35) * cos(h * 2.6) * step(l, R + 90.0); n += e / max(l, 1.0) * g * 0.9; gl += max(g, 0.0) * smoothstep(-0.9, 0.6, e.y / max(l, 1.0));
    }
    // (nine looks along the ripple: what stands there is drawn out down the water, never cut into threads)
    vec3 sum = vec3(0.0); float gr = h21(gl_FragCoord.xy + 0.5) - 0.5;
    for (int j = 0; j < 9; j++) {
      float k = (float(j) - 4.0 + gr) / 4.0; vec4 q = texture(u_scene, uv + vec2(n.x * 24.0 * s * (1.0 + 0.8 * k) + 4.5 * s * k * (mod(float(j), 2.0) < 0.5 ? 1.0 : -1.0), n.y * 58.0 * s * (1.0 + 0.35 * k) + 15.0 * s * k) / u_res); sum += mix(r.rgb, q.rgb, 1.0 - smoothstep(0.0, 0.5, q.a));
    }
    r.rgb = mix(r.rgb, sum / 9.0, wet);
    // the lamp and the temples broken on it, a thread at a time
    float th = pow(1.0 - abs(vn(w.xz * vec2(0.014, 0.034) + vec2(u_time * 0.05, u_time * 0.12)) * 2.0 - 1.0), 14.0);
    r.rgb += WARM * wet * (0.030 * th * nr + 0.30 * gl);
  } else if (r.a < 0.985) {                           // and the light it throws up on what stands in it
    float m = (1.0 - r.a) / 0.45; vec2 q = (px - u_cam.xy) / u_cam.z * vec2(0.020, 0.045);
    q += 0.5 * vec2(vn(q * 1.3 + u_time * 0.10), vn(q * 1.3 + 9.0 - u_time * 0.08));
    float cu = pow(1.0 - abs(vn(q + vec2(u_time * 0.07, 0.0)) * 2.0 - 1.0), 6.0) + 0.7 * pow(1.0 - abs(vn(q * 1.9 + 4.0 - u_time * 0.09) * 2.0 - 1.0), 6.0);
    r.rgb *= 1.0 + m * (0.75 * cu - 0.16);
  }
  // a finished temple's light: it stands up into the dark, and lies on the air round it
  float z = (MZ - CZ) / F; vec2 p = vec2(o.x + d.x * z, o.y + d.y * z);
  for (int i = 0; i < u_l; i++) {
    float b = of(u_lamp, float(i)); if (b <= 0.0) continue;
    vec3 c = lampAt(float(i)); vec2 e = p - c.xy; float br = 0.94 + 0.06 * sin(u_time * 1.7 + float(i) * 2.0);
    r.rgb += LAMP * b * br * (0.20 * exp(-pow(e.x / (58.0 + 0.05 * max(e.y, 0.0)), 2.0)) * smoothstep(40.0, 190.0, e.y) * (0.72 + 0.28 * vn(vec2(p.x * 0.03 + u_time * 0.05, p.y * 0.004 - u_time * 0.10))) + 0.14 * exp(-length(e) / 85.0));
  }
`+(TOWERLIT_ON?`  // (and a lit floor's light on the air round its tower, and a little of it up out of its open top)
  for (int i = 0; i < u_l; i++) {
    float m = of(u_tf, float(i)); if (m < 0.02) continue;
    float yb = of(u_up, float(i)) + PY + 25.0, hh = m * DH; vec2 e = vec2(p.x - col(float(i)), p.y - clamp(p.y, yb + min(20.0, hh * 0.5), yb + max(hh - 20.0, hh * 0.5))); float a = length(vec2(max(abs(e.x) - MR * 0.80, 0.0), e.y)), t = p.y - yb - hh;
    r.rgb += vec3(1.0, 0.955, 0.885) * of(u_tg, float(i)) * min(m, 1.0) * (0.085 * exp(-a / 60.0) + 0.030 * exp(-a / 190.0) + of(u_to, float(i)) * (0.10 * exp(-pow(e.x / (74.0 + 0.10 * max(t, 0.0)), 2.0)) * smoothstep(-6.0, 26.0, t) * exp(-max(t, 0.0) / 120.0))) * (0.85 + 0.30 * vn(vec2(p.x * 0.012 + u_time * 0.06, p.y * 0.010 - u_time * 0.09)));
  }
`:"")+`  o_ = vec4(max(mix(vec3(0.0196), r.rgb, u_on) + (h21(gl_FragCoord.xy + 0.5) - 0.5) / 170.0 * u_on, 0.0), 1.0);
}`;export class MonuHall{static sources=[{vs:VS,fs:SCENE_FS},{vs:VS,fs:LIVE_FS},{vs:VS,fs:FAR_FS}];ok=false;g;p=[];u=[{},{},{}];tex=[];fb=null;size="";key=["",""];moved=[0,0];begun=null;constructor(g,later=false){this.g=g;if(g)this.begun=begin(g,MonuHall.sources);if(!later)this.finish(true)}finish(wait=false){const g=this.g,b=this.begun;if(!g||!b)return true;if(!wait&&!b.can)return true;if(!wait&&!b.done())return false;this.begun=null;try{for(let k=0;k<3;k++)this.p.push(b.take(k,this.u[k]));for(let i=0;i<3;i++){const t=g.createTexture();this.tex.push(t);g.activeTexture(g.TEXTURE2+i);g.bindTexture(g.TEXTURE_2D,t);for(const[a,v]of[[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D,a,v)}this.fb=g.createFramebuffer();this.ok=true}catch(e){console.warn("the monument's place is unavailable:",e)}return true}get lost(){return!this.g||this.g.isContextLost()}whole(v,box){const g=this.g;if(!g||!this.ok||box[2]<8||box[3]<8)return null;const x0=Math.max(0,Math.floor(box[0])),y0=Math.max(0,Math.floor(box[1])),w=Math.min(v.W-x0,Math.ceil(box[2])),h=Math.min(v.H-y0,Math.ceil(box[3]));if(w<8||h<8)return null;g.enable(g.SCISSOR_TEST);g.scissor(x0,v.H-y0-h,w,h);this.key[1]="";this.best=true;this.frame(0,{...v,mon:v.mon.map(n=>n<0?-1:4),up:[0,0,0,0],drop:[0,0,0,0],act:[1,1,1,1],lamp:[0,0,0,0],shut:[1,1,1,1],floors:[0,0,0,0],aim:0,wide:.62,rings:[],fresh:false});this.best=false;g.disable(g.SCISSOR_TEST);this.key[1]="";const c=document.createElement("canvas"),x=c.getContext("2d");c.width=w;c.height=h;if(!x)return null;if(TOWERSTAIR_ON){const d=x.createImageData(w,h),b=new Uint8Array(w*h*4);g.bindFramebuffer(g.FRAMEBUFFER,this.fb);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,this.tex[0],0);g.readPixels(x0,v.H-y0-h,w,h,g.RGBA,g.UNSIGNED_BYTE,b);g.bindFramebuffer(g.FRAMEBUFFER,null);for(let j=0;j<h;j++)d.data.set(b.subarray((h-1-j)*w*4,(h-j)*w*4),j*w*4);x.putImageData(d,0,0);return c}x.drawImage(g.canvas,x0,y0,w,h,0,0,w,h);return c}best=false;ownTex=null;frame(sec,v){const g=this.g;if(!g||!this.ok||v.W<8||v.H<8)return;const cv=g.canvas;if(cv.width!==v.W||cv.height!==v.H){cv.width=v.W;cv.height=v.H}const size=v.W+" "+v.H,now=performance.now();g.activeTexture(g.TEXTURE2);if(this.size!==size){this.size=size;this.key=["",""];for(const i of[2,0]){g.activeTexture(g.TEXTURE2+i);g.bindTexture(g.TEXTURE_2D,this.tex[i]);g.texImage2D(g.TEXTURE_2D,0,g.RGBA8,v.W,v.H,0,g.RGBA,g.UNSIGNED_BYTE,null)}}if(v.fresh){g.activeTexture(g.TEXTURE3);g.bindTexture(g.TEXTURE_2D,this.tex[1]);g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,true);g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);g.texImage2D(g.TEXTURE_2D,0,g.RGBA8,g.RGBA,g.UNSIGNED_BYTE,v.wall);g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,false);g.activeTexture(g.TEXTURE2)}if(v.own){g.activeTexture(g.TEXTURE5);if(!this.ownTex){this.ownTex=g.createTexture();g.bindTexture(g.TEXTURE_2D,this.ownTex);for(const[a2,x]of[[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D,a2,x)}g.bindTexture(g.TEXTURE_2D,this.ownTex);g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,true);g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);g.texImage2D(g.TEXTURE_2D,0,g.RGBA8,g.RGBA,g.UNSIGNED_BYTE,v.own.cv);g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,false);g.activeTexture(g.TEXTURE2)}else if(this.ownTex){g.deleteTexture(this.ownTex);this.ownTex=null}g.viewport(0,0,v.W,v.H);const both=k=>{const u2=this.u[k];g.useProgram(this.p[k]);g.uniform2f(u2.u_res,v.W,v.H);g.uniform3f(u2.u_cam,v.W/2,v.yH,v.s);g.uniform1f(u2.u_cx,v.cx);g.uniform1f(u2.CZ,v.cz===void 0?PIER.CZ:v.cz);g.uniform1i(u2.u_l,4);if(u2.u_mon)g.uniform4fv(u2.u_mon,v.mon);g.uniform4fv(u2.u_up,v.up);g.uniform4fv(u2.u_drop,v.drop);g.uniform4fv(u2.u_lamp,v.lamp);if(u2.u_nl)g.uniform4fv(u2.u_nl,v.lit||[1,1,1,1]);if(u2.u_tf){g.uniform4fv(u2.u_tf,v.floors||[0,0,0,0]);g.uniform4fv(u2.u_tg,v.glow||[1,1,1,1]);if(u2.u_to)g.uniform4fv(u2.u_to,v.open||[1,1,1,1])}return u2};const eye=size+[v.s,v.yH,v.cx,v.cz||0,...v.lamp,...v.lamp.some(x=>x>0)?[...v.up,...v.drop]:[]].map(x=>x.toFixed(2)).join(" ");const all=eye+[...v.mon,...v.up,...v.drop,...v.act,...v.shut,...TOWERLIT_ON&&v.lit?[...v.lit,...v.floors||[],...v.glow||[]]:[],v.aim,v.wide,...v.seat,...v.at].map(x=>x.toFixed(2)).join(" ")+[...v.pat,...v.room,...v.crown].join(" ");let behind=false;for(const[i,key,prog,tex]of[[0,eye,2,2],[1,all,0,0]]){const move=key!==this.key[i]||i===1&&(v.fresh||behind||!!v.own);if(!move&&!(this.moved[i]>0&&now-this.moved[i]>110))continue;if(i===0)behind=true;this.key[i]=key;this.moved[i]=move?now:0;g.activeTexture(g.TEXTURE2+tex);g.bindTexture(g.TEXTURE_2D,null);g.bindFramebuffer(g.FRAMEBUFFER,this.fb);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,this.tex[tex],0);const u2=both(prog);g.uniform1i(u2.u_n,move&&!this.best?2:6);if(i===1){if(TOWERLIT_ON)g.uniform1f(u2.u_tw,this.best?TOWERSTAIR_ON?-1:0:1);g.uniform1i(u2.u_b,2);g.uniform4fv(u2.u_act,v.act);g.uniform4fv(u2.u_shut,v.shut);g.uniform2f(u2.u_aim,v.aim,v.wide);g.uniform3fv(u2.u_seat,v.seat);g.uniform1i(u2.u_far,4);g.uniform4fv(u2.u_wr,v.at);g.uniform4f(u2.u_own,v.own?v.own.k:0,v.own?v.own.top:0,v.own?v.own.down||0:0,v.own?v.own.crown:0);g.uniform4fv(u2.u_or,v.own?v.own.at:[0,0,1,1]);g.uniform1i(u2.u_osh,5);g.uniform4iv(u2.u_pat,v.pat);g.uniform4iv(u2.u_rm,v.room);g.uniform4iv(u2.u_cr,v.crown);g.uniform1i(u2.u_wall,3)}g.drawArrays(g.TRIANGLE_STRIP,0,4);g.bindFramebuffer(g.FRAMEBUFFER,null);g.bindTexture(g.TEXTURE_2D,this.tex[tex])}g.activeTexture(g.TEXTURE2);g.bindTexture(g.TEXTURE_2D,this.tex[0]);const u=both(1),rs=v.rings.slice(-6),a=new Float32Array(24);rs.forEach((q,i)=>a.set(q,i*4));g.uniform1i(u.u_scene,2);g.uniform1f(u.u_time,sec%3600);g.uniform1f(u.u_on,v.on);g.uniform4fv(u.u_ring,a);g.uniform1i(u.u_nr,rs.length);g.drawArrays(g.TRIANGLE_STRIP,0,4)}rest(){const g=this.g;this.size="";this.key=["",""];if(g)for(let i=0;i<this.tex.length;i++){g.activeTexture(g.TEXTURE2+i);g.bindTexture(g.TEXTURE_2D,this.tex[i]);g.texImage2D(g.TEXTURE_2D,0,g.RGBA8,1,1,0,g.RGBA,g.UNSIGNED_BYTE,null)}}}
