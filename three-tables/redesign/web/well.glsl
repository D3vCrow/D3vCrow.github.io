#version 300 es
precision highp float;
uniform vec2 u_res;
uniform float u_time;
uniform float u_camY;
uniform float u_boost;
uniform float u_gloom;
uniform float u_prog;
uniform float u_fam;
uniform vec4 u_rec[64];
uniform int u_recN;
uniform vec4 u_coin;
uniform float u_coinOn;
uniform float u_await;
uniform int u_look;
uniform float u_rowBand;
uniform int u_rowN;
uniform vec4 u_row[4];
uniform float u_rowT;
uniform float u_rowPick;
uniform float u_rowAwait;
uniform float u_timeOn;
uniform float u_marks;
uniform vec4 u_past[32];
uniform float u_pastPick[8];
uniform float u_wait;
uniform vec2 u_hover;
uniform vec4 u_press;
uniform vec3 u_deny;
uniform vec2 u_path[12];
uniform int u_pathN;
uniform vec4 u_key;
uniform float u_relief;
uniform float u_clear;
uniform float u_rim;
out vec4 o;
const float PI = 3.14159265;
const vec3 ACC = vec3(0.902, 0.302, 0.161);
const vec3 BONE = vec3(242.0, 238.0, 232.0) / 255.0;
const vec3 INK = vec3(6.0, 5.0, 4.0) / 255.0;
float jit(float n){ float s = sin((n + 1.0) * 12.9898) * 43758.5453; return s - floor(s); }
uniform float u_cells[9];
float cellsOf(float b){
if (b >= 9.0) return 2.0;
return u_cells[int(clamp(b, 0.0, 8.0))];
}
const float LIGHT_R = 0.8;
float mouthY(){ return u_look == 3 ? 9.0 + 1.0 / (1.0 - LIGHT_R) : 9.0; }
float bandOf(float y, out float v, out float bh){
if (u_look != 3 || y < 9.0) { v = fract(y); bh = 1.0; return floor(y); }
float yy = y - 9.0;
float m = floor(log(max(1e-4, 1.0 - yy * (1.0 - LIGHT_R))) / log(LIGHT_R));
float y0 = (1.0 - pow(LIGHT_R, m)) / (1.0 - LIGHT_R);
bh = pow(LIGHT_R, m);
v = clamp((yy - y0) / bh, 0.0, 1.0);
return 9.0 + m;
}
uniform float u_rot[18];
float bandRot(float b){
if (u_look != 3) return 0.0;
return u_rot[int(clamp(b, 0.0, 17.0))];
}
float lightAt(float b){
if (b >= 9.0) return 1.0 + (b - 9.0) * 0.14;
return pow(clamp((b + 0.5) / 9.0, 0.0, 1.0), 2.6);
}
float darkFrac(float b){
if (b < 0.5) return 0.85; if (b < 1.5) return 0.80; if (b < 2.5) return 0.72; if (b < 3.5) return 0.62;
if (b < 4.5) return 0.50; if (b < 5.5) return 0.38; if (b < 6.5) return 0.24; return 0.12;
}
vec3 mixInk(float t){ t = clamp(t, 0.0, 1.0); return vec3(10.0 + 210.0 * t, 9.0 + 206.0 * t, 8.0 + 200.0 * t) / 255.0; }
float lineCov(float dist, float deriv, float px){ return 1.0 - smoothstep(0.0, max(deriv, 1e-6) * px, dist); }
float mark(int fam, vec2 q){
float w = 0.10;
#ifdef PLANSIGN
return 1.0 - smoothstep(w, w * 2.2, 2.0 * planCut(q * 0.5 + 0.5, 0.0, float(fam)));
#endif
if (fam == 0) {
float d = min(abs(length(q - vec2(-1.0, -1.0)) - 0.85), abs(length(q - vec2(1.0, 1.0)) - 0.85));
return 1.0 - smoothstep(w, w * 2.2, d);
}
if (fam == 1) {
float d = min(abs(q.x - q.y), abs(q.x + q.y)) * 0.7071;
return 1.0 - smoothstep(w, w * 2.2, d);
}
if (fam == 2) {
float d = min(abs(q.x + 0.42), abs(q.x - 0.42));
float dots = min(length(q - vec2(-0.42, -0.72)), length(q - vec2(0.42, 0.72)));
return max(1.0 - smoothstep(w, w * 2.2, d), 1.0 - smoothstep(0.16, 0.24, dots));
}
float d = min(abs(length(q - vec2(-0.45, -0.45)) - 0.34), abs(length(q - vec2(0.45, 0.45)) - 0.34));
return 1.0 - smoothstep(w, w * 2.2, d);
}
vec2 bevelOf(float u, float v, float inset, float bw){
float top = 1.0 - v, bot = v, lef = u, rig = 1.0 - u;
float sT = smoothstep(inset - bw * 0.25, inset, top) * (1.0 - smoothstep(inset, inset + bw, top));
float sB = smoothstep(inset - bw * 0.25, inset, bot) * (1.0 - smoothstep(inset, inset + bw, bot));
float sL = smoothstep(inset - bw * 0.25, inset, lef) * (1.0 - smoothstep(inset, inset + bw, lef));
float sR = smoothstep(inset - bw * 0.25, inset, rig) * (1.0 - smoothstep(inset, inset + bw, rig));
float a = max(sT, sL);
float c = max(sB, sR) * (1.0 - a);
return vec2(a, c);
}
float faceOf(float u, float v, float inset){
float fu = min(u, 1.0 - u), fv = min(v, 1.0 - v);
return smoothstep(inset, inset * 1.6, fu) * smoothstep(inset, inset * 1.6, fv);
}
float crackOf(float u, float v, float b, float cid, float dY, out float lip, out float above){
float h1 = fract(sin(dot(vec2(b, cid), vec2(12.9898, 78.233))) * 43758.5453);
float h2 = fract(sin(dot(vec2(b, cid), vec2(39.425, 11.135))) * 24634.6345);
float slope = (h1 - 0.5) * 0.9;
float cy = 0.5 + slope * (u - 0.5) + 0.09 * sin(u * 9.0 + h2 * 6.2832) + 0.035 * sin(u * 23.0 + h1 * 6.2832);
float dv = v - cy;
above = smoothstep(-0.01, 0.01, dv);
float w = max(0.02, dY * 1.8) * (0.55 + 0.45 * (1.0 - smoothstep(0.0, 0.45, abs(u - 0.5))));
float inside = 1.0 - smoothstep(0.42, 0.48, abs(u - 0.5));
lip = (1.0 - smoothstep(w * 0.5, w * 1.8, abs(dv - w * 1.6))) * inside;
return (1.0 - smoothstep(w * 0.5, w * 1.1, abs(dv))) * inside;
}
float crossOf(float u, float v){
float d1 = u - v, d2 = u + v - 1.0;
float c = max(lineCov(abs(d1), fwidth(d1), 2.2), lineCov(abs(d2), fwidth(d2), 2.2));
float inside = (1.0 - smoothstep(0.40, 0.46, abs(u - 0.5))) * (1.0 - smoothstep(0.40, 0.46, abs(v - 0.5)));
return c * inside;
}
float stripe(float x, float w){
w = max(w, 1e-4);
float i = 2.0 * (abs(fract((x - 0.5 * w) * 0.5) - 0.5) - abs(fract((x + 0.5 * w) * 0.5) - 0.5)) / w;
return 0.5 - 0.5 * i;
}
vec3 wall(vec3 p, float hCam, float eye){
float th = atan(p.z, p.x);
float a = -th;
float y = p.y;
float v, bh;
float b = bandOf(y, v, bh);
float n = cellsOf(b);
float rot = mod(b, 2.0) * PI / n + bandRot(b);
float uC = (a + PI * 0.5 - rot) / (2.0 * PI) * n;
float cid = mod(floor(uC), n);
float u = fract(uC);
float arc = 2.0 * PI / n;
float eu = min(u, 1.0 - u) * arc;
float ev = min(v, 1.0 - v);
float dA = fwidth(a), dY = fwidth(y) / bh;
float Lh = lightAt(b);
bool onRow = u_rowBand >= 0.0 && abs(u_rowBand - b) < 0.5;
bool clearW = u_clear > 0.5;
bool co = mod(b, 2.0) < 0.5;
float distM = 9.0 - b;
float d = b + 0.5 - hCam;
float tone = max(0.06, 0.30 - d * 0.04) * u_gloom;
float st = 0.0;
if (u_timeOn > 0.5 && u_rowBand >= 0.0) {
if (b > u_rowBand + 0.5) st = -1.0;
else if (abs(b - u_rowBand) < 0.5) st = 1.0;
else st = 2.0;
}
float stateLight = st < -0.5 ? 0.30 : 1.0;
if (st < -0.5) tone *= 0.36;
if (st > 0.5 && st < 1.5) tone += 0.16;
if (u_look == 3) {
tone = mix(0.035, 0.46, clamp(Lh, 0.0, 1.0)) * u_gloom;
tone *= exp(-max(0.0, hCam - b - 1.0) * 0.45);
tone += (jit(b * 53.0 + cid * 3.0) - 0.5) * 0.02;
if (clearW && u_rowBand >= 0.0 && b > u_rowBand + 0.5) tone *= 0.78;
}
vec3 col = mixInk(tone);
if (u_look == 2) col *= mix(vec3(0.86, 0.93, 1.08), vec3(1.08, 1.0, 0.90), clamp(y / 8.0, 0.0, 1.0));
float nDark = floor(n * darkFrac(b) + 0.5);
float stride = nDark > 0.5 ? n / nDark : 1e9;
float phase = floor(jit(b * 13.0) * max(1.0, stride));
bool dark = u_look != 3 && nDark > 0.5 && mod(mod(cid - phase + n, n), stride) < 1.0;
if (dark) col = mix(col, INK, 0.5);
if (u_look != 2) {
float Rpx = 0.55 * u_res.y / max(0.25, (b + 1.0) - eye);
float nH = clamp(floor(2.0 * PI * Rpx / 8.0 + 0.5), 40.0, 440.0);
float x = a / (2.0 * PI) * nH;
float s = stripe(x, dA / (2.0 * PI) * nH);
col = mix(col, INK, (u_look == 1 ? 0.14 : 0.08) * (1.0 - s) * stateLight * (u_look == 3 ? clamp(Lh, 0.0, 1.0) : 1.0)
* (clearW ? (onRow ? 0.0 : 1.0 - 0.5 * clamp(Lh, 0.0, 1.0)) : 1.0));
}
float lightFall = max(0.25, 1.0 - distM * 0.09) * u_gloom * stateLight;
if (u_look == 3) lightFall = (0.08 + 0.92 * clamp(Lh, 0.0, 1.2)) * u_gloom;
bool relief = u_relief > 0.5 && u_look == 3 && b >= 1.0 && b < 9.0 && !(clearW && onRow);
bool ownEdges = clearW && u_look == 3 && (onRow || b >= 9.0);
if (!relief && !ownEdges) {
float be = 0.22;
float shoulder = 1.0 - smoothstep(0.0, be, 1.0 - v);
float outerEdge = 1.0 - smoothstep(0.0, be, v);
col = mix(col, BONE, 0.30 * lightFall * shoulder);
col = mix(col, vec3(0.0), 0.42 * outerEdge);
} else if (relief) {
float jw = 0.055, jwA = 0.055 * arc;
float fw = max(0.10, dY * 2.0), fwA = max(0.10 * arc, dA * 2.0);
float t0 = (v - jw) / fw, t1 = ((1.0 - jw) - v) / fw;
float s0 = (u * arc - jwA) / fwA, s1 = ((1.0 - u) * arc - jwA) / fwA;
float m = min(min(t0, t1), min(s0, s1));
float inFace = step(0.0, m);
float fac = (1.0 - smoothstep(0.0, 1.0, m)) * inFace;
float sgn = t1 <= m + 1e-4 ? 1.0 : (t0 <= m + 1e-4 ? -1.0 : -0.35);
float faceW = inFace * (1.0 - fac);
col = mix(col, BONE, 0.10 * lightFall * faceW * v);
float grainFade = clamp((0.05 - dY) / 0.04, 0.0, 1.0);
float grain = (jit(floor(u * 6.0) * 7.0 + floor(v * 4.0) * 131.0 + cid * 3.0 + b * 53.0) - 0.5) * 0.07 * grainFade;
col *= 1.0 + grain * faceW;
float Lc = clamp(Lh, 0.0, 1.0);
col = mix(col, BONE, (0.10 + 0.42 * lightFall * (clearW ? 1.0 - 0.5 * Lc : 1.0)) * fac * max(sgn, 0.0));
col = mix(col, INK, (0.58 + (clearW ? 0.30 * Lc : 0.0)) * fac * max(-sgn, 0.0));
float joint = 1.0 - inFace;
float castS = 1.0 - smoothstep(0.0, jw, min(v, 1.0 - v));
col = mix(col, INK, 0.62 * joint);
col = mix(col, INK, 0.30 * joint * castS);
}
float lipOn = (relief || (clearW && onRow)) ? 0.0 : 1.0;
{
float bandPx = 1.0 / max(dY, 1e-5);
float nearFade = clamp((260.0 - bandPx) / 120.0, 0.0, 1.0);
float real = clamp((distM - 0.5) / 6.5, 0.0, 1.0) * nearFade * (u_look == 3 ? 0.0 : 1.0);
if (real > 0.03) {
float rl;
if (co) rl = lineCov(min(abs(u - 1.0 / 3.0), abs(u - 2.0 / 3.0)) * arc, dA, 1.6);
else rl = lineCov(min(abs(v - 1.0 / 3.0), abs(v - 2.0 / 3.0)), dY, 1.6);
vec2 dq = co ? vec2(min(abs(u - 1.0 / 3.0), abs(u - 2.0 / 3.0)) * arc, min(v, 1.0 - v))
: vec2(min(u, 1.0 - u) * arc, min(abs(v - 1.0 / 3.0), abs(v - 2.0 / 3.0)));
float dot_ = 1.0 - smoothstep(dA * 2.0, dA * 3.2, length(dq));
rl = max(rl, dot_);
col = dark ? mix(col, vec3(220.0, 215.0, 208.0) / 255.0, 0.40 * rl * real) : mix(col, INK, 0.62 * rl * real);
}
}
float lipK = u_look == 1 ? 2.2 : 1.0;
float spokeCut = lineCov(eu, dA, 1.6) * 0.85;
float spokeLip = lineCov(abs(eu - dA * 1.6), dA, 0.9) * 0.13 * lightFall * lipK;
col = mix(col, INK, spokeCut);
col = mix(col, BONE, spokeLip * lipOn);
float odd = mod(b, 2.0);
float bandCut = lineCov(v, dY, odd > 0.5 ? 2.2 : 1.4) * (odd > 0.5 ? 0.95 : 0.7);
float bandLip = lineCov(abs(v - dY * 1.8), dY, 0.9) * 0.14 * u_gloom * lipK * stateLight;
col = mix(col, INK, bandCut);
col = mix(col, BONE, bandLip * lipOn);
if (u_look == 3) {
float L = clamp(Lh, 0.0, 1.0);
float tier = floor((b - 1.0) / 2.0);
float cu = min(u, 1.0 - u) * arc, cv = min(v, 1.0 - v);
float inset = relief ? 0.20 : 0.085;
float ao = 1.0 - 0.35 * (1.0 - smoothstep(0.0, 0.12, cv)) - 0.25 * (1.0 - smoothstep(0.0, 0.12 * arc, cu));
if (!relief && !(clearW && onRow)) col *= (clearW && b >= 9.0) ? mix(1.0, ao, 0.5) : ao;
vec3 colPre = col;
float ornK = clearW ? (onRow ? 0.0 : 0.4) : 1.0;
float gw = max(0.018, dY * 1.5);
float gwA = max(0.018 * arc, dA * 1.5);
if (tier >= 1.0) {
float dv = cv - inset, du = cu - inset * arc;
float gV = 1.0 - smoothstep(gw * 0.5, gw, abs(dv));
float gU = 1.0 - smoothstep(gwA * 0.5, gwA, abs(du));
float g = max(gV, gU);
float lit = max(1.0 - smoothstep(gw * 0.5, gw * 1.6, abs(dv - gw * 1.2)), 1.0 - smoothstep(gwA * 0.5, gwA * 1.6, abs(du - gwA * 1.2)));
col = mix(col, INK, 0.45 * g);
col = mix(col, BONE, (0.08 + 0.30 * L) * lit * (1.0 - g));
}
if (tier >= 2.0) {
float nd = 14.0;
float fu = fract(u * nd);
float dent = smoothstep(0.50, 0.58, fu) * (1.0 - smoothstep(0.92, 1.0, fu));
float bandM = smoothstep(0.84, 0.855, v) * (1.0 - smoothstep(0.905, 0.92, v));
float shadow = smoothstep(0.815, 0.84, v) * (1.0 - smoothstep(0.84, 0.855, v));
col = mix(col, BONE, (0.05 + 0.18 * L) * dent * bandM);
col = mix(col, INK, 0.28 * dent * shadow);
float bandM2 = smoothstep(0.10, 0.115, v) * (1.0 - smoothstep(0.165, 0.18, v));
col = mix(col, INK, 0.18 * dent * bandM2);
}
if (tier >= 3.0 && b < 9.0) {
float dm = abs(u - 0.5) / 0.20 + abs(v - 0.5) / 0.22;
float loz = 1.0 - smoothstep(0.90, 1.0, dm);
float rimS = (1.0 - smoothstep(0.0, 0.10, abs(dm - 1.0))) * (1.0 - loz);
float facet = clamp((v - 0.5) * 3.0 + 0.5, 0.0, 1.0);
col = mix(col, INK, 0.35 * rimS);
col = mix(col, BONE, (0.08 + 0.30 * L) * loz * facet);
col = mix(col, INK, 0.20 * loz * (1.0 - facet));
}
col = mix(colPre, col, ornK);
if (b >= 9.0) {
float pale = clearW ? clamp(0.35 + (b - 8.0) * 0.07, 0.0, 0.62) : clamp(0.55 + (b - 8.0) * 0.12, 0.0, 0.92);
bool nearRow = clearW && u_rowBand >= 0.0 && b < u_rowBand - 0.5;
if (nearRow) pale *= 0.5;
col = mix(col, vec3(0.93, 0.90, 0.85), pale);
if (!(clearW && onRow)) {
float gV = 1.0 - smoothstep(gw * 0.5, gw, abs(cv - inset));
float gU = 1.0 - smoothstep(gwA * 0.5, gwA, abs(cu - inset * arc));
col = mix(col, vec3(0.80, 0.77, 0.72), (clearW ? 0.25 : 0.5) * max(gV, gU));
}
if (clearW && !onRow) {
float botF = 1.0 - smoothstep(0.0, 0.20, v);
float topF = 1.0 - smoothstep(0.0, 0.20, 1.0 - v);
col = mix(col, vec3(0.42, 0.39, 0.35), 0.45 * botF);
col = mix(col, vec3(1.0, 0.98, 0.94), 0.35 * topF);
float jlS = 1.0 - smoothstep(0.0, 0.05, min(cv, cu / arc));
float jlL = max(lineCov(cv, dY, 1.4), lineCov(cu, dA, 1.4));
col = mix(col, vec3(0.30, 0.28, 0.25), 0.22 * jlS + 0.55 * jlL);
if (nearRow) col *= 0.84;
}
}
}
if (st > 1.5) {
int bi = int(b);
int ci = int(cid);
if (bi >= 0 && bi < 8 && ci >= 0 && ci < 16) {
float pv = u_past[bi * 4 + ci / 4][ci - (ci / 4) * 4];
if (pv >= 0.0) {
float inner = smoothstep(0.0, dA * 2.0, eu) * smoothstep(0.0, dY * 2.0, ev);
float held = clamp(0.55 + 0.45 * (1.0 - clamp((hCam - b) / 5.0, 0.0, 1.0)), 0.0, 1.0);
col = mix(col, pv > 0.5 ? vec3(220.0, 215.0, 208.0) / 255.0 : INK, (pv > 0.5 ? 0.28 : 0.46) * inner * held);
}
}
}
float recA = 0.0, recK = 0.0;
for (int i = 0; i < 64; i++) {
if (i >= u_recN) break;
vec4 r = u_rec[i];
if (abs(r.x - b) < 0.5 && abs(r.y - cid) < 0.5 && r.z > recA) { recA = r.z; recK = r.w; }
}
if (recA > 0.0) {
recA *= mix(u_timeOn > 0.5 ? 0.6 : (u_look == 3 ? 0.45 : 0.35), 1.0, clamp((b - (u_camY - 0.8)) / 1.6, 0.0, 1.0));
bool sealB = recK > 0.5;
bool keyB = recK > 1.5;
if (u_look == 3 && u_marks > 0.5) {
float inset = 0.07;
float bw = max(0.04, dY * 1.8);
vec2 bv = bevelOf(u, v, inset, bw);
float face = faceOf(u, v, inset);
if (sealB) {
col = mix(col, INK, 0.80 * recA * face);
float lipC, above;
float crk = crackOf(u, v, b, cid, dY, lipC, above);
col = mix(col, INK, 0.14 * recA * face * (1.0 - above));
col = mix(col, INK, 0.50 * recA * bv.x);
col = mix(col, BONE, 0.14 * recA * bv.y);
col = mix(col, vec3(0.02, 0.018, 0.016), 0.85 * recA * crk * (clearW ? 0.7 : 1.0));
col = mix(col, BONE, 0.20 * recA * lipC * (1.0 - crk));
if (keyB) {
col = mix(col, vec3(1.0, 0.90, 0.74), 0.92 * recA * crk);
col = mix(col, vec3(0.98, 0.86, 0.68), 0.35 * recA * lipC * (1.0 - crk));
}
} else {
col = mix(col, vec3(206.0, 200.0, 192.0) / 255.0, 0.62 * recA * face);
col = mix(col, BONE, 0.10 * recA * face * v);
float sheen = exp(-((u - 0.44) * (u - 0.44) / 0.07 + (v - 0.64) * (v - 0.64) / 0.05));
col = mix(col, BONE, 0.16 * recA * sheen * face);
col = mix(col, BONE, 0.26 * recA * bv.x);
col = mix(col, INK, 0.40 * recA * bv.y);
}
float rim = max(lineCov(eu, dA, 1.8), lineCov(ev, dY, 1.8));
col = mix(col, BONE, 0.16 * recA * rim);
} else {
if (u_look == 3) {
float inner = smoothstep(0.0, dA * 2.0, eu) * smoothstep(0.0, dY * 2.0, ev);
if (sealB) {
col = mix(col, INK, 0.85 * recA * inner);
col = mix(col, BONE, 0.62 * recA * crossOf(u, v));
} else {
col = mix(col, vec3(220.0, 215.0, 208.0) / 255.0, 0.55 * recA * inner);
}
} else {
col = mix(col, sealB ? INK : vec3(220.0, 215.0, 208.0) / 255.0, (sealB ? 0.55 : 0.30) * recA);
}
float rim = max(lineCov(eu, dA, 1.8), lineCov(ev, dY, 1.8));
col = mix(col, BONE, (sealB ? 0.5 : 0.70) * recA * rim);
float gsY = min(0.24, 16.0 * dY);
float gsA = min(0.24 * arc, 16.0 * dA);
vec2 q = vec2((u - 0.5) * arc / gsA, (v - 0.5) / gsY);
float mk = mark(int(u_fam), q) * (1.0 - smoothstep(0.95, 1.05, max(abs(q.x), abs(q.y))));
col = mix(col, INK, 0.6 * recA * mk);
}
}
if (u_key.z >= 0.0 && abs(u_key.x - b) < 0.5) {
float kt = clamp(u_key.z, 0.0, 1.0);
float aK = rot - PI * 0.5 + (u_key.y + 0.5) / n * 2.0 * PI;
float dAng = abs(atan(sin(a - aK), cos(a - aK))) / PI;
float front = kt * 1.25;
float flare = exp(-pow((dAng - front) * 5.0, 2.0)) * (1.0 - 0.55 * kt);
float wake = (1.0 - smoothstep(front - 0.4, front, dAng)) * 0.24 * (1.0 - kt);
float inner = smoothstep(0.0, dA * 2.0, eu) * smoothstep(0.0, dY * 2.0, ev);
col = mix(col, BONE, (0.78 * flare + wake) * inner);
col = mix(col, vec3(1.0, 0.88, 0.70), 0.38 * flare * inner);
}
if (u_rowBand >= 0.0 && abs(u_rowBand - b) < 0.5 && recA <= 0.0) {
float lipCov = max(lineCov(eu, dA, 2.0), lineCov(ev, dY, 2.0));
if (u_rowAwait > 0.5) {
float inner = smoothstep(0.0, dA * 2.0, eu) * smoothstep(0.0, dY * 2.0, ev);
bool aimed = abs(u_hover.x - b) < 0.5 && abs(u_hover.y - cid) < 0.5;
if (u_look == 3 && u_marks > 0.5 && clearW) {
float inset = 0.06;
float bw = max(0.075, dY * 2.5);
vec2 bv = bevelOf(u, v, inset, bw);
float face = faceOf(u, v, inset);
float chase = 0.5 + 0.5 * sin(u_time * 1.4 - a * 3.0);
float lift = aimed ? 1.0 : 0.55 + 0.15 * chase;
float inL = smoothstep(0.55, 0.85, clamp(Lh, 0.0, 1.0));
vec3 rimCol = mix(BONE, vec3(0.20, 0.18, 0.16), inL);
vec3 faceCol = mix(BONE, vec3(0.60, 0.56, 0.51), inL);
col = mix(col, faceCol, (0.10 + 0.10 * lift) * face * (0.7 + 0.3 * v) + 0.55 * inL * face);
col = mix(col, BONE, (0.30 + 0.30 * lift) * bv.x);
col = mix(col, INK, (0.34 + 0.22 * lift + 0.25 * inL) * bv.y);
float rimC = max(lineCov(abs(eu - inset * arc), dA, 2.6), lineCov(abs(ev - inset), dY, 2.6));
col = mix(col, rimCol, (0.55 + 0.40 * lift) * rimC * step(0.0, min(eu - inset * arc * 0.5, ev - inset * 0.5)));
float below = 1.0 - smoothstep(0.0, inset, v);
float sideJ = 1.0 - smoothstep(0.0, inset * arc, eu);
col = mix(col, INK, (0.55 + 0.25 * inL) * below + (0.30 + 0.20 * inL) * sideJ * (1.0 - below));
if (aimed) col = mix(col, BONE, 0.12 * face * exp(-((u - 0.5) * (u - 0.5) / 0.09 + (v - 0.55) * (v - 0.55) / 0.08)));
} else if (u_look == 3 && u_marks > 0.5) {
float inset = 0.07;
float bw = max(0.045, dY * 2.0);
vec2 bv = bevelOf(u, v, inset, bw);
float face = faceOf(u, v, inset);
float chase = u_timeOn > 0.5 ? 0.5 + 0.5 * sin(u_time * 1.4 - a * 3.0) : 0.5 + 0.5 * sin(u_time * 4.0);
float lift = aimed ? 1.0 : 0.45 + 0.30 * chase;
col = mix(col, BONE, (0.04 + 0.08 * lift) * face * (0.6 + 0.4 * v));
col = mix(col, BONE, (0.16 + 0.28 * lift) * bv.x);
col = mix(col, INK, (0.22 + 0.24 * lift) * bv.y);
col = mix(col, BONE, (0.25 + 0.40 * lift) * lipCov);
if (aimed) col = mix(col, BONE, 0.10 * face * exp(-((u - 0.5) * (u - 0.5) / 0.09 + (v - 0.55) * (v - 0.55) / 0.08)));
} else {
if (aimed) {
col = mix(col, BONE, 0.18 * inner);
col = mix(col, BONE, 0.95 * lipCov);
}
if (u_timeOn > 0.5) {
float chase = 0.5 + 0.5 * sin(u_time * 1.4 - a * 3.0);
col = mix(col, BONE, 0.10 * inner + 0.20 * chase * inner);
col = mix(col, BONE, (0.55 + 0.40 * chase) * lipCov);
} else {
float br = 0.5 + 0.5 * sin(u_time * 4.0);
col = mix(col, BONE, (0.06 + 0.12 * br) * inner);
col = mix(col, BONE, (0.22 + 0.40 * br) * lipCov);
}
}
}
if (u_rowT >= 0.0 && u_rowN > 0) {
int ci = int(cid);
float cv = u_row[ci / 4][ci - (ci / 4) * 4];
if (cv >= 0.0) {
bool mine = abs(u_rowPick - cid) < 0.5;
float aRow = mine ? min(1.0, u_rowT * 2.2) * 0.85 : (u_look == 3 ? 0.0 : max(0.0, (u_rowT - 0.35) / 0.65) * 0.32);
float inner = smoothstep(0.0, dA * 2.0, eu) * smoothstep(0.0, dY * 2.0, ev);
col = mix(col, cv > 0.5 ? vec3(220.0, 215.0, 208.0) / 255.0 : INK, aRow * inner);
if (mine) col = mix(col, BONE, 0.6 * min(1.0, u_rowT * 2.0) * lipCov);
}
}
}
if (u_press.z >= 0.0 && abs(u_press.x - b) < 0.5) {
float t = u_press.z;
float inner = smoothstep(0.0, dA * 2.0, eu) * smoothstep(0.0, dY * 2.0, ev);
bool mine = abs(u_press.y - cid) < 0.5;
if (mine) {
float flash = pow(1.0 - t, 2.0);
float show = smoothstep(0.18, 0.42, t);
if (u_press.w > 0.5) col = mix(col, vec3(220.0, 215.0, 208.0) / 255.0, 0.75 * show * inner);
else {
col = mix(col, INK, 0.9 * show * inner);
float drawn = smoothstep(0.28, 0.72, t);
float c = crossOf(u, v);
float reach = 1.0 - smoothstep(drawn * 0.5, drawn * 0.5 + 0.05, 0.5 - max(abs(u - 0.5), abs(v - 0.5)));
col = mix(col, BONE, 0.8 * c * reach);
}
col = mix(col, BONE, 0.9 * flash * inner);
float lip = max(lineCov(eu, dA, 2.4), lineCov(ev, dY, 2.4));
col = mix(col, BONE, (0.6 + 0.4 * flash) * lip);
}
float dc = abs(mod(cid + u - (u_press.y + 0.5) + n * 0.5, n) - n * 0.5);
float dvC = (v - 0.5) / arc;
float rad = length(vec2(dc, dvC));
float R = 0.25 + 2.6 * t;
float ring = 1.0 - smoothstep(0.0, 0.22, abs(rad - R));
col = mix(col, BONE, 0.55 * pow(1.0 - t, 1.5) * ring);
}
if (u_deny.z >= 0.0 && abs(u_deny.x - b) < 0.5 && abs(u_deny.y - cid) < 0.5) {
float t = u_deny.z;
float inner = smoothstep(0.0, dA * 2.0, eu) * smoothstep(0.0, dY * 2.0, ev);
col = mix(col, INK, 0.45 * (1.0 - t) * inner);
col = mix(col, BONE, 0.9 * (1.0 - t) * crossOf(u, v));
}
for (int i = 0; i < 12; i++) {
if (i >= u_pathN) break;
if (abs(u_path[i].x - b) < 0.5 && abs(u_path[i].y - cid) < 0.5) {
float rimA = max(lineCov(eu, dA, 2.0), lineCov(ev, dY, 2.0));
col = mix(col, ACC, 0.85 * rimA);
float dr = min(0.035, dA * 4.5);
float dot_ = 1.0 - smoothstep(dr, dr + dA * 1.5, length(vec2((u - 0.5) * arc, (v - 0.5) * arc)));
col = mix(col, ACC, 0.9 * dot_);
}
}
if (u_coinOn > 0.5 && abs(u_coin.x - b) < 0.5) {
float t = u_coin.z;
float da = a - u_coin.y;
da = mod(da + PI, 2.0 * PI) - PI;
float du = da, dv = v - 0.5;
float r = length(vec2(du, dv));
float R = min(0.16, arc * 0.30);
float breath = 0.5 + 0.5 * sin(u_time * 5.0);
float flash = t >= 0.0 ? exp(-t * 6.0) : 0.0;
bool landed = t > 0.35 && u_coin.w > 0.5;
bool darkFace = landed && u_coin.w > 1.5;
if (u_look == 0) {
float ring = lineCov(abs(r - R), dA, 1.6);
float ra = (u_await > 0.5 ? 0.55 + 0.30 * breath : 0.35) + flash;
if (landed) col = mix(col, darkFace ? vec3(22.0, 19.0, 15.0) / 255.0 : vec3(220.0, 215.0, 208.0) / 255.0, 1.0 - smoothstep(R - dA, R, r));
col = mix(col, vec3(220.0, 215.0, 208.0) / 255.0, clamp(ra, 0.0, 1.0) * ring);
} else {
if (r < R) {
float edge = 1.0 - smoothstep(R - dA * 1.5, R, r);
float rimBand = smoothstep(R * 0.80, R * 0.86, r);
vec3 face = darkFace ? vec3(0.13, 0.12, 0.11) : vec3(0.86, 0.83, 0.77);
if (u_look == 2) face *= vec3(1.06, 1.0, 0.92);
face = mix(face, face * 0.45, rimBand);
vec2 q = vec2(du, dv) / (R * 0.55);
float mk = mark(int(u_fam), q) * (1.0 - rimBand) * (1.0 - smoothstep(0.95, 1.05, max(abs(q.x), abs(q.y))));
face *= 1.0 - 0.32 * mk;
if (u_await > 0.5) {
float sw = fract(u_time * 0.5);
float gx = (sw * 2.4 - 1.2) * R;
float band = 1.0 - smoothstep(0.0, R * 0.34, abs((du - gx) * 0.8 + dv * 0.6));
face += vec3(0.5, 0.48, 0.45) * band * (1.0 - rimBand) * 0.8;
}
face += vec3(1.0, 0.96, 0.9) * flash * 0.8;
col = mix(col, face, edge);
} else if (u_look == 2) {
float halo = 1.0 - smoothstep(R, R + 0.12, r);
col += vec3(1.0, 0.93, 0.8) * halo * (0.10 + 0.14 * breath * u_await + 0.3 * flash);
}
}
}
return col;
}
void main(){
vec2 uv = (gl_FragCoord.xy - vec2(0.5 * u_res.x, 0.58 * u_res.y)) / u_res.y;
float H = u_res.y;
float camY = u_camY;
float eye = max(camY - 0.8, 0.05);
vec3 ro = vec3(0.0, eye, 0.0);
vec3 rd = normalize(vec3(uv.x, 0.55, uv.y));
float tWall = 1.0 / max(length(rd.xz), 1e-5);
vec3 pW = ro + rd * tWall;
float MY = mouthY();
float mr = 0.55 / (MY - eye) * H;
vec2 px = uv * H;
float rr = length(px);
vec3 col;
bool sky = rd.y > 0.0 && pW.y > MY;
if (sky) col = vec3(0.0);
else if (rd.y < 0.0 && (-eye / rd.y) < tWall) col = vec3(0.04, 0.038, 0.035) * u_gloom;
else col = wall(pW, camY, eye);
float boost = u_boost;
float lightK = u_look == 2 ? 1.5 : 1.0;
if (!sky) {
float g0 = mr * 0.3, g1 = min(mr * 11.0, H);
float gt = clamp((rr - g0) / max(g1 - g0, 1.0), 0.0, 1.0);
float ga = gt < 0.25 ? mix(min(0.72, 0.42 * boost), min(0.42, 0.13 * boost), gt / 0.25)
: mix(min(0.42, 0.13 * boost), 0.0, (gt - 0.25) / 0.75);
float glowK = (u_timeOn > 0.5 && u_rowBand >= 0.0 && !sky && rd.y > 0.0 && floor(pW.y) > u_rowBand + 0.5) ? 0.45 : 1.0;
if (u_look == 3 && !sky) glowK *= 0.35 + 0.65 * clamp(lightAt(floor(min(pW.y, 13.9))), 0.0, 1.0);
float bW = floor(pW.y);
float rayK = 1.0;
if (u_clear > 0.5 && !sky) {
float vW, hW;
bW = bandOf(min(pW.y, MY - 1e-3), vW, hW);
glowK *= 0.5;
if (u_rowBand >= 0.0 && bW > u_rowBand + 0.5) glowK *= 0.7;
if (u_rowBand >= 0.0 && bW >= 9.0 && bW < u_rowBand - 0.5) glowK *= 0.6;
rayK = (u_rowBand >= 0.0 && abs(bW - u_rowBand) < 0.5) ? 0.35 : 0.6;
float lumW = dot(col, vec3(0.333));
glowK *= mix(0.25, 1.0, smoothstep(0.03, 0.20, lumW));
}
col = mix(col, vec3(255.0, 244.0, 229.0) / 255.0, ga * lightK * u_gloom * glowK);
float nRays = 7.0 + mod(u_fam, 4.0);
float ang = atan(px.y, px.x);
float rayA = 0.0;
for (int k = 0; k < 11; k++) {
float fk = float(k);
if (fk >= nRays) break;
float ak = fk / nRays * 2.0 * PI + u_time * 0.03 + jit(fk) * 0.8;
float wdt = 0.06 + jit(fk * 3.0) * 0.1;
float len = min(mr * (7.0 + jit(fk * 5.0) * 4.0), H * 0.85);
float dAng = abs(mod(ang - ak + PI, 2.0 * PI) - PI);
float inW = 1.0 - smoothstep(wdt * 0.85, wdt, dAng);
float along = 1.0 - clamp((rr - mr) / max(len - mr, 1.0), 0.0, 1.0);
rayA = max(rayA, inW * along * 0.10 * boost * (0.5 + jit(fk)));
}
col = mix(col, vec3(255.0, 241.0, 224.0) / 255.0, clamp(rayA * lightK * 1.15, 0.0, 1.0) * u_gloom * rayK);
float nDust = 11.0 + mod(u_fam, 4.0) * 2.0;
for (int d0 = 0; d0 < 30; d0++) {
float fd = float(d0);
if (fd >= nDust * (u_look == 2 ? 2.0 : 1.0)) break;
float ph = fract(u_time * 0.04 + jit(fd));
float a = jit(fd * 7.0) * 2.0 * PI;
float rad = mr * 1.4 + (1.0 - ph) * H * 0.3;
vec2 dp = vec2(cos(a) * rad * 0.8, -sin(a) * rad);
float sz = 0.7 + jit(fd * 3.0) * 1.2;
float dd = 1.0 - smoothstep(sz, sz + 1.2, length(px - dp));
col = mix(col, vec3(255.0, 244.0, 229.0) / 255.0, dd * (0.15 + ph * 0.4));
}
}
if (sky) {
float tEnd = (MY - eye) / rd.y;
vec3 pM = ro + rd * tEnd;
float r8 = length(pM.xz);
col = mix(vec3(1.0, 1.0, 0.99), vec3(0.91, 0.84, 0.745), r8);
if (u_look == 2) col *= 1.08;
float breath = 0.5 + 0.5 * sin(u_time * (0.9 + u_prog * 2.2));
float ringPx = max(1.6, mr * 0.045) * (1.0 + 0.45 * u_prog);
float ringW = ringPx / max(mr, 1.0);
float ring = 1.0 - smoothstep(0.0, ringW, abs(r8 - (1.0 - ringW * 0.5)));
col = mix(col, ACC, u_rim * ring * (0.55 + 0.35 * u_prog + 0.10 * breath));
}
o = vec4(col, 1.0);
}
