import{begin}from"./linkahead.js";import{PLAN_FN,planSay}from"./plans.js";import{MASON_FN,MASON_ON,ONEHAND_ON,strokes}from"./mason.js";import{ArchStage,BEYOND_ON}from"./arches.js";const TABLESUN=1;const TS_=typeof location==="undefined"?null:new URLSearchParams(location.search).get("tablesun");export const TABLESUN_ON=BEYOND_ON&&(TABLESUN===1?TS_!=="0":TS_==="1");const VS="#version 300 es\nlayout(location=0) in vec2 q;void main(){gl_Position=vec4(q,0.,1.);}";const COMMON=`#version 300 es
precision highp float; precision highp int;
uniform vec2 u_res;
uniform vec4 u_cam;                        // the middle, the horizon (px, y down), px a unit, the eye's height
uniform float u_cx, u_zf, u_seat;          // the eye's x, the arches' wall, 1 = the coin's stone is there
uniform float u_foot;                      // where the coin's stone begins (594 = at the rail)
uniform float u_spr;                       // where the lanes' streams spring (648; behind the chain, chainwork.ts, where it lies)
uniform vec4 u_lv, u_cl, u_lit;            // the four waters: how high (units), 1 = past the bar, how lit
const float F = 600.0, TW = 718.0, WL = -420.0, SW = 11.0;
const vec3 BONE = vec3(1.0, 0.965, 0.905), ACC = vec3(0.902, 0.302, 0.161), EMB = vec3(1.0, 0.66, 0.47);
float h21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }
float of(vec4 v, float i) { return i < 0.5 ? v.x : i < 1.5 ? v.y : i < 2.5 ? v.z : v.w; }
vec3 wcol(float i) { return mix(BONE, EMB, of(u_cl, i)); }
/** a stream a lane, on its outer side: a round spring by the rail, the run, the turn along the wall's foot to its own arch */
float strm(vec2 q) {
  float x = abs(q.x), c = x > 522.0 ? 696.5 : 349.0, m = x > 522.0 ? 523.5 : 174.5, e = u_zf - 48.0;
  float d = max(abs(x - c) - SW, max(u_spr - q.y, q.y - e - 10.0));
  d = min(d, length(vec2(x - c, q.y - u_spr - 2.0)) - 17.0);
  return min(d, max(abs(x - (c + m) * 0.5) - (c - m) * 0.5 - SW, abs(q.y - e) - 10.0));
}
vec3 tone(vec3 c) { c = max(c, 0.0); c /= 1.0 + 0.42 * max(c.r, max(c.g, c.b)); return pow(c, vec3(0.86)); }
vec3 ray(vec2 px) { return vec3((px.x - u_cam.x) / u_cam.z, (u_cam.y - px.y) / u_cam.z, F); }
`;export const HALL_COMMON=COMMON;export const HALL_FN=MASON_FN+PLAN_FN+`float mot(vec2 q, float o, float f) {
`+planSay("q","o","f")+`  if (f < 1.5 && o > 0.5) q.x = 1.0 - q.x;
  if (f < 0.5) { float a = length(q), b = length(1.0 - q); return min(min(abs(a - 0.333), abs(a - 0.667)), min(abs(b - 0.333), abs(b - 0.667))); }
  if (f < 1.5) { float a = q.x + q.y; return min(min(abs(a - 0.333), abs(a - 0.667)), min(abs(a - 1.333), abs(a - 1.667))) * 0.707; }
  if (f < 2.5) { if (o > 0.5) q = q.yx; float w = 0.055 * sin(6.283 * q.y); return min(abs(q.x - 0.333 - w), abs(q.x - 0.667 - w)); }
  float l = length(min(q, 1.0 - q)); return abs(l - 0.333);
}
float blocks(vec2 p, vec2 b, float w) { float r = floor(p.y / b.y); vec2 f = vec2(fract(p.x / b.x + 0.5 * mod(r, 2.0)), fract(p.y / b.y)), e = min(f, 1.0 - f) * b; return 1.0 - smoothstep(w * 0.5, w * 1.6, min(e.x, e.y)); }

// the nearest thing so far: how far along the ray, its face, what it is (1 a shaft, 2 a moulding, 3 flat stone, 4 under an arch, 5 the end wall), its column
float ht; vec3 hn; float hi; vec3 hc;
/** a round of a column: between two heights, its radius running from r0 to r1; bulge = how far its face rounds over */
void round_(vec3 o, vec3 d, float y0, float y1, float r0, float r1, float bulge, float id, vec3 col) {
  float k = (r1 - r0) / (y1 - y0), a0 = r0 + k * (o.y - y0);
  float a = dot(d.xz, d.xz) - k * k * d.y * d.y, b = dot(o.xz, d.xz) - k * d.y * a0, c = dot(o.xz, o.xz) - a0 * a0, h = b * b - a * c;
  if (h < 0.0) return;
  float t = (-b - sqrt(h)) / a, y = o.y + d.y * t;
  if (t < 0.02 || t > ht || y < y0 || y > y1) return;
  float v = (y - y0) / (y1 - y0) * 2.0 - 1.0;
  vec3 n = normalize(vec3(o.xz + d.xz * t, 0.0)).xzy; n = vec3(n.x, -k, n.z);
  n.y += bulge * v * 1.4; ht = t; hn = normalize(n); hi = id; hc = col;
}
void disc(vec3 o, vec3 d, float y, float r, float ri, vec3 col) {
  if (d.y >= 0.0) return;
  float t = (y - o.y) / d.y; vec2 p = o.xz + d.xz * t; float q = dot(p, p);
  if (t < 0.02 || t > ht || q > r * r || q < ri * ri) return;
  ht = t; hn = vec3(0.0, 1.0, 0.0); hi = 2.0; hc = col;
}
void box(vec3 o, vec3 d, vec3 b, float id, vec3 col) {
  vec3 m = 1.0 / d, n = m * o, k = abs(m) * b, t1 = -n - k, t2 = -n + k; float tn = max(max(t1.x, t1.y), t1.z), tf = min(min(t2.x, t2.y), t2.z);
  if (tn > tf || tn < 0.02 || tn > ht) return;
  ht = tn; hn = -sign(d) * step(t1.yzx, t1.xyz) * step(t1.zxy, t1.xyz); hi = id; hc = col;
}
void hall(vec3 o, vec3 d) {
  ht = 1e9; hi = 0.0; hc = vec3(0.0); float dl = length(d.xz);
  for (int s = 0; s < 2; s++) for (int r = 0; r < 2; r++) {
    float X = (s == 0 ? -1.0 : 1.0) * (r == 0 ? 1110.0 : 1730.0);
    for (int i = 0; i < 5; i++) {
      vec3 c = vec3(X, 0.0, 1080.0 + 540.0 * float(i)), q = o - c;
      if (abs(q.x * d.z - q.z * d.x) > 168.0 * dl) continue;
      vec3 id = vec3(float(r), float(i), s == 0 ? 0.0 : 2.0);
      round_(q, d, -323.0, 590.0, 82.2, 65.8, 0.0, 1.0, id + vec3(X * 1000.0, 0.0, 0.0));
      round_(q, d, -412.0, -350.0, 112.0, 112.0, 1.0, 2.0, id); round_(q, d, -347.0, -323.0, 98.0, 98.0, 1.0, 2.0, id);
      disc(q, d, -350.0, 104.0, 80.0, id); disc(q, d, -323.0, 90.0, 60.0, id);
      round_(q, d, 579.0, 601.0, 80.0, 80.0, 1.0, 2.0, id); round_(q, d, 599.0, 700.0, 70.0, 116.0, 0.0, 2.0, id);
      box(q - vec3(0.0, 720.0, 0.0), d, vec3(118.0, 22.0, 118.0), 3.0, id);
    }
    // the arches the row carries, along the hall: their face toward the table, then what is under them
    if (d.y > -400.0) {
      float xf = X - sign(X) * 80.0, t = (xf - o.x) / d.x; vec3 p = o + d * t; float zm = mod(p.z - 1080.0, 540.0) - 270.0, in_ = length(vec2(zm, max(p.y - 742.0, 0.0))) - 196.0;
      if (t > 0.02 && p.y > 742.0 && p.z > 700.0 && p.z < 3650.0 && sign(d.x) == sign(X)) {
        if (in_ > 0.0) { if (t < ht) { ht = t; hn = vec3(-sign(X), 0.0, 0.0); hi = 4.0; hc = vec3(0.0); } }
        else { vec2 q = vec2(zm, p.y - 742.0), e = vec2(d.z, d.y); float a = dot(e, e), b = dot(q, e), c = dot(q, q) - 38416.0, u = t + (-b + sqrt(max(b * b - a * c, 0.0))) / a; vec3 w = o + d * u;
          if (abs(w.x - X) < 80.0 && w.y > 742.0 && u < ht) { ht = u; hn = normalize(vec3(0.0, 742.0 - w.y, -(mod(w.z - 1080.0, 540.0) - 270.0))); hi = 4.0; hc = vec3(1.0, 0.0, 0.0); } }
      }
    }
  }
  float t = (3650.0 - o.z) / d.z; if (t > 0.0 && t < ht) { ht = t; hn = vec3(0.0, 0.0, -1.0); hi = 5.0; }
}
`;const ROOM_FS=COMMON+`
uniform int u_n; out vec4 o_;
`+HALL_FN+`vec3 face(vec3 p, vec3 n, float px) {
  float al = 0.27 * (0.8 + 0.25 * vn(p.xy * 0.02 + p.z * 0.01) + 0.2 * vn(vec2(p.x + p.z, p.y) * 0.15)), ao = 1.0;
  if (hi == 1.0) {
    float X = hc.x > 0.0 ? 1.0 : -1.0, row = abs(hc.x) > 1400000.0 ? 1.0 : 0.0, zi = hc.y;
    vec2 q = vec2(p.x - X * (row > 0.5 ? 1730.0 : 1110.0), p.z - 1080.0 - 540.0 * zi); float th = atan(q.x, q.y), y = p.y + 318.0;
    float dr = min(fract(y / 296.0), 1.0 - fract(y / 296.0)) * 296.0; al *= 1.0 - 0.55 * (1.0 - smoothstep(1.5, 4.0 + px, dr));
    if (y > 296.0 && y < 592.0) {      // the drum that carries a pillar's cut
      vec2 g = vec2(th / 3.14159265 * 4.0, y / 74.0); float w = 0.02 + px / 74.0, m = mot(fract(g), step(0.5, h21(floor(g) + zi * 7.0)), mod(zi + row + hc.z, 4.0));
      al *= 1.0 - 0.52 * (1.0 - smoothstep(0.095 - w, 0.095 + w, m));
    }
`+(MASON_ON?`    al *= ${strokes("th * 78.0","y","px","96.0",.22,"floor(y / 296.0) * 3.0 + zi + row * 7.0 + hc.z")};
`:"")+`    if (zi < 0.5) al *= 0.72;                      // (the pair nearest the eye stands back from the play)
    ao = (1.0 - 0.45 * exp(-(590.0 - p.y) / 34.0)) * (1.0 - 0.5 * exp(-(p.y + 323.0) / 26.0));
  } else if (hi == 2.0) ao = p.y > 590.0 ? 1.0 - 0.45 * exp(-(700.0 - p.y) / 30.0) : hn.y > 0.9 ? 0.55 : 0.9;
  else if (hi == 3.0) { if (n.y > 0.9) al *= 0.30; }
  else if (hi == 4.0) { al *= 0.40; if (hc.x > 0.5) al *= 0.7; }
  else if (hi == 5.0) al *= (1.0 - 0.55 * smoothstep(560.0, 780.0, p.y)) * (1.0 - 0.5 * blocks(p.xy, vec2(170.0, 80.0), 5.0 + px));
`+(MASON_ON?`  if (hi == 3.0) al *= `+(ONEHAND_ON?"0.62 * (n.y < -0.9 ? 0.24 : 0.24)":BEYOND_ON?"0.62 * (n.y < -0.9 ? 1.0 : 0.34)":"0.62")+`;               // (the blocks over the columns' heads were the palest thing in the hall; the head beam cuts them, and one lit side read as a loose shard)
  if (hi > 2.5 && abs(n.y) < 0.9) al *= ${strokes("p.x + p.z","p.y","px","96.0")};
`:"")+(ONEHAND_ON?`  if (hi == 2.0 && p.y > 590.0) al *= 1.0 - 0.68 * smoothstep(600.0, 698.0, p.y);      // (a column's head goes up into the dark its block stands in: a pale cone under a black block read as a loose shard)
`:"")+`  float up = smoothstep(-420.0, 900.0, p.y); vec3 l = normalize(vec3(-p.x, 700.0, 1500.0 - p.z));
  vec3 c = vec3(1.0, 0.985, 0.955) * al * (0.10 + 0.80 * up * up) * (0.18 + 0.95 * max(dot(n, l), 0.0));
  for (int i = 0; i < 4; i++) {
    float fi = float(i), h = of(u_lv, fi); vec3 q = vec3(-523.5 + 349.0 * fi, h * 0.6, u_zf + (p.z > u_zf + 150.0 ? 150.0 : 0.0)) - p; float e = length(q); q /= e;
    c += wcol(fi) * al * 1.15 * of(u_lit, fi) * step(1.0, h) * (0.2 + 0.8 * h / 489.0) * (max(dot(n, q), 0.0) * 0.85 + 0.15) * exp(-e / 620.0) * (1.0 + 0.2 * of(u_cl, fi));
  }
  c *= ao * (0.35 + 0.65 * smoothstep(-430.0, -150.0, p.y));
  // the hall has no lid: over its arches the stone goes into the dark (a tall window looks down on them)
  c *= 1.0 - smoothstep(800.0, 1040.0, p.y);
  return c * exp(-max(p.z - 1700.0, 0.0) / 1700.0);
}
void main() {
  vec4 a = vec4(0.0);
  for (int j = 0; j < 6; j++) {
    if (j >= u_n) break;
    vec2 f = floor(gl_FragCoord.xy) + (u_n < 2 ? vec2(0.5) : vec2(fract(0.5 + float(j) * 0.7549), fract(0.5 + float(j) * 0.5698)));
    vec3 o = vec3(u_cx, u_cam.w, 0.0), d = ray(vec2(f.x, u_res.y - f.y)); hall(o, d);
    float tw = d.y < 0.0 ? (WL - o.y) / d.y : 1e9, px = min(ht, tw) / u_cam.z; vec3 c;
    if (ht < tw) { c = face(o + d * ht, hn, px); a.a += 1.0; }
    else {
      vec3 p = o + d * tw, r = vec3(d.x, -d.y, d.z); float co = -d.y / length(d), fr = 0.30 + 0.70 * (1.0 - co) * (1.0 - co);
      hall(p, r); c = (hi > 0.0 ? face(p + r * ht, hn, (tw + ht) / u_cam.z) : vec3(0.0)) * fr * exp(-max(tw * F / 600.0 - 3.6, 0.0) * 0.3);
      c = c * smoothstep(-40.0, 260.0, max(abs(p.x) - TW, max(p.z - u_zf - 170.0, 600.0 - p.z))) + 0.0035;
    }
    a.rgb += tone(c);
  }
  a /= float(u_n); o_ = vec4(a.rgb + (h21(gl_FragCoord.xy) - 0.5) / 200.0, a.a);
}`;const STONE_FS=COMMON+MASON_FN+`
uniform int u_n; out vec4 o_;
`+(MASON_ON?`// (the table's face is rubbed: the chisel is only felt in it)
float g_u = 1.0;
float stone(vec2 q) { return 0.19 * (0.95 + 0.17 * vn(q * 0.011) + 0.06 * vn(q * 0.05 + 9.0)) * ${strokes("q.x","q.y","g_u","96.0",.15)}; }
`:`float stone(vec2 q) { return 0.19 * (0.86 + 0.20 * vn(q * 0.011) + 0.16 * vn(q * 0.05 + 9.0) + 0.10 * vn(q * vec2(0.35, 0.22))); }
`)+`void main() {
  vec2 a = vec2(0.0);
  for (int j = 0; j < 6; j++) {
    if (j >= u_n) break;
    vec2 f = floor(gl_FragCoord.xy) + (u_n < 2 ? vec2(0.5) : vec2(fract(0.5 + float(j) * 0.7549), fract(0.5 + float(j) * 0.5698)));
    vec3 o = vec3(u_cx, u_cam.w, 0.0), d = ray(vec2(f.x, u_res.y - f.y)); float al = 0.0, w = 1.0;
    // the coin's own stone, a step over the face
    vec3 c = o + d * ((3.0 - o.y) / min(d.y, -1e-3)), g = o + d * (594.0 / F);
    if (u_seat > 0.5 && abs(c.x) < 84.0 && c.z > u_foot && c.z < 836.0) {
      float b = min(84.0 - abs(c.x), min(c.z - u_foot, 836.0 - c.z)), e = b - 9.0, u = c.z / F / u_cam.z;`+(MASON_ON?" g_u = u;":"")+`
      al = stone(c.xz) * 1.25 * (1.0 - 0.62 * (1.0 - smoothstep(1.0, 2.4 + u, abs(e)))) + 0.14 * (1.0 - smoothstep(0.6, 1.6 + u, abs(e + 3.0))) + 0.10 * (1.0 - smoothstep(0.4, 1.4 + u, b));
    } else if (u_seat > 0.5 && u_foot < 600.0 && abs(g.x) < 84.0 && g.y < 3.0 && g.y > -59.0) al = 0.30 * (0.9 + 0.3 * vn(g.xy * vec2(0.03, 0.2)));
    else {
      vec3 p = o + d * (-o.y / min(d.y, -1e-3));
      if (p.z < 600.0) {      // the block's front, down into the water: its edge, a groove under it, courses, the dark
        p = o + d; float y = -p.y, j = 1.0 - smoothstep(1.5, 4.5, min(abs(y - 62.0), abs(mod(y - 62.0, 119.0) - 59.5) > 58.0 ? 0.0 : 9.0)), v = fract(p.x / 239.0 + 0.5 * mod(floor((y - 62.0) / 119.0), 2.0)) * 239.0;
        if (y > 64.0) j = max(j, 1.0 - smoothstep(1.5, 4.5, min(v, 239.0 - v)));
        al = (0.40 + 0.10 * vn(p.xy * 0.02) + 0.10 * vn(p.xy * vec2(0.05, 0.2)) + 0.22 * (1.0 - smoothstep(0.0, 4.0, y))) * (1.0 - 0.55 * j) * smoothstep(430.0, 30.0, y);
      }
      else {
        float u = p.z / F / u_cam.z, sd = strm(p.xz);`+(MASON_ON?" g_u = u;":"")+` al = stone(p.xz);
        if (sd < 0.0) {
          vec3 q = o + d * ((-7.0 - o.y) / min(d.y, -1e-3)); if (strm(q.xz) < 0.5) { w = 0.0; al = 0.0; } else al = 0.05;
        } else {
          // the joint in the middle, the border's groove at the rail, a lip round every stream
          float jn = u_spr > 700.0 ? smoothstep(u_spr - 30.0, u_spr - 18.0, p.z) : 1.0; al *= 1.0 - 0.72 * jn * (1.0 - smoothstep(1.4, 2.6 + u, abs(p.x))); al += 0.06 * jn * (1.0 - smoothstep(0.6, 1.6 + u, abs(abs(p.x) - 3.8)));
          float e = p.z - 614.0; al *= 1.0 - 0.62 * (1.0 - smoothstep(1.2, 2.8 + u, abs(e))) * step(abs(p.x), 690.0); al += 0.16 * (1.0 - smoothstep(0.6, 1.8 + u, abs(e + 3.4)));
          al += 0.20 * (1.0 - smoothstep(0.8, 2.2 + u, abs(sd - 1.6))); al *= 1.0 - 0.35 * (1.0 - smoothstep(2.0, 5.0 + u, abs(sd - 4.0)));
          al += 0.12 * (1.0 - smoothstep(0.5, 1.8 + u, TW - abs(p.x)));
          // the shade the coin's stone and the arches' wall keep at their feet
          vec2 k = max(abs(p.xz - vec2(0.0, 418.0 + 0.5 * u_foot)) - vec2(84.0, 418.0 - 0.5 * u_foot), 0.0); al *= 1.0 - 0.55 * u_seat * exp(-length(k) / 6.0);
          al *= 1.0 - 0.60 * exp(-max(u_zf - 34.0 - p.z, 0.0) / 22.0);
        }
      }
    }
    a += vec2(al * w, w);
  }
  a /= float(u_n); o_ = vec4(vec3(sqrt(clamp(a.x, 0.0, 1.0))), a.y);
}`;const LIVE_FS=COMMON+`
uniform sampler2D u_room, u_stone;
uniform float u_time, u_on, u_key, u_rise; uniform vec4 u_pool;      // the pool: x, z, half width, how strong
uniform vec4 u_pour[8]; uniform int u_np;                             // lane, from, how far, how strong
`+(TABLESUN_ON?`uniform sampler2D u_pic; uniform float u_hs;                           // the house behind the arches; 1 = its picture has come
/** how much of the house's light is left over each lane: a rising water takes it, and the filled table stands in the waters' own light alone */
uniform vec4 u_sl;
`:"")+`out vec4 o_;
const float AR = 131.0;
float arch(vec2 q) { float s = u_rise - AR; return q.y > s ? length(vec2(q.x, q.y - s)) - AR : abs(q.x) - AR; }
/** a stream's light at a point of it: dark water, a little light lying on it, and a white's worth running up */
vec3 water(vec2 p) {
  float x = abs(p.x); bool far = x > 522.0; float c = far ? 696.5 : 349.0, m = far ? 523.5 : 174.5, L = far ? (p.x < 0.0 ? 0.0 : 3.0) : (p.x < 0.0 ? 1.0 : 2.0), e = u_zf - 58.0;
  float z = p.y, u = (x - c) / SW; if (z > e) { u = (z - e - 10.0) / 10.0; z += abs(x - c) * 0.5; }
  float s = z * 0.0060 - u_time * 0.22, th = pow(1.0 - abs(vn(vec2(u * 1.3 + L * 7.0, s)) * 2.0 - 1.0), 4.0) + 0.6 * pow(1.0 - abs(vn(vec2(u * 2.0 + L * 11.0 + 4.0, s * 2.1 - u_time * 0.1)) * 2.0 - 1.0), 5.0);
  float lv = of(u_lv, L) / 489.0; vec3 W = wcol(L), col = W * (0.060 + 0.42 * th * (0.42 + 0.58 * lv));
  for (int i = 0; i < 8; i++) {
    if (i >= u_np) break;
    vec4 a = u_pour[i]; if (a.x != L) continue;
    float end = e + 10.0 + (c - m) * 0.5, b = mix(a.y, end, a.z) - z;
    float on = b > 0.0 ? (0.30 + 0.70 * exp(-b / 380.0)) * smoothstep(-20.0, 40.0, z - a.y) : exp(b / 16.0);
    col += W * a.w * on * (0.55 + 1.1 * th) + mix(W, vec3(1.0, 0.93, 0.84), 0.6) * a.w * 1.9 * exp(-b * b / 900.0);
  }
  return col;
}
void main() {
  vec2 px = vec2(gl_FragCoord.x, u_res.y - gl_FragCoord.y), uv = gl_FragCoord.xy / u_res; vec3 o = vec3(u_cx, u_cam.w, 0.0), d = ray(px);
  float t = -o.y / min(d.y, -1e-3); vec3 p = o + d * t; float U = u_cam.z;
  // how much of this pixel the table covers: its two sides, its front, the wall at its end
  float k = F / max(p.z, 600.0) * U, cov = p.z < 600.0 ? clamp((TW - abs(o.x + d.x)) * U + 0.5, 0.0, 1.0) * clamp((o.y + d.y - WL) * U + 0.5, 0.0, 1.0) : clamp((TW - abs(p.x)) * k + 0.5, 0.0, 1.0) * step(p.z, u_zf + 60.0);
  if (d.y >= -1e-3) cov = 0.0;
  vec3 c = vec3(0.0);
  if (cov < 1.0) {
    vec4 r = texture(u_room, uv);
    if (r.a < 0.99 && d.y < 0.0) {              // the black water's own slow sway
      vec3 w = o + d * ((WL - o.y) / d.y); float s = F / w.z * U;
      vec2 n = vec2((vn(w.xz * vec2(0.012, 0.03) + vec2(0.0, u_time * 0.13)) - 0.5) + 0.5 * (vn(w.xz * vec2(0.04, 0.10) + vec2(7.0 - u_time * 0.10, u_time * 0.21)) - 0.5), (vn(w.xz * vec2(0.012, 0.03) + 31.0 + u_time * 0.09) - 0.5));
      vec4 q = texture(u_room, uv + vec2(n.x * 46.0 * s, n.y * 70.0 * s) / u_res); r.rgb = mix(mix(r.rgb, q.rgb, 1.0 - q.a), r.rgb, r.a);
      // the four waters' light, broken on it
      vec3 v = normalize(w - o), rr = reflect(v, normalize(vec3(n.x * 0.75, 1.0, n.y * 0.75))); vec3 g = vec3(0.0);
      for (int i = 0; i < 4; i++) { float f = float(i), h = of(u_lv, f); g += wcol(f) * of(u_lit, f) * step(1.0, h) * (h / 489.0) * pow(max(dot(rr, normalize(vec3(-523.5 + 349.0 * f, h * 0.7, u_zf) - w)), 0.0), 24.0); }
      r.rgb += g * 0.055 * (1.0 - r.a) * smoothstep(0.0, 240.0, abs(w.x) - TW + 200.0);
    }
    c = r.rgb;
  }
  if (cov > 0.0) {
    vec4 s = texture(u_stone, uv); float al = s.r * s.r; vec3 L, col;
    if (p.z < 600.0) col = tone(vec3(0.93, 0.96, 1.0) * al * 0.104);
    else {
      vec3 l = vec3(u_pool.x + 143.0, 1500.0, u_pool.y - 480.0) - p; float dl = length(l); l /= dl;
      float pool = smoothstep(1.0, 0.27, length(p.xz - u_pool.xy) / u_pool.z), key = u_key`+(TABLESUN_ON?" * mix(1.0, 0.62, u_hs * dot(u_sl, vec4(0.25)))":"")+` + u_pool.w * pool; vec3 v = normalize(d), r = vec3(v.x, -v.y, v.z);
      L = vec3(1.0, 0.985, 0.95) * key * (l.y * al + 0.2 * al * pow(max(dot(r, l), 0.0), 40.0)) + vec3(0.93, 0.96, 1.0) * 0.124 * al;
`+(TABLESUN_ON?`      if (u_hs > 0.0) for (int i = 0; i < 4; i++) {   // (TABLESUN: and it falls through each opening onto the stone, most of it through the two beside the light)
        float f = float(i); vec3 q = vec3(clamp(p.x * 0.96, -640.0 + 349.0 * f, -407.0 + 349.0 * f), 0.62 * u_rise, u_zf + 60.0) - p; float e = length(q);
        L += BONE * u_hs * of(u_sl, f) * al * (i == 1 || i == 2 ? 1.0 : 0.55) * (q.y / e * 0.85 + 0.15) * 2.6 * exp(-max(e - 200.0, 0.0) / 300.0) * smoothstep(196.0, 60.0, abs(p.x + 523.5 - 349.0 * f));
      }
`:"")+`      for (int i = 0; i < 4; i++) {
        float f = float(i), h = of(u_lv, f); vec3 q = vec3(clamp(p.x, -660.0 + 349.0 * f, -386.0 + 349.0 * f), min(10.0, h), u_zf - 2.0) - p; float e = length(q);
        L += wcol(f) * al * 0.75 * of(u_lit, f) * step(1.0, h) * (0.25 + 0.75 * h / 489.0) * (max(q.y / max(e, 1.0), 0.0) * 0.8 + 0.2) * exp(-e / 330.0) * (1.0 + 0.25 * of(u_cl, f));
      }
      // the polished face gives back the wall at its end: each water, drawn out and softened the farther it lies
      float dz = max(u_zf - p.z, 0.0), x = p.x + r.x / r.z * dz, y = r.y / r.z * dz, fr = 0.075 + 0.80 * pow(1.0 - r.y, 2.6), so = 6.0 + 0.11 * dz;
      float i = clamp(floor((x + 698.0) / 349.0), 0.0, 3.0), h = of(u_lv, i), in_ = smoothstep(so * 0.5, -so * 0.5, arch(vec2(x + 523.5 - 349.0 * i, y))) * step(abs(x), 698.0);
      float g = in_ * smoothstep(h + so, h - so, y) * step(1.0, h) * of(u_lit, i);
      vec3 re = wcol(i) * g * mix(0.34, 0.95, exp(-max(h - y, 0.0) / (70.0 + 0.3 * h))) * (1.0 + 0.9 * of(u_cl, i)) + vec3(0.040) * (1.0 - in_) * smoothstep(640.0 + so, 640.0 - so, y) * step(abs(x), 740.0);
`+(TABLESUN_ON?`      if (u_hs > 0.0) {   // (TABLESUN: the house behind the wall, through the four openings: drawn out along the lane, softer the farther it lies)
        float bl = so / 349.0, lo = max(log2(277.0 * bl * 0.9), 0.0) + 0.8, hz = 0.0, sn = 0.0;
        for (int j = 0; j < 5; j++) {
          vec2 q = vec2(x, y + (float(j) - 2.0) * so * 1.5 - 0.60 * u_rise) / 349.0; float ry = length(q), t2 = textureLod(u_pic, vec2(0.5 + q.x / 3.7, 0.503 - q.y / 3.7), lo).r;
          hz += t2 * t2 * step(-0.56, q.y); sn += smoothstep(0.170 + bl * 1.6, 0.170 - bl * 1.6, ry) + 0.30 * exp(-max(ry - 0.17, 0.0) / 0.22);
        }
        // (it runs out slowly toward the player, inside its lane: a first try ended with the arch's own head, right over the tiles, and a fresh reader saw it "cut off")
        float tl = exp(-max(y - 0.62 * u_rise, 0.0) / (0.62 * u_rise)), ln = smoothstep(AR + so * 0.4, AR - so * 1.6, abs(x + 523.5 - 349.0 * i)) * step(abs(x), 698.0) * tl;
        re += BONE * u_hs * of(u_sl, i) * ln * (1.0 - smoothstep(h + so, h - so, y) * step(1.0, h)) * (hz * 0.2 * 4.4 + sn * 0.2 * 4.6);
      }
`:"")+`      col = L + re * fr * exp(-dz / 2400.0) * s.a;
      float sd = strm(p.xz);
      if (sd < 60.0) {
        vec3 q = o + d * ((-7.0 - o.y) / d.y); vec3 w = water(sd < 0.0 ? q.xz : p.xz);
        col = mix(w, col + w * al * 0.75 * exp(-max(sd, 0.0) / 14.0), s.a);
      }
      col = tone(col);
    }
    c = mix(c, col, cov);
  }
  c = mix(vec3(0.0196), c, u_on) + (h21(gl_FragCoord.xy + 0.5) - 0.5) / 170.0 * u_on;
  o_ = vec4(max(c, 0.0), 1.0);
}`;export class TableHall{static sources=[{vs:VS,fs:ROOM_FS},{vs:VS,fs:STONE_FS},{vs:VS,fs:LIVE_FS}];cv;ok=false;g=null;p=[];u=[{},{},{}];tex=[];fb=null;size="";key=["",""];moved=[0,0];seen=false;pic(){const g=this.g,P=ArchStage.PIC;if(this.seen||!g||!P)return;g.activeTexture(g.TEXTURE7);g.bindTexture(g.TEXTURE_2D,g.createTexture());g.texImage2D(g.TEXTURE_2D,0,g.R8,g.RED,g.UNSIGNED_BYTE,P);g.generateMipmap(g.TEXTURE_2D);for(const[p,v]of[[g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D,p,v);this.seen=true}begun=null;constructor(later=false){this.cv=document.createElement("canvas");this.cv.setAttribute("aria-hidden","true");this.g=this.cv.getContext("webgl2",{antialias:false,alpha:false});if(this.g)this.begun=begin(this.g,TableHall.sources);if(!later)this.finish(true)}finish(wait=false){const g=this.g,b=this.begun;if(!g||!b)return true;if(!wait&&!b.can)return true;if(!wait&&!b.done())return false;this.begun=null;try{for(let k=0;k<3;k++)this.p.push(b.take(k,this.u[k]));g.bindVertexArray(g.createVertexArray());g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);for(let i=0;i<2;i++){const t=g.createTexture();this.tex.push(t);g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,t);for(const[a,v]of[[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D,a,v)}this.fb=g.createFramebuffer();this.ok=true}catch(e){console.warn("the hall is unavailable:",e)}return true}get gl(){return this.g}get lost(){return!this.g||this.g.isContextLost()}frame(sec,v){const g=this.g;if(!g||!this.ok||v.W<8||v.H<8)return;if(this.cv.width!==v.W||this.cv.height!==v.H){this.cv.width=v.W;this.cv.height=v.H}const U=v.S/697.76,zf=600*v.zWall,lv=v.lv.map(x=>x*v.rise);const cam=[v.W/2,v.yH,U,(v.bottom-v.yH)/U],cx=v.camWx*697.76;const size=v.W+" "+v.H,now=performance.now();if(this.size!==size){this.size=size;this.key=["",""];for(let i=0;i<2;i++){g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,this.tex[i]);g.texImage2D(g.TEXTURE_2D,0,g.RGBA8,v.W,v.H,0,g.RGBA,g.UNSIGNED_BYTE,null)}}const eye=[size,...cam,cx,zf,v.seat?1:0,v.foot||594,v.spring||648].map(x=>typeof x==="number"?x.toFixed(2):x).join(" ");const glow=[...lv.map(x=>Math.round(x/14)),...v.cl.map(x=>Math.round(x*6)),...v.lit.map(x=>Math.round(x*8))].join(" ");g.viewport(0,0,v.W,v.H);const both=k=>{const u2=this.u[k];g.useProgram(this.p[k]);g.uniform2f(u2.u_res,v.W,v.H);g.uniform4f(u2.u_cam,cam[0],cam[1],cam[2],cam[3]);g.uniform1f(u2.u_cx,cx);g.uniform1f(u2.u_zf,zf);if(u2.u_seat)g.uniform1f(u2.u_seat,v.seat?1:0);if(u2.u_foot)g.uniform1f(u2.u_foot,v.foot||594);if(u2.u_spr)g.uniform1f(u2.u_spr,v.spring||648);if(u2.u_lv)g.uniform4fv(u2.u_lv,lv);if(u2.u_cl)g.uniform4fv(u2.u_cl,v.cl);if(u2.u_lit)g.uniform4fv(u2.u_lit,v.lit);return u2};[eye+glow,eye].forEach((key,k)=>{const move=key!==this.key[k];if(!move&&!(this.moved[k]>0&&now-this.moved[k]>110))return;const eyeOnly=this.key[k]!==""&&this.key[k].startsWith(eye);this.key[k]=key;this.moved[k]=move?now:0;g.activeTexture(g.TEXTURE0+k);g.bindTexture(g.TEXTURE_2D,null);g.bindFramebuffer(g.FRAMEBUFFER,this.fb);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,this.tex[k],0);const u2=both(k);g.uniform1i(u2.u_n,!move?6:k===0&&eyeOnly&&v.W*v.H<13e5?4:2);g.drawArrays(g.TRIANGLE_STRIP,0,4);g.bindFramebuffer(g.FRAMEBUFFER,null);g.bindTexture(g.TEXTURE_2D,this.tex[k])});const u=both(2);g.uniform1i(u.u_room,0);g.uniform1i(u.u_stone,1);if(TABLESUN_ON){this.pic();g.uniform1i(u.u_pic,7);g.uniform1f(u.u_hs,this.seen?1:0);g.uniform4fv(u.u_sl,v.sun||[1,1,1,1])}g.uniform1f(u.u_time,sec%3600);g.uniform1f(u.u_on,v.on);g.uniform1f(u.u_key,v.key);g.uniform1f(u.u_rise,v.rise);g.uniform4f(u.u_pool,v.pool[0]*697.76,v.pool[1]*600,v.pool[2],v.pool[3]);const ps=v.pours.slice(-8),a=new Float32Array(32);ps.forEach((q,i)=>a.set([q.lane,q.from*600,q.at,q.a],i*4));g.uniform4fv(u.u_pour,a);g.uniform1i(u.u_np,ps.length);g.drawArrays(g.TRIANGLE_STRIP,0,4)}rest(){const g=this.g;this.cv.remove();this.cv.width=this.cv.height=1;this.size="";this.key=["",""];if(g)for(let i=0;i<2;i++){g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,this.tex[i]);g.texImage2D(g.TEXTURE_2D,0,g.RGBA8,1,1,0,g.RGBA,g.UNSIGNED_BYTE,null)}}}
