#version 300 es
precision highp float;
const vec3 ACCENT = vec3(0.90, 0.30, 0.16);
#ifdef RIDELAMP
const float LAMP = 1.0;
const vec3 BG = vec3(0.019);
#else
const float LAMP = 0.0;
#ifdef RIDEWALL
const vec3 BG = vec3(0.0196);
#else
const vec3 BG = vec3(0.05);
#endif
#endif
#ifdef RIDETILE
const float TILE = 1.0;
#else
const float TILE = 0.0;
#endif
#ifdef RIDEFACES
const float FACES = 1.0;
#else
const float FACES = 0.0;
#endif
#ifdef RIDEWELD
const float WELD = 1.0;
#else
const float WELD = 0.0;
#endif
#if defined(RIDEEDGE2)
const float EDGE = 2.0;
#elif defined(RIDEEDGE)
const float EDGE = 1.0;
#else
const float EDGE = 0.0;
#endif
#if defined(RIDECARVE2)
const float CARVE = 2.0;
#elif defined(RIDECARVE)
const float CARVE = 1.0;
#else
const float CARVE = 0.0;
#endif
const vec3 INKC = vec3(6.0, 5.0, 4.0) / 255.0;
const vec3 BONEC = vec3(242.0, 238.0, 232.0) / 255.0;
const vec3 BONE_S = vec3(0.863, 0.843, 0.816);
const vec3 TILE_S = vec3(0.086, 0.075, 0.059);
const float TILE_T = 0.32;
const float LAMP_AMB = 0.55, LAMP_W = 1.0, LAMP_R = 9.0, LAMP_H = 1.6, LAMP_RH = 2.8;
float lampAtt(float d) {
float w = d / LAMP_R, h = d / LAMP_RH;
return LAMP_W / (1.0 + w * w) + LAMP_H / (1.0 + h * h);
}
vec3 lampWarm(float att) { return mix(vec3(1.0), vec3(1.07, 0.93, 0.83), clamp(att * 1.2, 0.0, 1.0)); }
const float EMBER_POOL = 2.0;
const vec3 POOLC = vec3(0.60, 0.38, 0.31);
const float BACKLIGHT = 2.0;
float hash21(vec2 v) {
return fract(sin(dot(v, vec2(12.9898, 78.233))) * 43758.5453);
}
out vec4 fragColor;
uniform vec2 u_resolution;
uniform float u_time;
uniform vec4 u_won[100];
uniform int u_count;
uniform float u_step;
uniform float u_lnMul;
uniform float u_weight;
uniform float u_weighMode;
uniform float u_heads;
uniform float u_travel;
uniform vec4 u_walk[28];
uniform float u_at;
uniform float u_dim;
uniform float u_target;
uniform float u_targetIn;
uniform float u_camY;
uniform float u_locked;
uniform float u_reveal;
uniform float u_turn;
uniform float u_base;
uniform float u_block;
uniform float u_struck;
uniform float u_hunt;
uniform float u_huntAmt;
uniform float u_fam;
uniform float u_rise;
uniform float u_lift;
uniform float u_seat;
uniform float u_water;
uniform float u_waterIn;
uniform vec2 u_hit;
uniform float u_wake;
uniform float u_figOut;
uniform float u_tick;
uniform float u_barRun;
const float TENTH = 0.09531018;
const float BREAKEVEN = 0.0;
const float RUN = 1.0;
const float TRACK_X = 1.0;
const float TRACK_Z = 0.30;
const float Z_NEAR = 4.4;
const float ZOOM = 0.30;
const float HEAD_X = 0.22;
const float LIFT_Y = 0.02;
const float WIDE = 1.10;
const float DEEP = 0.85;
uniform float u_hsc;
#define HSC u_hsc
uniform float u_scale;
float walkAt(int i) {
i = clamp(i, 0, 111);
int j = i / 4, k = i - j * 4;
vec4 v = u_walk[j];
return k == 0 ? v.x : k == 1 ? v.y : k == 2 ? v.z : v.w;
}
float wonAt(int i) {
if (i <= 0 || i > 100) return -1.0;
int j = (i - 1) / 4, k = (i - 1) - j * 4;
vec4 v = u_won[j];
return k == 0 ? v.x : k == 1 ? v.y : k == 2 ? v.z : v.w;
}
float lnStep(int i) { return walkAt(i); }
float cross2(vec2 a, vec2 b) { return a.x * b.y - a.y * b.x; }
float quadCov(vec2 p, vec2 a, vec2 b, vec2 c, vec2 d, float aaP) {
float w = cross2(b - a, c - a) >= 0.0 ? 1.0 : -1.0;
float s1 = w * cross2(b - a, p - a) / max(length(b - a), 1e-6);
float s2 = w * cross2(c - b, p - b) / max(length(c - b), 1e-6);
float s3 = w * cross2(d - c, p - c) / max(length(d - c), 1e-6);
float s4 = w * cross2(a - d, p - d) / max(length(a - d), 1e-6);
return smoothstep(0.0, aaP, min(min(s1, s2), min(s3, s4)));
}
float quadCovC(vec2 p, vec2 a, vec2 b, vec2 c, vec2 d, float aaP) {
float w = cross2(b - a, c - a) >= 0.0 ? 1.0 : -1.0;
float s1 = w * cross2(b - a, p - a) / max(length(b - a), 1e-6);
float s2 = w * cross2(c - b, p - b) / max(length(c - b), 1e-6);
float s3 = w * cross2(d - c, p - c) / max(length(d - c), 1e-6);
float s4 = w * cross2(a - d, p - d) / max(length(a - d), 1e-6);
if (EDGE > 0.5) {
float h = 0.5 * aaP;
if (EDGE > 1.5) {
vec2 lo = min(min(a, b), min(c, d)), hi = max(max(a, b), max(c, d));
if (min(hi.x - lo.x, hi.y - lo.y) < 2.0 * aaP &&
(p.x < lo.x - h || p.x > hi.x + h || p.y < lo.y - h || p.y > hi.y + h)) return 0.0;
}
float e1 = smoothstep(-h, h, s1), e2 = smoothstep(-h, h, s2);
float e3 = smoothstep(-h, h, s3), e4 = smoothstep(-h, h, s4);
float st13 = min(e1, e3) - (1.0 - max(e1, e3));
float st24 = min(e2, e4) - (1.0 - max(e2, e4));
return clamp(min(st13, st24), 0.0, 1.0);
}
return smoothstep(-0.5 * aaP, 0.5 * aaP, min(min(s1, s2), min(s3, s4)));
}
vec3 inkRamp(float L) { float t = clamp((L - 10.0 / 255.0) / (210.0 / 255.0), 0.0, 1.0); return vec3(10.0 + 210.0 * t, 9.0 + 206.0 * t, 8.0 + 200.0 * t) / 255.0; }
float lineDist(vec2 p, vec2 a, vec2 b) { return abs(cross2(normalize(b - a), p - a)); }
vec2 project(vec3 w) { return vec2(w.x / w.z, w.y / w.z); }
vec3 rev(vec3 w) {
#ifdef RIDEWALL
w += vec3(TRACK_Z * u_seat, -u_lift, TRACK_X * u_seat);
#endif
if (u_reveal <= 0.001) return w;
float th = u_reveal * -u_turn;
float cs = cos(th), sn = sin(th);
vec3 p = w - vec3(0.0, 0.0, Z_NEAR);
p = vec3(p.x * cs + p.z * sn, p.y, -p.x * sn + p.z * cs);
return p + vec3(0.0, 0.0, Z_NEAR + u_reveal * 7.0);
}
float segDist(vec2 p, vec2 a, vec2 b) {
vec2 pa = p - a, ba = b - a;
float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-9), 0.0, 1.0);
return length(pa - ba * h);
}
float levelLine(vec2 c, float H, float s, vec2 off) {
float y = (H - u_camY) * HSC;
vec2 pA = project(rev(vec3( 6.0 * TRACK_X * RUN, y, Z_NEAR - 6.0 * TRACK_Z * RUN))) * s + off;
vec2 pB = project(rev(vec3(-90.0 * TRACK_X * RUN, y, Z_NEAR + 90.0 * TRACK_Z * RUN))) * s + off;
return segDist(c, pA, pB);
}
#ifdef RIDEWALL
const float WTT = TRACK_X * TRACK_X + TRACK_Z * TRACK_Z;
const float WUMAX = 1.98;
const float WCAP = 0.80;
const float WBUTT = 0.08;
const float WROW = 2.60;
const vec2 W4[4] = vec2[4](vec2(0.125, 0.375), vec2(-0.375, 0.125), vec2(0.375, -0.125), vec2(-0.125, -0.375));
const vec2 W8[8] = vec2[8](vec2(0.0625, -0.1875), vec2(-0.0625, 0.1875), vec2(0.3125, 0.0625), vec2(-0.1875, -0.3125),
vec2(-0.3125, 0.3125), vec2(-0.4375, -0.0625), vec2(0.1875, 0.4375), vec2(0.4375, -0.4375));
float wh1(float n) { return fract(sin(n * 12.9898 + 4.1) * 43758.5453); }
float wh2(float a, float b) { return hash21(vec2(a + 0.5, b * 1.7 + 0.5)); }
float wCut(float fam, vec2 q, vec2 sz) {
float n = max(1.0, floor(sz.x / max(sz.y, 1.0) + 0.5)), d;
vec2 g = vec2(fract(q.x * n), q.y);
#ifdef PLANSIGN
if (true) d = planCut(g, 0.0, fam); else
#endif
if (fam < 0.5) { float a = length(g), b = length(1.0 - g); d = min(min(abs(a - 0.333), abs(a - 0.667)), min(abs(b - 0.333), abs(b - 0.667))); }
else if (fam < 1.5) { float a = g.x + g.y; d = min(min(abs(a - 0.333), abs(a - 0.667)), min(abs(a - 1.333), abs(a - 1.667))) * 0.707; }
else if (fam < 2.5) { d = min(abs(g.y - 0.333), abs(g.y - 0.667)); }
else { vec2 e = min(g, 1.0 - g); d = abs(length(e) - 0.333); }
float w = max(0.75, 0.030 * sz.y);
return 1.0 - smoothstep(w - 0.5, w + 0.5, d * sz.y);
}
bool wButt(int k) { float a = u_base + float(k); return u_block > 0.5 && a > 0.5 && abs(mod(a - 1.0, u_block)) < 0.5; }
float wTop(int k) {
float hh = (lnStep(k) - u_camY) * HSC;
float e = clamp(u_at - float(k) + 1.0, 0.0, 1.0);
if (k == 0 && u_base < 0.5) e = clamp(u_at * 2.0, 0.0, 1.0);
return hh - u_rise * 1.5 * (1.0 - smoothstep(0.0, 0.85, e));
}
float wBarOn() { return 1.0 - smoothstep(0.42, 0.56, abs((u_target - u_camY) * HSC) / Z_NEAR * u_scale) * (1.0 - u_reveal); }
float wBarAir(vec2 c, vec2 m) { return mix(1.0, 1.0 - smoothstep(0.08, 0.34, abs(c.x - m.x)), clamp(u_lift, 0.0, 1.0)); }
float wDeep(int k) { return WIDE * 1.04 * clamp(exp(lnStep(k) * 0.45), 0.62, 1.72); }
#ifdef RIDECUT
float wRelief(float fam, vec2 q, vec2 sz, float th) {
float d;
#ifdef PLANSIGN
if (true) d = planCut(q, 0.0, fam); else
#endif
if (fam < 0.5) { float a = length(q), b = length(1.0 - q); d = min(min(abs(a - 0.333), abs(a - 0.667)), min(abs(b - 0.333), abs(b - 0.667))); }
else if (fam < 1.5) { float a = q.x + q.y; d = min(min(abs(a - 0.333), abs(a - 0.667)), min(abs(a - 1.333), abs(a - 1.667))) * 0.707; }
else if (fam < 2.5) { d = min(abs(q.y - 0.333), abs(q.y - 0.667)); }
else {
float l = length(min(q, 1.0 - q));
d = min(abs(l - 0.333), min(abs(l - 0.140) + 0.012, abs(l - 0.500) + 0.018));
}
return 1.0 - smoothstep(th * sz.y - 0.6, th * sz.y + 0.6, d * sz.y);
}
#endif
#ifdef RIDEWATER
float gW = -1e4;
float gY = 0.0, gF = 1.0;
float gT = 0.0;
float g_al = 1.0;
float gS = 0.0;
vec2 gD = vec2(0.0);
#endif
vec4 wallAt(vec2 c, float s, vec2 off, vec3 air) {
vec2 cc = (c - off) / s;
#ifdef RIDEWATER
cc = (cc + gD) * vec2(1.0, gF);
#endif
float th = u_reveal * -u_turn, cs = cos(th), sn = sin(th), back = Z_NEAR + u_reveal * 7.0;
vec3 E = vec3(back * sn, u_lift, Z_NEAR - back * cs);
vec3 R = vec3(cc.x * cs - sn, cc.y, cc.x * sn + cs);
#ifdef RIDEWATER
E.y += gY;
#endif
int kMax = int(ceil(u_at - 0.001));
vec2 O = vec2(-u_at * TRACK_X, Z_NEAR + u_at * TRACK_Z);
float gi = (R.x * TRACK_X - R.z * TRACK_Z) / WTT, gu = (R.x * TRACK_Z + R.z * TRACK_X) / WTT;
float i0 = ((E.x - O.x) * TRACK_X - (E.z - O.y) * TRACK_Z) / WTT;
float u0 = ((E.x - O.x) * TRACK_Z + (E.z - O.y) * TRACK_X) / WTT;
if (gu < 1e-3) return vec4(0.0);
float t = max(0.05, (-WBUTT - 0.01 - u0) / gu), tEnd = min((WUMAX - u0) / gu, 42.0 + u_reveal * 7.0);
#ifdef RIDEWATER
t = max(t, gT);
#ifdef BARWATER
float tF = gF > 0.0 && R.y * gW > 0.0 ? (gW - E.y) / R.y : 1e9, thru = 1.0 - smoothstep(0.25, 1.10, abs(gW));
#ifdef RIDESTONE
if (gS > 0.5) t = max(t, tF); else
#endif
if (thru < 0.004) tEnd = min(tEnd, tF);
#else
if (gF > 0.0 && R.y < 0.0) tEnd = min(tEnd, (gW - E.y) / R.y);
#endif
#endif
int k = int(floor(i0 + gi * t + 0.5));
if (k > kMax) { if (gi >= 0.0) return vec4(0.0); k = kMax; t = max(t, (float(k) + 0.5 - i0) / gi); }
if (k < 0) { if (gi <= 0.0) return vec4(0.0); k = 0; t = max(t, (-0.5 - i0) / gi); }
float hw = abs(gi) < 1e-5 ? 1e9 : 0.0;
int face = -1;
float top = 0.0;
int far = u_count > 0 ? 56 : 0;
for (int n = 0; n < far; n++) {
if (t >= tEnd || k < 0 || k > kMax) break;
float tb = hw > 0.0 ? 1e9 : (float(k) + (gi > 0.0 ? 0.5 : -0.5) - i0) / gi;
top = wTop(k);
float tn = ((wButt(k) ? -WBUTT : 0.0) - u0) / gu;
float a = max(t, tn), b = min(tb, (wDeep(k) - u0) / gu);
#ifdef RIDEWATER
b = min(b, tEnd);
#endif
if (a < b) {
if (E.y + R.y * a < top) { face = tn >= t ? 0 : 1; t = a; break; }
if (R.y < 0.0 && E.y + R.y * b < top) { face = 2; t = (top - E.y) / R.y; break; }
}
t = tb;
k += gi > 0.0 ? 1 : -1;
}
if (face < 0) return vec4(0.0);
float i = i0 + gi * t, u = u0 + gu * t, y = E.y + R.y * t, dn = top - y;
float al = i - float(k) + 0.5, sAbs = u_base + float(k);
float px = 1.0 / (s * u_resolution.y);
float pxY = px * t, pxI = px * t / max(gu * WTT, 0.05);
bool up = wonAt(k) > 0.5, butt = wButt(k), first = sAbs < 0.5;
float hCap = butt ? WCAP + 0.12 : WCAP;
float key = up ? 1.0 : first ? 0.55 : 0.0;
float seen = clamp(u_lift / 2.0, 0.0, 1.0);
vec3 o;
#ifdef RIDESTONE
float ri = wh1(sAbs * 5.3 + 2.0), rl = wh1(sAbs * 2.1 + 0.7) < 0.5 ? -1.0 : 1.0, hit = 0.25 * (0.55 + 0.85 * ri) * (gF < 0.0 ? 0.35 : 1.0);
#endif
if (face == 0) {
float W = 1.044, x = al * W, ex = min(al, 1.0 - al) * W, pxX = pxI * W;
bool cap = dn < hCap;
float ds = dn - hCap + WROW * 0.45 * wh1(sAbs * 1.9 + 7.0);
float r = floor(ds / WROW), fy = cap ? dn : ds - r * WROW, hS = cap ? hCap : WROW;
float fine = smoothstep(5.0, 18.0, 1.0 / pxI), under = max(dn - hCap, 0.0);
float bev = cap ? 0.045 : 0.060, jn = 0.012;
float dT = fy, dB = hS - fy, m = min(min(dT, dB), ex);
float id = wh2(sAbs, r + 3.0);
float body = cap ? mix(0.245, 0.76, key) * mix(1.0, mix(0.80, 0.78, key), seen) *
#ifdef RIDESTONE
mix(1.08, 0.80, fy / hS)
#else
mix(1.14, 0.66, fy / hS)
#endif
: mix(0.170, 0.33, key) * (0.90 + 0.20 * id);
float edge = m == dT ? (cap ? 1.35 : 1.12) : m == dB ? (cap ? 0.45 : 0.80) : (al < 0.5 ? 1.10 : 0.50);
float soft = max(pxY, pxX);
float L = mix(body * edge, body, smoothstep(bev - soft, bev + soft, m));
#ifdef RIDESTONE
if (cap) L *= 1.0 + hit * (0.12 + chisel(rl * x + (1.3 * ri - 0.65) * fy + 31.0 * ri, fy, soft, 0.40)) * smoothstep(bev * 0.6, bev * 1.4, m);
#endif
#ifdef RIDECUT
if (false) {
#else
if (cap && wh1(sAbs * 3.7 + 1.0) < 0.36 && !first) {
#endif
vec2 q = vec2((x - bev) / (W - 2.0 * bev), (fy - bev) / (hS - 2.0 * bev));
if (min(q.x, q.y) > 0.0 && max(q.x, q.y) < 1.0) {
vec2 sz = vec2((W - 2.0 * bev) / pxX, (hS - 2.0 * bev) / pxY);
float f2 = smoothstep(14.0, 30.0, min(sz.x, sz.y));
float cu = wCut(u_fam, q, sz), lp = wCut(u_fam, clamp(q - vec2(0.0, 1.4 / max(sz.y, 1.0)), 0.0, 1.0), sz);
L *= 1.0 - 0.60 * cu * f2;
L += body * 0.70 * max(0.0, lp - cu) * f2;
}
}
L = mix(body, L, fine * (cap ? 1.0 : 0.35 + 0.65 * exp(-under * 0.9)));
float jt = 1.0 - smoothstep(jn, jn + 1.2 * pxY, min(dT, dB)), js = 1.0 - smoothstep(jn, jn + 1.2 * pxX, ex);
L *= 1.0 - (cap ? 0.0 : 0.30 * jt * fine) - 0.55 * js * fine * (1.0 - (cap ? 0.0 : jt));
#ifdef RIDECUT
if (!cap) {
float wy = (y / HSC + u_camY) * 7.0 / W, rw = floor(wy);
vec2 q = vec2(al, fract(wy)), sz = vec2(W / pxX, W / pxY);
float f2 = u_fam < 2.5 ? smoothstep(7.0, 38.0, min(sz.x, sz.y)) : smoothstep(14.0, 46.0, min(sz.x, sz.y)), wid;
float tl = k > 0 ? 0.5 * (top + wTop(k - 1)) : top, tr = k < kMax ? 0.5 * (top + wTop(k + 1)) : top;
float dnS = mix(tl, tr, al) - y;
if (u_fam < 1.5) {
if (hash21(vec2(sAbs, rw)) < 0.5) q.x = 1.0 - q.x;
wid = mix(0.022, 0.120, smoothstep(0.6, 4.0, dnS));
} else {
if (u_fam < 2.5 && mod(sAbs + rw, 2.0) < 0.5) q = q.yx;
wid = u_fam < 2.5 ? mix(0.030, 0.090, smoothstep(0.6, 4.0, dn + (fract(wy) - 0.5) * W)) : mix(0.028, 0.058, smoothstep(0.6, 4.0, dnS));
}
#ifdef RIDEWATER
if (gF < 0.0) f2 *= 0.30;
#ifdef RIDESTONE
if (gS > 0.5) f2 *= 0.30;
#endif
#endif
float cu = wRelief(u_fam, q, sz, wid), lp = wRelief(u_fam, clamp(q + vec2(0.0, 2.2 / max(sz.y, 1.0)), 0.0, 1.0), sz, wid);
L *= 1.0 - 0.66 * cu * f2;
L += (0.22 + 0.34 * key) * max(0.0, lp - cu) * f2;
L *= 1.0 + 0.42 * (1.0 - cu) * f2;
}
#endif
if (!cap) L *= 1.0 - 0.72 * exp(-under * 5.0);
#ifdef RIDECUT
L *= mix(exp(-under * 0.22), 1.0, 0.035);
#else
L *= mix(exp(-under * 0.31), 1.0, 0.035);
#endif
float sh = 1.0 - smoothstep(0.018, 0.018 + 1.3 * pxY, dn);
L = mix(L, mix(0.62, 1.0, key), sh * 0.92);
o = inkRamp(L);
} else if (face == 1) {
float un = butt ? -WBUTT : 0.0, uf = wDeep(k);
float body = mix(0.135, 0.32, key) * mix(1.10, 0.70, clamp((u - un) / max(uf - un, 1e-3), 0.0, 1.0));
if (u < 0.0) body = mix(0.200, 0.46, key);
float L = body * (dn < hCap ? 1.0 : 0.62);
L *= mix(exp(-max(dn - hCap, 0.0) * (u < 0.0 ? 0.50 : 0.45)), 1.0, 0.03);
#ifdef RIDESTONE
L *= 1.0 + hit * (0.12 + chisel(rl * u + (0.9 - 1.5 * ri) * dn + 17.0 * ri, dn, max(pxY, px * t / max(abs(gu), 0.05)), 0.40));
L *= 1.0 - 0.50 * (1.0 - smoothstep(0.012, 0.012 + 1.4 * pxY, abs(dn - hCap)));
#endif
int kn = k + (gi > 0.0 ? -1 : 1);
if (u >= 0.0 && kn >= 0 && kn <= kMax) L *= 0.66 + 0.34 * smoothstep(0.0, 0.42, y - wTop(kn));
float sh = 1.0 - smoothstep(0.018, 0.018 + 1.3 * pxY, dn);
L = mix(L, mix(0.36, 0.62, key), sh * 0.8);
o = inkRamp(L);
} else {
float un = butt ? -WBUTT : 0.0, uf = wDeep(k), W = 1.044;
float slope = max(-R.y, 0.02) / max(length(R), 0.1);
float pxU = pxY / slope, pp = max(pxI * W, 0.4 * pxU);
float body = mix(mix(0.255, 0.36, seen), mix(0.90, 0.98, seen), key), L = body * mix(1.03, mix(0.86, 0.80, seen), clamp((u - un) / max(uf - un, 1e-3), 0.0, 1.0));
float shade = 0.0;
for (int j = 1; j <= 3; j++) {
int kk = k - j; if (kk < 0) break;
float dist = (al + float(j - 1)) * W;
shade = max(shade, smoothstep(-0.10, 0.16, wTop(kk) - top - dist * 0.95));
}
if (k < kMax) shade = max(shade, 0.55 * smoothstep(0.10, 0.5, wTop(k + 1) - top) * exp(-(1.0 - al) * W * 5.0));
L *= 1.0 - mix(0.45, 0.58, seen) * shade;
#ifdef RIDESTONE
L *= 1.0 + 0.8 * hit * (0.12 + chisel(rl * al * W + 23.0 * ri, u, max(pp, pxU * 0.5), 0.40));
#endif
float sh = 1.0 - smoothstep(0.020, 0.020 + pp, u - un);
L = mix(L, mix(0.42, 1.0, key), sh * 0.85);
o = inkRamp(L);
if (EMBER_POOL >= 0.5) {
vec2 mAt = vec2(0.0);
{ vec3 w = rev(vec3(0.0, (u_lnMul - u_camY) * HSC, Z_NEAR)); mAt = project(w) * s + off; }
float pw = min(1.0, exp(-distance(c, mAt) * (EMBER_POOL > 1.5 ? 11.0 : 16.0)) * (EMBER_POOL > 1.5 ? 0.85 : 0.6));
o = mix(o, o * vec3(1.05, 0.88, 0.72) + POOLC * 0.06, pw);
vec2 bs = (c - mAt) * vec2(1.0, 2.2);
o *= 1.0 - 0.60 * seen * exp(-dot(bs, bs) * 16000.0);
}
}
float bIdx = u_block > 0.5 ? floor(max(0.0, sAbs - 1.0) / u_block) : -1.0;
float heat = (u_struck >= 0.0 && u_block > 0.5 && abs(bIdx - u_struck) < 0.5) ? 0.5
: (u_hunt >= 0.0 && u_block > 0.5 && abs(bIdx - u_hunt) < 0.5) ? 0.34 * u_huntAmt : 0.0;
if (heat > 0.001 && !first) o = mix(o, min(o * vec3(1.42, 0.50, 0.27) + ACCENT * 0.045, vec3(1.0)), min(1.0, heat * 1.9) * exp(-max(dn, 0.0) * 0.30));
float fz = 1.0 - exp(-max(0.0, t - u_reveal * 7.0 - Z_NEAR) * 0.062);
o = mix(o, air, fz * 0.75);
#ifdef RIDEWATER
#ifdef BARWATER
if (y < gW) {
float T = u_time * u_rise, dep = max(gW - y, 0.0);
float net = sin(i * 1.7 + y * 1.3 + T * 0.8) + sin(i * 2.9 - y * 0.8 - T * 0.6) + sin(i * 0.9 + y * 2.3 + T * 0.5); net = 1.0 - min(abs(net) * 1.1, 1.0);
o *= (0.66 + 0.75 * net * net * exp(-dep * 0.10)) * (0.55 + 0.45 * exp(-dep * 0.055)) * vec3(0.95, 0.985, 1.0);
o += vec3(0.86, 0.84, 0.80) * 0.34 * exp(-abs(dep - 0.05 - 0.035 * sin(i * 5.0 + T * 1.9)) / (0.030 + 1.2 * pxY)) * (0.55 + 0.45 * sin(i * 9.0 + T * 1.3)) * exp(-0.05 * dn);
#ifdef RIDESTONE
if (gS > 0.5) { if (face == 0) o *= 1.0 - 0.55 * smoothstep(0.42, 0.50, abs(al - 0.5)); float a = exp(-max(dn - hCap - 1.0, 0.0) * 0.8) * exp(-dep * 0.45); return vec4(o * a, a); }
#endif
float a = exp(-max(dn - hCap - 5.5, 0.0) * 0.42) * (t > tF ? thru : 1.0);
return vec4(o * 1.18 * a, a);
}
#endif
if (gF > 0.0) {
o *= 0.55 + 0.45 * smoothstep(0.0, 0.55, y - gW);
o += air * 1.6 * (1.0 - smoothstep(0.010, 0.010 + 1.6 * pxY, y - gW)) * (0.55 + 0.45 * sin(i * 9.0 + u_time * u_rise * 1.7));
}
#ifdef BARWATER
if (t > tF) return vec4(o * thru, thru);
#endif
return vec4(o, 1.0);
#else
#ifdef RIDECUT
float a = exp(-max(dn - hCap - 3.0, 0.0) * 0.50);
#else
float a = exp(-max(dn - hCap - 2.0, 0.0) * 0.55);
#endif
return vec4(o * a, a);
#endif
}
#endif
void main() {
vec2 uv = gl_FragCoord.xy;
vec2 c = (uv - 0.5 * u_resolution) / u_resolution.y;
float aspect = u_resolution.x / u_resolution.y;
float aa = 1.4 / u_resolution.y;
vec3 col = BG;
vec3 skyAdd = vec3(0.0);
#ifdef RIDEZOOM
float s = u_scale;
#else
float s = ZOOM * (1.0 - u_reveal * 0.55);
#endif
vec2 off = vec2(HEAD_X * (1.0 - u_reveal * 0.85) * aspect, LIFT_Y + u_reveal * 0.05);
#ifdef RIDEWALL
vec2 offL = off;
off.y += u_lift * s / (Z_NEAR + u_seat + u_reveal * 7.0);
#endif
float head = u_at;
vec2 mAt = project(rev(vec3(0.0, (u_lnMul - u_camY) * HSC, Z_NEAR))) * s + off;
float mOn = (u_count > 0 && EMBER_POOL >= 0.5) ? 1.0 : 0.0;
const vec3 EMBER = vec3(0.60, 0.38, 0.31);
float stand = smoothstep(-0.30, 0.30, u_lnMul - u_target);
vec3 skyC = mix(EMBER, vec3(0.90, 0.89, 0.86), stand);
if (BACKLIGHT > 0.5 && u_count > 0) {
vec2 bd = (c - mAt) * vec2(0.62, 1.0);
float r2 = dot(bd, bd);
vec3 bl = skyC * (0.89 / max(dot(skyC, vec3(0.2126, 0.7152, 0.0722)), 0.05));
#ifdef RIDEWALL
col += bl * 0.050 * exp(-r2 * 3.0);
#else
col += bl * (BACKLIGHT > 1.5 ? 0.032 * exp(-r2 * 5.0)
: 0.070 * exp(-r2 * 6.0) + 0.040 * exp(-r2 * 30.0));
#endif
}
{
float ell = levelLine(c, 0.0, s, off);
col = mix(col, vec3(0.19), (1.0 - smoothstep(0.0008, 0.0008 + aa * 1.6, ell)) * 0.85 * BREAKEVEN);
}
if (u_target > -8.0) {
float y = (u_target - u_camY) * HSC;
vec2 pA = project(rev(vec3( 6.0 * TRACK_X * RUN, y, Z_NEAR - 6.0 * TRACK_Z * RUN))) * s + off;
vec2 pB = project(rev(vec3(-90.0 * TRACK_X * RUN, y, Z_NEAR + 90.0 * TRACK_Z * RUN))) * s + off;
float tl = segDist(c, pA, pB);
col = mix(col, vec3(0.56), (1.0 - smoothstep(0.0011, 0.0011 + aa * 1.7, tl)) * 0.92 * u_targetIn * u_barRun
#ifdef RIDEWALL
* wBarOn() * wBarAir(c, project(rev(vec3(0.0, y, Z_NEAR))) * s + off)
#endif
);
if (u_tick > 0.0001) {
vec2 bH = project(rev(vec3(0.0, y, Z_NEAR))) * s + off;
float tk = segDist(c, bH - vec2(u_tick, 0.0), bH + vec2(u_tick, 0.0));
col = mix(col, vec3(0.74), (1.0 - smoothstep(0.0013, 0.0013 + aa * 1.7, tk)) * 0.95 * u_targetIn);
}
}
if (u_locked > -8.0) {
float ll = levelLine(c, u_locked, s, off);
col = mix(col, ACCENT * 0.75, (1.0 - smoothstep(0.0009, 0.0009 + aa * 1.6, ll)) * 0.65);
}
{
float drainY = ((-u_camY * HSC - 9.0) / Z_NEAR) * s
#ifdef RIDEWALL
+ offL.y;
#else
+ off.y;
#endif
float glow = exp(-abs(c.y - drainY) * 6.00);
float wash = exp(-abs(c.y - drainY) * 1.15);
skyAdd = skyC * (0.10 * glow + 0.042 * wash);
if (LAMP > 0.5) {
vec2 ed = uv / u_resolution;
skyAdd *= smoothstep(0.0, 0.16, ed.x) * (1.0 - smoothstep(0.84, 1.0, ed.x))
* smoothstep(0.0, 0.10, ed.y) * (1.0 - smoothstep(0.80, 1.0, ed.y));
}
#ifdef RIDEWALL
{
vec2 rd = (uv / u_resolution - vec2(0.56, 0.50)) / vec2(0.56, 0.54);
skyAdd *= 1.55 * (1.0 - smoothstep(0.30, 1.0, length(rd)));
}
#endif
col += skyAdd;
}
#ifdef RIDEWALL
float onStone = 0.0, wetStone = 0.0;
if (u_count > 0) {
float p = 1.0 / u_resolution.y;
vec3 air = BG + skyC * 0.030;
int N = u_resolution.y < 700.0 ? 8 : 4, M = N;
vec4 w = vec4(0.0), m = vec4(0.0);
#ifdef RIDEWATER
gW = (u_water - u_camY) * HSC;
M = N + 4;
#ifdef RIDESTONE
vec4 b = vec4(0.0);
if (gW < 0.0) M = N + 8;
#endif
vec2 q = (c - off) / s, n = vec2(0.0);
#ifdef BARWATER
float side = gW > 0.0 ? 1.0 : -1.0;
float tw = q.y * side > 0.01 ? gW / q.y : -1.0;
float wet = tw > 0.0 ? (1.0 - smoothstep(5.0, 16.0, tw)) * u_waterIn * smoothstep(0.10, 0.90, abs(gW)) : 0.0;
float dp = max((c.y - off.y - gW / Z_NEAR * s) * side, 0.0);
#else
float tw = q.y < -0.01 ? (gW - u_lift) / q.y : -1.0;
float wet = tw > 0.0 ? smoothstep(16.0, 5.0, tw - u_reveal * 7.0) * u_waterIn : 0.0;
float dp = max(off.y + (gW - u_lift) / Z_NEAR * s - c.y, 0.0);
#endif
#endif
for (int k = 0; k < M; k++) {
#ifdef RIDEWATER
if (k == N) {
wet *= 1.0 - w.a / float(N);
if (wet < 0.003) break;
vec2 P = vec2(q.x * tw, tw);
float T = u_time * u_rise;
n = vec2(sin(P.y * 11.0 + P.x * 1.3 + T * 0.9) + 0.6 * sin(P.y * 24.0 - P.x * 2.1 - T * 1.3),
sin(P.y * 9.0 - P.x * 1.7 + T * 0.7) + 0.5 * sin(P.y * 21.0 + P.x * 3.0 + T * 1.1));
vec2 fd = P - vec2(0.1, Z_NEAR);
float fr = length(fd * vec2(1.0, 0.8));
n += fd / max(fr, 0.2) * sin(fr * 8.0 - T * 7.0) * 2.4 * u_wake * exp(-fr * 0.75) * smoothstep(0.05, 0.4, fr);
#ifdef BARWATER
float hr = fr - u_hit.x * 2.4;
n += fd / max(fr, 0.2) * sin(hr * 9.0) * exp(-hr * hr * 5.0) * 5.5 * u_hit.y * exp(-u_hit.x * 1.4);
#endif
gD = n * vec2(0.0040, 0.010) * (0.22 + 1.8 * min(dp, 0.5));
gF = -1.0; gY = 2.0 * (gW - u_lift); gT = tw;
}
#ifdef RIDESTONE
if (k == N + 4) { gF = 1.0; gY = 0.0; gT = 0.0; gS = 1.0; gD = n * vec2(0.0016, 0.0030) * (0.3 + 1.2 * min(dp, 0.5)); }
#endif
#endif
vec4 r = wallAt(c + p * (N == 8 && k < N ? W8[k] : W4[k < N ? k : (k - N) & 3]), s, off, air);
#ifdef RIDESTONE
if (k >= N + 4) { b += r; continue; }
#endif
if (k < N) w += r; else m += r;
}
w /= float(N);
#ifdef RIDEWATER
if (wet >= 0.003) {
m *= 0.25;
#ifdef BARWATER
float up = smoothstep(0.0, 0.8, gW), MIR = mix(0.74, 0.40, up), DUP = mix(1.0, 0.42, up);
#else
const float MIR = 0.74, DUP = 1.0;
#endif
vec3 thr = col;
#ifdef RIDESTONE
b *= 0.25; gS = 0.0; thr = col * (1.0 - 0.6 * b.a) + b.rgb * 0.85;
#endif
vec3 wc = thr * (1.0 - 0.45 * m.a) * (1.0 - m.a) + BG * 0.6 * m.a + m.rgb * MIR * exp(-dp * 1.5) * (1.0 - smoothstep(0.34, 0.48, abs(c.y)));
vec2 bm = project(rev(vec3(0.0, 2.0 * gW - (u_lnMul - u_camY) * HSC, Z_NEAR))) * s + off;
vec2 bd = (c - bm + n.x * vec2(0.004, 0.0)) * vec2(30.0, 9.0);
wc += ACCENT * DUP * (0.19 * exp(-dot(bd, bd) * 3.0) + 0.05 * exp(-dot(bd, bd) * 0.35));
col = col * (1.0 - w.a) + w.rgb + (wc - col) * wet; wetStone = wet * clamp(m.a, 0.0, 1.0) * exp(-dp * 1.2);
#ifdef RIDESTONE
wetStone = max(wetStone, 0.8 * wet * clamp(b.a, 0.0, 1.0));
#endif
} else
#endif
col = col * (1.0 - w.a) + w.rgb;
onStone = w.a;
if (u_target > -8.0) col = mix(col, vec3(0.56), (1.0 - smoothstep(0.0011, 0.0011 + aa * 1.7, levelLine(c, u_target, s, off)))
* 0.92 * u_targetIn * u_barRun * wBarOn() * w.a * mix(1.0, 0.45, clamp(u_lift, 0.0, 1.0)));
if (u_locked > -8.0) col = mix(col, ACCENT * 0.75, (1.0 - smoothstep(0.0009, 0.0009 + aa * 1.6, levelLine(c, u_locked, s, off))) * 0.65 * w.a);
if (u_target > -8.0 && u_tick > 0.0001) {
vec2 bH = project(rev(vec3(0.0, (u_target - u_camY) * HSC, Z_NEAR))) * s + off;
float tk = segDist(c, bH - vec2(u_tick, 0.0), bH + vec2(u_tick, 0.0));
col = mix(col, vec3(0.012), (1.0 - smoothstep(0.0034, 0.0034 + aa * 1.7, tk)) *
#ifdef RIDESTONE
0.30
#else
0.75
#endif
* w.a * u_targetIn);
#ifdef BARWATER
col = mix(col, vec3(0.80), (1.0 - smoothstep(0.0011, 0.0011 + aa * 1.7, tk)) * 0.52 * u_targetIn);
#else
col = mix(col, vec3(0.80), (1.0 - smoothstep(0.0013, 0.0013 + aa * 1.7, tk)) * 0.95 * u_targetIn);
#endif
}
}
#else
{
vec3 A = vec3(TRACK_X, 0.0, -TRACK_Z) * RUN;
vec3 D = vec3(0.0, -(TILE > 0.5 ? TILE_T : DEEP), 0.0);
vec3 lampAt = vec3(0.0, (u_lnMul - u_camY) * HSC + 0.35, Z_NEAR - 0.4);
vec3 nNear = -normalize(vec3(TRACK_Z, 0.0, TRACK_X));
vec3 nEnd = normalize(vec3(TRACK_X, 0.0, -TRACK_Z));
float streak = 0.0;
if (u_count >= 3) {
float w3 = wonAt(u_count) + wonAt(u_count - 1) + wonAt(u_count - 2);
streak = (w3 > 2.5 || w3 < 0.5) ? 1.0 : 0.0;
}
for (int k = 0; k < 100; k++) {
if (float(k) >= u_at) break;
float d = head - float(k);
float land = smoothstep(0.0, 1.0, clamp(u_at - float(k), 0.0, 1.0));
if (land <= 0.01) continue;
float lk = lnStep(k);
float hh = (lk - u_camY) * HSC;
vec3 S = vec3(TRACK_Z, 0.0, TRACK_X) *
(WIDE * 1.04 * clamp(exp(lk * 0.45), 0.62, 1.72));
vec3 P = vec3(-d * TRACK_X * RUN, hh, Z_NEAR + d * TRACK_Z * RUN);
vec3 Pr = rev(P);
if (Pr.z > 40.0 || Pr.z < 0.6) continue;
if (abs(hh) / Pr.z > 1.6) continue;
bool ih = wonAt(k + 1) > 0.5;
float sAbs = u_base + float(k);
float bIdx = u_block > 0.5 ? floor(max(0.0, sAbs - 1.0) / u_block) : -1.0;
bool won = u_struck >= 0.0 && u_block > 0.5 && abs(bIdx - u_struck) < 0.5;
bool hot = u_hunt >= 0.0 && u_block > 0.5 && abs(bIdx - u_hunt) < 0.5;
float heat = won ? 0.5 : (hot ? 0.34 * u_huntAmt : 0.0);
bool edge = u_block > 0.5 && sAbs > 0.5 &&
abs(mod(sAbs - 1.0, u_block)) < 0.5;
vec3 A2 = A * 1.05;
vec2 q0 = project(Pr) * s + off;
vec2 q1 = project(rev(P + A2)) * s + off;
vec2 q2 = project(rev(P + A2 + S)) * s + off;
vec2 q3 = project(rev(P + S)) * s + off;
vec2 f2 = project(rev(P + A2 + D)) * s + off;
vec2 f3 = project(rev(P + D)) * s + off;
vec2 e2 = project(rev(P + A2 + S + D)) * s + off;
vec2 e3 = project(rev(P + S + D)) * s + off;
float thinT = 1.0, thinU = 1.0;
if (EDGE > 1.5) {
float tLo = min(min(q0.y, q1.y), min(q2.y, q3.y)), tHi = max(max(q0.y, q1.y), max(q2.y, q3.y));
float uLo = min(min(f3.y, f2.y), min(e2.y, e3.y)), uHi = max(max(f3.y, f2.y), max(e2.y, e3.y));
thinT = smoothstep(1.0, 3.0, (tHi - tLo) * u_resolution.y);
thinU = smoothstep(1.0, 3.0, (uHi - uLo) * u_resolution.y);
}
float newest = (float(k) >= u_at - 1.5) ? 1.0 : 0.0;
float topL, nearL, endL;
if (ih) { topL = 0.86 + streak * newest * 0.10; nearL = 0.46; endL = 0.34; }
else { topL = 0.15; nearL = 0.125; endL = 0.10; }
vec3 topC = vec3(topL), nearC = vec3(nearL), endC = vec3(endL);
if (CARVE > 0.5) { topC = inkRamp(topL); nearC = inkRamp(nearL); endC = inkRamp(endL); }
if (TILE > 0.5) {
if (ih) { topC = BONE_S * (1.0 + streak * newest * 0.10); nearC = BONE_S * 0.50; endC = BONE_S * 0.36; }
else { topC = TILE_S * 1.55; nearC = TILE_S * 1.25; endC = TILE_S * 1.0; }
}
float lT = 1.0;
if (LAMP > 0.5) {
vec3 toB = lampAt - (P + A * 0.5 + S * 0.35);
float dB = length(toB);
vec3 lB = toB / max(dB, 1e-4);
float att = lampAtt(dB);
lT = LAMP_AMB + att * (0.35 + 0.65 * max(lB.y, 0.0));
float lN = LAMP_AMB + att * (0.25 + 0.75 * max(dot(nNear, lB), 0.0));
float lE = LAMP_AMB + att * (0.25 + 0.75 * max(dot(nEnd, lB), 0.0));
vec3 warm = lampWarm(att);
topC = min(topC * lT, vec3(0.97)) * warm;
nearC = min(nearC * lN * 1.35, vec3(0.9)) * warm;
endC = min(endC * lE * 1.35, vec3(0.8)) * warm;
}
if (TILE > 0.5 && k > 0) {
float hp = (lnStep(k - 1) - u_camY) * HSC;
float y0 = min(hp, hh) - TILE_T, y1 = max(hp, hh);
vec2 r0 = project(rev(vec3(P.x, y0, P.z))) * s + off;
vec2 r1 = project(rev(vec3(P.x, y1, P.z))) * s + off;
vec2 r2 = project(rev(vec3(P.x, y1, P.z) + S)) * s + off;
vec2 r3 = project(rev(vec3(P.x, y0, P.z) + S)) * s + off;
float cR = quadCov(c, r0, r1, r2, r3, aa * 1.4);
if (cR > 0.001) {
bool up = hh > hp;
vec3 rc = up ? BONE_S * 0.47 : TILE_S * 1.35;
if (LAMP > 0.5) {
vec3 toR = lampAt - (vec3(P.x, 0.5 * (y0 + y1), P.z) + S * 0.35);
float dR = length(toR);
float aR = lampAtt(dR);
float lR = LAMP_AMB + aR * (0.25 + 0.75 * max(dot((up ? -1.0 : 1.0) * nEnd, toR / max(dR, 1e-4)), 0.0));
rc *= min(lR * 1.35, 1.6) * lampWarm(aR);
}
if (heat > 0.001) rc = mix(rc, ACCENT * (0.55 + 0.95 * rc.x), heat);
col = mix(col, rc, cR * land);
}
}
float cF = quadCov(c, q0, q1, f2, f3, aa * 1.4);
float cE = quadCov(c, q1, q2, e2, f2, aa * 1.4);
float topOn = ((FACES > 0.5 || WELD > 0.5) && hh >= 0.0) ? 0.0 : 1.0;
float cT = quadCov(c, q0, q1, q2, q3, aa * 1.4) * topOn;
float cU = 0.0;
if (WELD > 0.5) {
cF = quadCovC(c, q0, q1, f2, f3, aa * 1.4);
cE = quadCovC(c, q1, q2, e2, f2, aa * 1.4);
cT = quadCovC(c, q0, q1, q2, q3, aa * 1.4) * topOn;
cU = hh + D.y > 0.0 ? quadCovC(c, f3, f2, e2, e3, aa * 1.4) : 0.0;
}
if (CARVE > 0.5 && max(max(cF, cE), max(cT, cU)) > 0.0) {
float dA = lineDist(c, q0, q1);
float tN = dA / max(dA + lineDist(c, f3, f2), 1e-6);
float tT = dA / max(dA + lineDist(c, q3, q2), 1e-6);
float dD = lineDist(c, q1, q2);
float tE = dD / max(dD + lineDist(c, f2, e2), 1e-6);
nearC *= mix(1.10, 0.80, tN);
topC *= mix(1.03, 0.90, tT);
endC *= mix(1.06, 0.80, tE);
}
if (EDGE > 1.5) topC = mix(nearC, topC, thinT);
float cL = quadCov(c, q0, q3, e3, f3, aa * 1.4);
float cBk = quadCov(c, q3, q2, e2, e3, aa * 1.4);
float cBo = quadCov(c, f3, f2, e2, e3, aa * 1.4);
float hull = max(max(cF, cE), max(cT, max(cL, max(cBk, cBo))));
col = mix(col, endC * 0.8, hull * land);
float cc = cF; vec3 fc = nearC;
if (cE > cc) { cc = cE; fc = endC; }
if (cT > cc) { cc = cT; fc = topC; }
if (WELD > 0.5) {
float sum = cF + cE + cT + cU;
cc = min(1.0, sum);
fc = (cF * nearC + cE * endC + cT * topC +
(EDGE > 1.5 ? cU * mix(nearC, endC * 0.8, thinU) : cU * endC * 0.8)) / max(sum, 1e-5);
}
if (heat > 0.001) fc = mix(fc, ACCENT * (0.55 + 0.95 * fc.x), heat);
col = mix(col, fc, cc * land);
float sh = 1.0 - smoothstep(0.0, aa * 2.6, segDist(c, q0, q1));
vec3 shBase = CARVE > 0.5 ? (ih ? BONEC * 0.98 : inkRamp(0.42)) : vec3(ih ? 0.95 : 0.42);
vec3 shCol = mix(shBase, ACCENT * 1.15, min(1.0, heat * 1.5));
float mk = (LAMP > 0.5) ? clamp(lT * 1.25, 0.3, 1.0) : 1.0;
if (heat <= 0.001) shCol *= mk;
col = mix(col, shCol, (EDGE > 1.5 ? sh * cT * thinT : sh * cT) * land * 0.85);
if (edge) {
float body = max(cT, max(cF, cE));
float gr = 1.0 - smoothstep(0.0, aa * 2.0,
min(topOn > 0.5 ? segDist(c, q0, q3) : 1e9, segDist(c, q0, f3)));
vec2 lA = mix(q0, q1, 0.075);
vec2 lB = mix(q3, q2, 0.075);
vec2 lC = mix(f3, f2, 0.075);
float lip = 1.0 - smoothstep(0.0, aa * 1.6,
min(topOn > 0.5 ? segDist(c, lA, lB) : 1e9, segDist(c, lA, lC)));
if (EDGE > 1.5) {
float grT = topOn > 0.5 ? 1.0 - smoothstep(0.0, aa * 2.0, segDist(c, q0, q3)) : 0.0;
gr = max(grT * thinT, 1.0 - smoothstep(0.0, aa * 2.0, segDist(c, q0, f3)));
float lipT = topOn > 0.5 ? 1.0 - smoothstep(0.0, aa * 1.6, segDist(c, lA, lB)) : 0.0;
lip = max(lipT * thinT, 1.0 - smoothstep(0.0, aa * 1.6, segDist(c, lA, lC)));
}
col = mix(col, vec3(0.015), gr * body * land * 0.92);
col = mix(col, vec3(0.58) * mk, lip * body * land * 0.45);
}
if (!ih) {
float rim = topOn > 0.5
? 1.0 - smoothstep(0.0, aa * 2.2,
min(min(segDist(c, q1, q2), segDist(c, q2, q3)), segDist(c, q3, q0)))
: 1.0 - smoothstep(0.0, aa * 2.2, min(segDist(c, q0, q1), segDist(c, q1, q2)));
col = mix(col, (CARVE > 0.5 ? inkRamp(0.38) : vec3(0.38)) * mk, (EDGE > 1.5 ? rim * (topOn > 0.5 ? cT * thinT : max(cF, cE)) : rim * (topOn > 0.5 ? cT : max(cF, cE))) * land * 0.8);
}
if (CARVE > 1.5) {
float bw = aa * 2.6;
float farShade = (1.0 - smoothstep(0.0, bw, segDist(c, q2, q3))) * cT;
float footShade = (1.0 - smoothstep(0.0, bw, segDist(c, f3, f2))) * cF;
col = mix(col, vec3(0.0), 0.45 * max(farShade, footShade) * land);
float gBody = max(cT, max(cF, cE));
float cut = 1.0 - smoothstep(0.0, aa * 1.9,
min(topOn > 0.5 ? segDist(c, q0, q3) : 1e9, segDist(c, q0, f3)));
col = mix(col, INKC, 0.85 * cut * gBody * land);
vec2 gA = mix(q0, q1, 0.05), gB = mix(q3, q2, 0.05), gC = mix(f3, f2, 0.05);
float lipG = 1.0 - smoothstep(0.0, aa * 1.2,
min(topOn > 0.5 ? segDist(c, gA, gB) : 1e9, segDist(c, gA, gC)));
col = mix(col, BONEC, (ih ? 0.70 : 0.30) * lipG * gBody * land);
}
if (mOn > 0.5) {
float pool = exp(-distance(c, mAt) * (EMBER_POOL > 1.5 ? 11.0 : 16.0));
float pw = min(1.0, (EDGE > 1.5 ? pool * cT * thinT : pool * cT) * land * (EMBER_POOL > 1.5 ? 0.85 : 0.6));
col = mix(col, col * vec3(1.05, 0.88, 0.72) + POOLC * 0.06, pw);
}
}
}
#endif
if (u_count > 0) {
vec3 P = vec3(0.0, (u_lnMul - u_camY) * HSC, Z_NEAR);
vec2 at = project(rev(P)) * s + off;
#ifdef RIDEWALL
at.y += aa * 3.4;
{ vec2 rb = (c - at) / (aa * 8.0); col *= 1.0 - 0.72 * onStone *
#ifdef RIDECUT
0.75
#else
clamp(u_lift, 0.0, 1.0)
#endif
* exp(-dot(rb, rb)); }
#endif
float dt = 1.0 - smoothstep(0.0, aa * 5.0, distance(c, at));
col = mix(col, ACCENT, dt);
col += ACCENT * 0.5 * (1.0 - smoothstep(0.0, aa * 22.0, distance(c, at)));
}
col = mix(BG + skyAdd, col, 1.0 - u_figOut);
#ifdef RIDEWALL
{
vec2 ed = uv / u_resolution;
#ifdef RIDEWATER
const float FOOT = 0.07;
#else
const float FOOT = 0.20;
#endif
float in_ = smoothstep(0.0, 0.14, ed.x) * (1.0 - smoothstep(0.84, 1.0, ed.x)) * smoothstep(0.0, FOOT, ed.y) * (1.0 - smoothstep(0.90, 1.0, ed.y));
col = mix(BG, col, in_);
#ifdef RIDEROOM
g_al = clamp(max(onStone, wetStone * 0.85), 0.0, 1.0) * in_ * (1.0 - u_figOut);
col = max(col - BG * (1.0 - g_al), vec3(0.0));
#endif
}
col += (hash21(floor(gl_FragCoord.xy)) - 0.5) * (1.0 / 110.0);
#else
col += (hash21(floor(gl_FragCoord.xy)) - 0.5) * (1.0 / 46.0);
#endif
col *= 1.0 - 0.62 * u_dim;
#ifdef RIDEROOM
fragColor = vec4(col, g_al);
#else
fragColor = vec4(col, 1.0);
#endif
}
