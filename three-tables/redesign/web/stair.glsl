#version 300 es
precision highp float;
const vec3 ACCENT = vec3(0.90, 0.30, 0.16);
#ifdef RIDELAMP
const float LAMP = 1.0;
const vec3 BG = vec3(0.019);
#else
const float LAMP = 0.0;
const vec3 BG = vec3(0.05);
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
col += bl * (BACKLIGHT > 1.5 ? 0.032 * exp(-r2 * 5.0)
: 0.070 * exp(-r2 * 6.0) + 0.040 * exp(-r2 * 30.0));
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
col = mix(col, vec3(0.56), (1.0 - smoothstep(0.0011, 0.0011 + aa * 1.7, tl)) * 0.92 * u_targetIn * u_barRun);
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
float drainY = ((-u_camY * HSC - 9.0) / Z_NEAR) * s + off.y;
float glow = exp(-abs(c.y - drainY) * 6.00);
float wash = exp(-abs(c.y - drainY) * 1.15);
skyAdd = skyC * (0.10 * glow + 0.042 * wash);
if (LAMP > 0.5) {
vec2 ed = uv / u_resolution;
skyAdd *= smoothstep(0.0, 0.16, ed.x) * smoothstep(1.0, 0.84, ed.x)
* smoothstep(0.0, 0.10, ed.y) * smoothstep(1.0, 0.80, ed.y);
}
col += skyAdd;
}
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
if (u_count > 0) {
vec3 P = vec3(0.0, (u_lnMul - u_camY) * HSC, Z_NEAR);
vec2 at = project(rev(P)) * s + off;
float dt = 1.0 - smoothstep(0.0, aa * 5.0, distance(c, at));
col = mix(col, ACCENT, dt);
col += ACCENT * 0.5 * (1.0 - smoothstep(0.0, aa * 22.0, distance(c, at)));
}
col = mix(BG + skyAdd, col, 1.0 - u_figOut);
col += (hash21(floor(gl_FragCoord.xy)) - 0.5) * (1.0 / 46.0);
col *= 1.0 - 0.62 * u_dim;
fragColor = vec4(col, 1.0);
}
