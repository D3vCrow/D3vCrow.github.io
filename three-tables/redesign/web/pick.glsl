#version 300 es
precision highp float;
uniform vec2 u_res;
uniform float u_s, u_x0, u_floor;
uniform float u_fam;
uniform float u_on, u_reach;
uniform vec3 u_doors;
uniform float u_doork;
uniform float u_stone;
uniform vec3 u_coin;
uniform vec4 u_plq[3];
uniform float u_arch;
#ifdef RIDEEND
uniform float u_h[49];
uniform float u_low[4];
uniform vec2 u_at[3];
uniform vec2 u_ball;
uniform float u_strike;
float g_al;
#elif defined(RIDEROOM)
float g_al;
#endif
out vec4 fragColor;
const vec3 BG = vec3(0.0196), ACCENT = vec3(0.902, 0.302, 0.161), LAMP = vec3(1.0, 0.955, 0.885);
const float RUN = 18.0, RISE = 8.5, BL = 36.0, BASE = 34.0, END = 990.0;
const float A = 0.62, B = 0.34, DEEP = 30.0;
float hash21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
vec3 inkRamp(float L) { float t = clamp((L - 10.0 / 255.0) / (210.0 / 255.0), 0.0, 1.0); return vec3(10.0 + 210.0 * t, 9.0 + 206.0 * t, 8.0 + 200.0 * t) / 255.0; }
float relief(vec2 q, float px, float th) {
float d;
#ifdef PLANSIGN
if (true) d = planCut(q, 0.0, u_fam); else
#endif
if (u_fam < 0.5) { float a = length(q), b = length(1.0 - q); d = min(min(abs(a - 0.333), abs(a - 0.667)), min(abs(b - 0.333), abs(b - 0.667))); }
else if (u_fam < 1.5) { float a = q.x + q.y; d = min(min(abs(a - 0.333), abs(a - 0.667)), min(abs(a - 1.333), abs(a - 1.667))) * 0.707; }
else if (u_fam < 2.5) { d = min(abs(q.y - 0.333), abs(q.y - 0.667)); }
else { float l = length(min(q, 1.0 - q)); d = min(abs(l - 0.333), min(abs(l - 0.140) + 0.012, abs(l - 0.500) + 0.018)); }
return 1.0 - smoothstep(th * px - 0.6, th * px + 0.6, d * px);
}
vec2 turn(vec2 id, vec2 q, float salt) {
if (u_fam < 1.5) { if (hash21(id + salt) < 0.5) q.x = 1.0 - q.x; }
else if (u_fam < 2.5 && mod(id.x + id.y, 2.0) < 0.5) q = q.yx;
return q;
}
#ifdef RIDEEND
int tread(float x) {
return clamp(x < 108.0 ? int(floor(x / RUN)) + 1 : x < 144.0 ? 6 : x < 468.0 ? int(floor((x - 144.0) / RUN)) + 7 : x < 504.0 ? 24 : int(floor((x - 504.0) / RUN)) + 25, 1, 48);
}
float H(float x) { return u_h[tread(x)]; }
#define FOOT u_h[0]
#else
#define FOOT BASE
float H(float x) {
float n = x < 108.0 ? floor(x / RUN) + 1.0 : x < 144.0 ? 6.0
: x < 468.0 ? floor((x - 144.0) / RUN) + 7.0 : x < 504.0 ? 24.0
: min(floor((x - 504.0) / RUN) + 25.0, 48.0);
return BASE + n * RISE;
}
#endif
vec4 bay(float x, float y) {
if (u_arch < 0.5) return vec4(0.0);
float x0, w, r;
if (x > 246.0 && x < 452.0) { x0 = 246.0; w = 103.0; r = 36.0; }
else if (x > 616.0 && x < 838.0) { x0 = 616.0; w = 111.0; r = 41.0; }
else return vec4(0.0);
float xc = x0 + (floor((x - x0) / w) + 0.5) * w, m = y < 110.0 ? 0.0 : y < 218.0 ? 1.0 : 2.0;
float lo = m < 0.5 ? 0.0 : m < 1.5 ? 116.0 : 224.0;
#ifdef RIDEEND
float top = min(m < 0.5 ? 104.0 : m < 1.5 ? 212.0 : 290.0, u_low[xc < 349.0 ? 0 : xc < 560.0 ? 1 : xc < 727.0 ? 2 : 3] - 24.0);
if (top - lo < 56.0) return vec4(0.0);
r = min(r, top - lo) * smoothstep(52.0, 60.0, top - lo);
return vec4(xc, r, m < 0.5 ? -900.0 : lo, top);
#else
float top = min(m < 0.5 ? 104.0 : m < 1.5 ? 212.0 : 290.0, H(xc - r) - 27.0);
if (top - lo < 34.0) return vec4(0.0);
#endif
return vec4(xc, min(r, top - lo), lo, top);
}
bool open_(vec4 b, vec2 p) {
if (b.y < 1.0 || p.y < b.z) return false;
float sp = b.w - b.y, dx = abs(p.x - b.x);
return dx < b.y && (p.y < sp ? true : length(vec2(dx, p.y - sp)) < b.y);
}
#ifdef RIDEEND
float byCoin(vec2 p, float far) { float a = 0.0; for (int i = 0; i < 3; i++) a += u_doors[i] * exp(-length((p - u_at[i] - vec2(0.0, 14.0)) * vec2(1.0, 0.9)) / (far * 0.62)); return min(a, 1.3); }
#else
float byCoin(vec2 p, float far) { return exp(-max(length(p - u_coin.xy) - u_coin.z * 0.8, 0.0) / far); }
#endif
float run(float x) { return mix(1.0, mix(0.42, 1.28, 1.0 - smoothstep(u_reach - 26.0, u_reach, x)), u_on); }
float face(vec2 p, vec4 b) {
float h = H(p.x), dn = h - p.y, px = u_s;
float cap = 1.0 - smoothstep(8.0 - 0.6 / px, 8.0 + 0.6 / px, dn);
float fx = fract(p.x / BL), jx = min(fx, 1.0 - fx) * BL;
float L = mix(0.200, 0.70 * mix(1.12, 0.80, clamp(dn / 8.0, 0.0, 1.0)), cap);
if (cap < 1.0) {
vec2 t = p / BL, id = floor(t), q = turn(id, fract(t), 14.0);
float th = mix(0.030, u_fam < 1.5 ? 0.105 : 0.060, smoothstep(14.0, 120.0, dn)), sz = BL * px;
float cu = relief(q, sz, th), lp = relief(clamp(q + vec2(0.0, 2.0 / sz), 0.0, 1.0), sz, th), dr = mix(1.0, 0.72, u_arch);
float S = 0.200 * (1.0 - 0.62 * cu * dr) + 0.34 * max(0.0, lp - cu) * dr;
S *= 1.0 + 0.36 * (1.0 - cu) * dr;
if (u_arch > 0.5) {
for (int k = 0; k < 2; k++) {
float ys = k == 0 ? 116.0 : 224.0, d = ys - p.y;
if (d > 0.0 && d < 10.0 && dn > 24.0) S = mix(0.20, 0.36, step(d, 2.2)) * (1.0 - 0.5 * smoothstep(8.0, 10.0, d));
}
if (b.y > 1.0) {
float sp = b.w - b.y, dd = p.y > sp ? length(vec2(p.x - b.x, p.y - sp)) - b.y : abs(p.x - b.x) - b.y;
if (dd < 8.0 && p.y > b.z) {
float an = p.y > sp ? atan(p.y - sp, p.x - b.x) * b.y / 10.0 : (p.y - sp) / 10.0, j = abs(fract(an) - 0.5);
S = 0.30 * (1.0 - 0.55 * smoothstep(0.42, 0.5, j)) * (dd < 1.2 ? 1.9 : 1.0) * (1.0 - 0.4 * smoothstep(6.4, 8.0, dd));
}
}
}
float co = END - p.x, row = floor(p.y / 17.0), cw = mod(row, 2.0) < 0.5 ? 30.0 : 19.0;
if (co < cw) {
float jy = min(fract(p.y / 17.0), 1.0 - fract(p.y / 17.0)) * 17.0, j = min(jy, cw - co);
S = (0.235 + 0.035 * hash21(vec2(row, 5.0))) * (1.0 - 0.62 * (1.0 - smoothstep(0.5, 1.4, j)));
S += 0.20 * (1.0 - smoothstep(0.8, 0.8 + 1.0 / px, co));
}
S *= 1.0 - 0.60 * exp(-(dn - 8.0) * 0.35);
L = mix(S, L, cap);
}
L *= 1.0 - 0.40 * (1.0 - smoothstep(0.4, 0.4 + 1.0 / px, jx)) * (1.0 - cap * 0.4);
float under = max(dn - 8.0, 0.0);
L *= mix(exp(-under * 0.0046), 1.0, 0.05) * mix(0.80, 1.0, cap);
for (int i = 0; i < 3; i++) {
vec4 q = u_plq[i];
if (q.z < 1.0) continue;
#ifdef PICKSTONE
vec2 b = p - q.xy; float hot = 0.86 + 0.26 * u_doors[i], aa = 1.2 / px, t = (b.y - q.w) / 6.5;
float grain = 1.0 + 0.030 * (hash21(floor(p * 1.7)) - 0.5) * 2.0;
if (t < 1.0 && t >= 0.0 && abs(b.x) < q.z - 8.0 * t) { L = mix(0.40, 0.24, t) * grain * hot; cap = max(cap, 0.6); }
else if (abs(b.x) < q.z && abs(b.y) < q.w) {
float v = (b.y + q.w) / (2.0 * q.w), side = q.z - abs(b.x);
L = mix(0.075, 0.205, smoothstep(0.0, 0.85, v)) * grain * hot;
L += 0.26 * (1.0 - smoothstep(0.3, 0.3 + aa, q.w - b.y)) * hot + 0.05 * (1.0 - smoothstep(0.4, 0.4 + aa, side)) * step(b.x, 0.0);
} else {
vec2 e = max(abs(b - vec2(0.0, -2.5)) - q.zw, 0.0); float d = length(e);
L *= 1.0 - 0.80 * (1.0 - cap) * (1.0 - smoothstep(0.0, 9.0, d));
}
continue;
#endif
vec2 e = abs(p - q.xy) - q.zw; float d = max(e.x, e.y);
if (d < 0.0) L = 0.070 + 0.12 * (1.0 - smoothstep(0.5, 0.5 + 1.2 / px, abs(d + 3.0)));
else L *= 1.0 - 0.55 * (1.0 - cap) * (1.0 - smoothstep(0.0, 3.0, d));
}
L = mix(L, 1.0, (1.0 - smoothstep(0.7, 0.7 + 1.0 / px, dn)) * 0.85);
#ifdef RIDEEND
return L * mix(1.0, run(p.x), 0.74) * (1.18 + 1.0 * byCoin(p, 92.0));
#else
return L * run(p.x) * (0.55 + 0.45 * smoothstep(0.0, 14.0, p.y));
#endif
}
vec4 stones(vec2 p) {
vec2 b = p - vec2(-46.0, 0.0);
if (u_stone > 0.0) {
#ifdef RIDEEND
if (b.x > 0.0 && b.x < 34.0 && b.y < FOOT) {
float dn = FOOT - b.y, row = floor(b.y / 17.0), fy = fract(b.y / 17.0), j = min(min(fy, 1.0 - fy) * 17.0, min(b.x, 34.0 - b.x));
float S = (0.205 + 0.045 * hash21(vec2(row, 9.0))) * (1.0 - 0.60 * (1.0 - smoothstep(0.5, 1.5, j))) * mix(1.12, 0.72, b.x / 34.0) * (1.0 - 0.6 * exp(-max(dn - 8.0, 0.0) * 0.35));
return vec4(inkRamp(dn < 1.2 ? 1.0 : dn < 8.0 ? mix(0.78, 0.58, dn / 8.0) : S), 1.0);
}
#else
if (b.x > 0.0 && b.x < 34.0 && b.y > 0.0 && b.y < BASE) {
float e = min(min(b.x, 34.0 - b.x), BASE - b.y);
float pn = min(min(b.x - 6.0, 28.0 - b.x), min(b.y - 4.0, 23.0 - b.y)), S = mix(0.33, 0.17, 1.0 - b.y / BASE); S *= pn > 0.0 ? 0.62 : 1.0; S += 0.16 * (1.0 - smoothstep(0.4, 1.3, abs(pn + 0.4))) * step(b.y, 13.0); S += 0.10 * (1.0 - smoothstep(0.3, 1.3, abs(BASE - 6.0 - b.y)));
S = BASE - b.y < 1.3 ? 0.95 : S * (e < 1.3 ? 1.35 : 1.0); float hx = length(vec2(b.x - 12.0, (BASE - b.y) * 1.25 + 4.0));
return vec4(inkRamp(S) + ACCENT * 0.42 * exp(-hx * 0.085), 1.0);
}
#endif
float z = (b.y - FOOT) / B;
#ifndef RIDEEND
if (z > 0.0 && z < 18.0 && b.x + A * z > 0.0 && b.x + A * z < 34.0) { float hx = length(vec2(b.x - 12.0, (b.y - FOOT) * 1.6 - 5.0)); return vec4(inkRamp(0.46 - 0.008 * z) + ACCENT * 0.60 * exp(-hx * 0.10), 1.0); }
#endif
if (z > 0.0 && z < 18.0 && b.x + A * z > 0.0 && b.x + A * z < 34.0) return vec4(inkRamp(0.92 - 0.012 * z), 1.0);
z = -b.x / A;
#ifdef RIDEEND
if (z > 0.0 && z < 18.0 && b.y - B * z < FOOT) return vec4(inkRamp(0.30 * (1.0 - 0.5 * smoothstep(0.86, 1.0, fract((b.y - B * z) / 17.0)))), 1.0);
#else
if (z > 0.0 && z < 18.0 && b.y - B * z > 0.0 && b.y - B * z < FOOT) return vec4(inkRamp(0.24), 1.0);
#endif
}
if (p.x > 0.0 && p.x < END && p.y < H(p.x)) {
vec4 a = bay(p.x, p.y);
#ifdef RIDEEND
if (!open_(a, p)) {
float L = face(p, a), own = u_strike > 0.0 && abs(float(tread(p.x)) - u_strike + 0.5) < 1.0 ? 1.0 - smoothstep(7.4, 8.4, H(p.x) - p.y) : 0.0;
if (u_strike > 1.5 && tread(p.x) == int(u_strike) && tread(p.x - 5.0) == int(u_strike) - 1 && p.y > H(p.x - 5.0) - 8.0) own = 1.0;
return vec4(mix(inkRamp(L), ACCENT * (0.55 + 0.55 * L), 0.88 * own), 1.0);
}
#else
if (!open_(a, p)) return vec4(inkRamp(face(p, a)), 1.0);
#endif
for (int k = 1; k <= 12; k++) {
float z = float(k) * DEEP / 12.0; vec2 q = p + vec2(A, -B) * z;
#ifndef RIDEEND
if (q.y < 0.0) break;
#endif
if (!open_(a, q)) return vec4(inkRamp(mix(0.15, 0.30, z / DEEP) * (0.35 + 1.5 * byCoin(p, 70.0)) * mix(1.0, run(p.x), 0.6)), 1.0);
}
return vec4(0.0);
}
float z = p.x < 0.0 ? -p.x / A : 0.0;
for (int k = 0; k < 4; k++) {
if (z >= DEEP) break;
float x = p.x + A * z + 1e-3;
if (x >= END) break;
float h = H(x), y = p.y - B * z, zn = min(((floor(x / RUN) + 1.0) * RUN - p.x) / A, DEEP);
#ifdef RIDEEND
if (y < h) return vec4(inkRamp(0.055 + 0.100 * mix(1.0, run(x), 0.7) + 0.05 * byCoin(p, 80.0)), 1.0);
#endif
if (y < h && y > 0.0) return vec4(inkRamp(0.055 * run(x)), 1.0);
float zt = (p.y - h) / B;
if (zt >= z && zt < zn) return vec4(inkRamp((0.40 + 0.46 * byCoin(p, 130.0)) * run(x) * mix(1.0, 0.74, zt / DEEP)), 1.0);
z = zn + 1e-3;
}
return vec4(0.0);
}
#if defined(ROSEWIN) && !defined(RIDEEND)
uniform vec2 u_rose;
float glassAt(vec2 q) {
vec2 p = q - 0.5;
if (u_fam > 2.5) { p = abs(p) * 0.885; if (p.y > p.x) p = p.yx; return min(length(p - vec2(0.245, 0.0)) - 0.205, length(p) - 0.165) < 0.0 ? 0.92 : 0.58; }
if (u_fam > 1.5) return 0.94;
if (u_fam > 0.5) { vec2 u = abs(vec2(0.932 * p.x - 0.3625 * p.y, 0.3625 * p.x + 0.932 * p.y)), w = abs(vec2(0.6967 * p.x - 0.7174 * p.y, 0.7174 * p.x + 0.6967 * p.y)); return max(w.x, w.y) < 0.170 ? 1.04 : max(u.x, u.y) < 0.386 ? 0.84 : 0.62; }
float a = length(q), b = length(1.0 - q); return a < 1.0 && b < 1.0 ? (a < 0.70 || b < 0.70 ? 0.94 : 1.08) : 0.90;
}
float leadAt(vec2 q) {
#ifdef PLANSIGN
vec2 p = abs(q - 0.5); if (p.y > p.x) p = p.yx;
if (u_fam > 2.5) { p *= 0.885; return abs(min(length(p - vec2(0.245, 0.0)) - 0.205, length(p) - 0.165)); }
float d = planCut(q, 0.0, u_fam);
if (u_fam > 1.5) return min(d, min(q.y, 1.0 - q.y) + 0.010);
if (u_fam > 0.5 && p.x > 0.225 && p.x < 0.420) d = min(d, p.y + 0.012);
return d;
#else
return 0.5 - 0.47 * relief(q, 60.0, 0.03);
#endif
}
vec3 sky(vec2 p, float ed) {
const float N = 20.0, TAU = 6.2831853;
vec2 m = p - u_coin.xy; float R = u_coin.z, r = length(m), rr = r / R, e = 1.0 / u_s, a = atan(m.y, m.x), k = R / 200.0;
vec3 c = BG + ed * LAMP * mix(0.25, 1.0, u_rose.x) * (0.20 * exp(-max(r - R, 0.0) / (40.0 * k)) + 0.070 * exp(-max(r - R, 0.0) / (190.0 * k)));
vec2 t = vec2(a, -log(max(rr, 0.004) / 0.850)) / TAU * N + vec2(0.0, u_rose.y), id = floor(t), q = fract(t);
if (mod(id.x + id.y, 2.0) > 0.5) q.x = 1.0 - q.x;
float px = TAU * r / N * u_s, dl = leadAt(q), th = 0.030 + 0.5 / px, seen = smoothstep(2.4, 6.0, px), lead = (1.0 - smoothstep(th * px - 0.6, th * px + 0.6, dl * px)) * seen, core = exp(-rr * rr * mix(16.0, 4.2, u_rose.x));
float thick = mix(0.86, (u_fam > 2.5 ? 0.90 + 0.10 * smoothstep(th, th + 0.05, dl) : 0.84 + 0.16 * smoothstep(th, th + 0.14, dl)) * glassAt(q), seen), cloud = 0.93 + 0.045 * sin(m.x * 0.021 + 1.7 * sin(m.y * 0.016)) + 0.035 * sin(m.y * 0.033 - 1.3 * sin(m.x * 0.024 + 1.0));
float L = mix(0.76, 1.22, core) * thick * cloud * mix(0.16, 1.0, u_rose.x);
vec3 g = mix(LAMP * vec3(0.98, 0.97, 0.95), LAMP, core) * L * (1.0 - 0.93 * lead);
float b = a / TAU * 40.0, j = (0.5 - abs(fract(b) - 0.5)) * TAU * r / 40.0, in1 = clamp((rr - 0.855) / 0.145, 0.0, 1.0);
float S = (0.150 + 0.050 * hash21(vec2(floor(b), 3.0))) * mix(1.0, 0.62, smoothstep(0.55, 1.0, in1)) + 0.34 * mix(0.20, 1.0, u_rose.x) * exp(-in1 * 9.0) + 0.05 * smoothstep(0.62, 0.66, in1) * (1.0 - smoothstep(0.70, 0.74, in1));
S *= 1.0 - 0.60 * (1.0 - smoothstep(0.7 * k, 0.7 * k + e, j)); S *= 0.80 + 0.28 * m.y / R;
vec3 w = mix(g, inkRamp(S), smoothstep(0.850 * R - e, 0.850 * R + e, r));
w *= 1.0 - 0.75 * (1.0 - smoothstep(1.0 * k, 1.0 * k + e, abs(r - 0.846 * R)));
float on = (1.0 - smoothstep(R - e, R + e, r)) * mix(0.30, 1.0, smoothstep(0.0, 46.0, p.y)), sit = 0.80 * exp(-max(r - R, 0.0) / (9.0 * k)) * smoothstep(0.0, 46.0, p.y);
#ifdef RIDEROOM
g_al = max(on, sit); c = mix(c, BG, sit * 0.75);
#endif
return mix(c, w, on);
}
#else
vec3 sky(vec2 p, float ed) {
vec2 m = p - u_coin.xy; float r = length(m), R = u_coin.z, e = 1.0 / u_s, a = atan(m.y, m.x), k = R / 200.0;
vec3 c = BG + ed * vec3(0.90, 0.88, 0.84) * (0.13 * exp(-max(r - R, 0.0) / (62.0 * k)) + 0.035 * exp(-max(r - R, 0.0) / (240.0 * k)));
float L = 0.80 - 0.0009 / k * (100.0 * k - m.y + m.x * 0.5);
L *= 1.0 - 0.45 * (1.0 - smoothstep(1.2 * k, 1.2 * k + e, abs(r - R * 0.90))) - 0.30 * (1.0 - smoothstep(0.8 * k, 0.8 * k + e, abs(r - R * 0.86)));
if (r > R * 0.905) L *= 0.82 + 0.18 * step(0.5, fract(a * 180.0 / 6.2832));
if (r < R * 0.85) {
float sz = 54.0 * k; vec2 t = m / sz, id = floor(t), q = turn(id, fract(t), 3.0);
float cu = relief(q, sz * u_s, 0.055), lp = relief(clamp(q + vec2(0.0, 0.035), 0.0, 1.0), sz * u_s, 0.055);
L *= 1.0 - 0.22 * cu; L += 0.10 * max(0.0, lp - cu);
}
float on = (1.0 - smoothstep(R - e, R + e, r)) * 0.94 * mix(0.10, 1.0, smoothstep(0.0, 84.0, p.y));
#if defined(RIDEROOM) && !defined(RIDEEND)
g_al = on;
#endif
return mix(c, inkRamp(L * 0.82), on);
}
#endif
void doors(vec2 p, inout vec3 c, float ed) {
for (int i = 0; i < 3; i++) {
#ifdef RIDEEND
vec2 at = u_at[i];
#else
vec2 at = i == 0 ? vec2(126.0, BASE + 51.0) : i == 1 ? vec2(486.0, BASE + 204.0) : vec2(961.0, BASE + 408.0);
#endif
#ifdef RIDEEND
float sc = (i == 0 ? 0.80 : i == 1 ? 0.95 : 1.10) * u_doork, gl = u_doors[i], e = 1.0 / (u_s * sc);
#else
float sc = (i == 0 ? 1.06 : i == 1 ? 1.20 : 1.34) * u_doork, gl = u_doors[i], e = 1.0 / (u_s * sc);
#endif
vec2 q = (p - at - vec2(-A, B) * 13.0) / sc;
float r = q.y < 30.0 ? abs(q.x) : length(q - vec2(0.0, 30.0)), up = step(0.0, q.y);
float n = length((q - vec2(0.0, 22.0)) * vec2(1.0, 0.8));
#if defined(RIDEEND) || defined(RIDEROOM)
g_al = max(g_al, (1.0 - smoothstep(18.0 - e, 18.0 + e, r)) * up * 0.94);
#endif
#ifndef RIDEEND
#ifdef ROSEWIN
float bk1 = p.y > H(clamp(p.x, 0.0, END - 1.0)) ? 1.0 : 0.0; c *= 1.0 - 0.60 * bk1 * exp(-n * n * 0.00120);
#else
if (p.y > H(clamp(p.x, 0.0, END - 1.0))) c *= 1.0 - 0.42 * exp(-n * 0.022);
#endif
#endif
#if defined(ROSEWIN) && !defined(RIDEEND)
c += ed * LAMP * 0.34 * gl * exp(-n * 0.035) * (1.0 - 0.6 * bk1 * smoothstep(u_coin.z, u_coin.z - 30.0, length(p - u_coin.xy)));
#else
c += ed * LAMP * 0.34 * gl * exp(-n * 0.035);
#endif
c = mix(c, inkRamp(0.075), (1.0 - smoothstep(18.0 - e, 18.0 + e, r)) * up * 0.94);
#ifdef RIDEEND
c = mix(c, inkRamp(0.55 * (r > 13.0 ? 1.4 : 1.0)), (1.0 - smoothstep(14.5 - e, 14.5 + e, r)) * up);
#else
{
float al = q.y < 30.0 ? q.y : 30.0 + atan(q.y - 30.0, abs(q.x)) * 13.5, sn = fract(al / 8.6), jn = min(sn, 1.0 - sn) * 8.6, tl = 0.36 + 0.10 * hash21(vec2(floor(al / 8.6), float(i) + step(0.0, q.x) * 7.0));
float S = tl * (q.y < 30.0 ? mix(0.80, 1.05, q.y / 30.0) : 1.10) * (1.0 - 0.72 * (1.0 - smoothstep(0.35, 0.9, jn))); S = r > 15.6 ? S * 1.5 : r < 11.4 ? S * 0.50 + 0.42 * clamp(gl, 0.0, 1.0) * (11.4 - r) / 2.4 : S;
c = mix(c, inkRamp(S), (1.0 - smoothstep(16.6 - e, 16.6 + e, r)) * up);
float ft = max(abs(abs(q.x) - 12.6) - 5.2, abs(q.y - 1.6) - 1.8); c = mix(c, inkRamp(0.62), 1.0 - smoothstep(-e, e, ft));
}
c += LAMP * 0.30 * gl * exp(-abs(q.x + q.y * 0.9) * 0.10) * smoothstep(1.0, -1.0, q.y) * exp(q.y * 0.10) * ed;
#endif
#ifdef RIDEEND
float lg = clamp(gl, 0.0, 1.0); c = mix(c, vec3(0.060, 0.057, 0.053) + (LAMP - 0.057) * vec3(lg, pow(lg, 1.05), pow(lg, 1.18)), (1.0 - smoothstep(9.0 - e, 9.0 + e, r)) * up);
#else
{ float lg = clamp(gl, 0.0, 1.0), far = length((q - vec2(0.0, 12.0)) / vec2(9.0, 27.0)); c = mix(c, mix(vec3(0.060, 0.057, 0.053), LAMP * mix(1.06, 0.66, smoothstep(0.15, 1.05, far)), lg), (1.0 - smoothstep(9.0 - e, 9.0 + e, r)) * up); }
#endif
}
}
#ifdef RIDEEND
void main() {
vec4 acc = vec4(0.0);
vec2 g = gl_FragCoord.xy / u_res;
float ed = smoothstep(0.0, 0.10, g.x) * (1.0 - smoothstep(0.90, 1.0, g.x)) * (1.0 - smoothstep(0.70, 1.0, g.y));
for (int n = 0; n < 6; n++) {
vec2 o = vec2(fract(0.5 + float(n) * 0.7549), fract(0.5 + float(n) * 0.5698));
vec2 p = (floor(gl_FragCoord.xy) + o - vec2(u_x0, u_floor)) / u_s;
vec4 st = stones(p);
vec3 c = st.rgb * st.a; g_al = st.a;
doors(p, c, ed);
float bk = 0.5 + 0.5 * u_doork, r = length(p - u_ball - vec2(0.0, 8.0 * bk)) / bk, in1 = 1.0 - smoothstep(5.8, 6.8, r);
c += ACCENT * (0.60 * exp(-r * 0.070) + 0.16 * exp(-r * 0.022)); c = mix(c, ACCENT, in1); g_al = max(g_al, in1);
acc += vec4(c, g_al);
}
acc /= 6.0;
fragColor = vec4(acc.rgb + (hash21(floor(gl_FragCoord.xy)) - 0.5) / 110.0, acc.a);
}
#else
void main() {
#ifdef RIDEROOM
float al = 0.0;
#endif
vec3 acc = vec3(0.0);
vec2 g = gl_FragCoord.xy / u_res;
float ed = smoothstep(0.0, 0.10, g.x) * (1.0 - smoothstep(0.90, 1.0, g.x)) * (1.0 - smoothstep(0.70, 1.0, g.y));
#ifdef ROSEWIN
vec2 pc = (gl_FragCoord.xy - vec2(u_x0, u_floor)) / u_s; if (pc.y < 0.0) pc.y = 0.01;
vec3 air = LAMP * 0.085 * u_rose.x * ed * exp(-dot(pc - u_coin.xy, pc - u_coin.xy) / (u_coin.z * u_coin.z * 0.20)) * smoothstep(0.0, 110.0, pc.y), behind = sky(pc, ed) + air;
#ifdef RIDEROOM
float bal = g_al;
#endif
#endif
for (int n = 0; n < 6; n++) {
vec2 o = vec2(fract(0.5 + float(n) * 0.7549), fract(0.5 + float(n) * 0.5698));
vec2 p = (floor(gl_FragCoord.xy) + o - vec2(u_x0, u_floor)) / u_s;
if (p.y < 0.0) p.y = 0.01;
vec4 st = stones(p);
#ifdef RIDEROOM
g_al = 1.0;
#endif
#ifdef ROSEWIN
vec3 c = st.a > 0.0 ? st.rgb + air : behind;
#ifdef RIDEROOM
if (st.a <= 0.0) g_al = bal;
#endif
#else
vec3 c = st.a > 0.0 ? st.rgb : sky(p, ed);
#endif
doors(p, c, ed);
float bk = 0.5 + 0.5 * u_doork, r = length(p - vec2(-34.0, BASE + 8.0 * bk)) / bk;
c += ACCENT * 0.62 * exp(-r * 0.085) * u_stone; { vec2 bn = (p - vec2(-34.0, BASE + 8.0 * bk)) / (bk * 6.4); float bz = sqrt(max(0.0, 1.0 - dot(bn, bn))), lt = dot(vec3(bn, bz), normalize(vec3(-0.35, 0.62, 0.70))); c = mix(c, mix(vec3(0.46, 0.085, 0.035), vec3(1.0, 0.56, 0.33), smoothstep(-0.25, 0.98, lt)), (1.0 - smoothstep(5.7, 6.5, r)) * u_stone); }
#ifdef RIDEROOM
g_al = max(g_al, (1.0 - smoothstep(5.4, 6.4, r)) * u_stone); c -= BG * (1.0 - g_al); al += g_al;
#endif
acc += c;
}
vec3 col = acc / 6.0;
#ifdef RIDEROOM
fragColor = vec4(col + (hash21(floor(gl_FragCoord.xy)) - 0.5) / 110.0, al / 6.0);
#else
fragColor = vec4(col + (hash21(floor(gl_FragCoord.xy)) - 0.5) / 110.0, 1.0);
#endif
}
#endif
