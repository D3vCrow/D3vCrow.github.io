#version 300 es
precision highp float;
uniform vec2 u_res;
uniform float u_px;
uniform float u_time;
uniform vec4 u_hall;
uniform float u_lod;
uniform vec3 u_mouth;
uniform vec2 u_eye;
uniform float u_open;
uniform float u_dive;
uniform float u_floorY;
uniform vec2 u_foot;
uniform float u_sea;
uniform vec3 u_you;
uniform sampler2D u_tab;
out vec4 fragColour;
const float TAU = 6.28318530718;
const float N = 16.0;
const float Q = 1.142;
const float LQ = 0.13278;
const float WALLFAR = 3.9;
const float RING = 0.37;
const vec3 BONE = vec3(1.0, 0.975, 0.935);
const vec3 ACC = vec3(0.902, 0.302, 0.161);
float h1(float n) { return fract(sin(n * 12.9898 + 4.1) * 43758.5453); }
float h2(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float sq(float x) { return x * x; }
float line(float d, float w) { return 1.0 - smoothstep(w - 0.5, w + 0.5, d); }
float turnOf(float id) {
float s = mod(id, 2.0) < 0.5 ? 1.0 : -1.0;
return s * u_time * (0.010 + 0.012 * h1(id + 40.0));
}
float shaft(float ang) {
float a = ang / TAU * N + turnOf(0.0);
float c = cos(a * TAU) * 0.5 + 0.5;
float slow = 0.72 + 0.28 * sin(a * 0.7853981634 * 3.0 + u_time * 0.21);
return pow(c, 2.6) * slow;
}
float cut(float fam, vec2 q, vec2 sz) {
float n = max(1.0, floor(sz.x / sz.y + 0.5));
vec2 g = vec2(fract(q.x * n), q.y); float s = sz.y, d;
#ifdef PLANSIGN
if (true) d = planCut(g, 0.0, fam); else
#endif
if (fam < 0.5) { float a = length(g) , b = length(1.0 - g); d = min(min(abs(a - 0.333), abs(a - 0.667)), min(abs(b - 0.333), abs(b - 0.667))); }
else if (fam < 1.5) { float a = (g.x + g.y); d = min(min(abs(a - 0.333), abs(a - 0.667)), min(abs(a - 1.333), abs(a - 1.667))) * 0.707; }
else if (fam < 2.5) { d = min(abs(g.y - 0.333), abs(g.y - 0.667)); }
else { vec2 e = min(g, 1.0 - g); d = abs(length(e) - 0.333); }
return line(d * s, max(0.6, 0.026 * s));
}
#ifdef TITLEWELL
uniform sampler2D u_stone; uniform float u_stoneOn;
const float HALF = 3.45;
vec3 well(vec2 d, float R, float soft) {
vec2 v = -u_eye * 0.55;
float dv = dot(d, v), vv = 1.0 - dot(v, v), rr = (-dv + sqrt(max(0.0, dv * dv + vv * dot(d, d)))) / vv;
vec2 c = d - rr * v;
float ang = atan(c.y, c.x + (abs(c.x) + abs(c.y) < 1e-3 ? 1e-3 : 0.0)), r = rr / R, br = 1.0 + 0.035 * sin(u_time * 0.9), open = u_open, sh = shaft(ang);
float tn = u_time * 0.0035 + 0.30, ct = cos(tn), st = sin(tn), dim = 1.0 - 0.80 * smoothstep(0.35, 0.85, u_dive);
vec2 q = mat2(ct, st, -st, ct) * c / (R * HALF); float edge = smoothstep(1.0, 0.86, max(abs(q.x), abs(q.y)));
float s = textureLod(u_stone, q * 0.5 + 0.5, max(0.0, log2(1792.0 / (2.0 * HALF * R))) + soft * 3.2).r;
float far = max(0.0, r - 0.8), reach = smoothstep(0.0, 0.5, open * 4.2 - far);
float wall = s * mix(1.0, s, 0.45) * (1.22 / (1.0 + 0.62 * far + 0.42 * far * far)) * (0.86 + 0.30 * sh) * reach * br * dim * edge * u_stoneOn;
vec2 h = vec2(d.x / (1.05 * u_hall.w * 0.42), (d.y - (u_hall.y - u_mouth.y)) / (0.42 * u_mouth.z)); wall *= 1.0 - 0.80 * exp(-dot(h, h) * 1.1) * (1.0 - u_dive);
vec3 col = BONE * wall;
float rn = r / RING, op = smoothstep(0.0, 0.55, open), grow = mix(0.35, 1.0, op);
float core = 1.75 * exp(-sq(rn / (0.36 * grow))) + 0.62 * exp(-pow(rn / (0.72 * grow), 1.6)), halo = 0.16 * exp(-sq(rn / 1.15)) + 0.130 * exp(-rn * 0.70), rays = sh * exp(-rn * 0.60) * smoothstep(0.75, 1.5, rn) * 0.24;
col += BONE * (core * (1.0 + 1.6 * u_dive) + halo * op + rays * open * smoothstep(3.2, 1.6, rn)) * br * op;
float rw = max(1.8 * u_px, 0.0068 * R) + soft * 5.0, rs = (rn - 1.0) * RING * R, rd = abs(rs), ring = 1.0 - smoothstep(rw - 0.7, rw + 0.7 + soft * 8.0, rd), ringOn = smoothstep(0.35, 0.75, open);
vec3 hot = mix(mix(ACC, BONE, 0.62), ACC * 0.98, smoothstep(-rw, rw * 0.7, rs)) * (0.82 + 0.34 * sh);
col = mix(col, hot, ring * ringOn * (1.0 - 0.6 * soft));
col += ACC * ringOn * (0.20 * exp(-rd / (0.022 * R)) + (0.050 + 0.060 * sh) * exp(-sq((rn - 1.30) / 0.42)) * step(1.0, rn));
return col;
}
#else
vec3 well(vec2 d, float R, float soft) {
vec2 v = -u_eye * 0.55;
float dv = dot(d, v), vv = 1.0 - dot(v, v);
float rr = (-dv + sqrt(max(0.0, dv * dv + vv * dot(d, d)))) / vv;
vec2 c = d - rr * v;
float ang = atan(c.y, c.x + (abs(c.x) + abs(c.y) < 1e-3 ? 1e-3 : 0.0)), r = rr / R;
float br = 1.0 + 0.035 * sin(u_time * 0.9);
float open = u_open;
float sh = shaft(ang);
vec3 col = vec3(0.0);
float lr = log(max(r, 1e-3)) / LQ, id = floor(lr), q0 = exp(id * LQ);
float w = R * q0 * (Q - 1.0), f = (r / q0 - 1.0) / (Q - 1.0);
float aw = 1.0 + soft * 3.0;
float a = ang / TAU * N + 0.5 * mod(id, 2.0) + turnOf(id), cell = mod(floor(a), N), g = fract(a);
float arc = TAU / N * rr, dj = min(g, 1.0 - g) * arc;
float gap = 0.115 * w, bev = 0.12 * w, jn = max(0.9 * u_px, 0.018 * w);
float dIn = f * w, dOut = (1.0 - f) * w - gap, dEnd = dj - jn;
float lit = 0.0, face = 0.0;
if (dOut > 0.0 && dEnd > 0.0) {
float m = min(min(dIn, dOut), dEnd);
vec2 tang = vec2(-sin(ang), cos(ang)) * (g < 0.5 ? -1.0 : 1.0);
float ends = 0.40 + 0.30 * dot(tang, vec2(-0.45, -0.89));
float facet = m == dIn ? mix(1.42, 1.02, smoothstep(-aw, aw, dIn - bev * 0.42)) : m == dOut ? 0.30 : ends;
float top = mix(0.74, 0.55, f) * (0.90 + 0.20 * h1(cell + id * 17.0));
vec2 q = vec2((g * arc - jn - bev) / max(1.0, arc - 2.0 * (jn + bev)), (dIn - bev) / max(1.0, w - gap - 2.0 * bev));
float fam = mod(id + 8.0, 4.0);
float k = cut(fam, clamp(q, 0.0, 1.0), vec2(arc - 2.0 * (jn + bev), w - gap - 2.0 * bev));
float lipk = cut(fam, clamp(q - vec2(0.0, 1.5 * u_px / max(1.0, w)), 0.0, 1.0), vec2(arc - 2.0 * (jn + bev), w - gap - 2.0 * bev));
float seen = smoothstep(16.0, 34.0, w / u_px) * (1.0 - soft) * step(h1(cell * 3.7 + id * 31.0), 0.34);
top *= 1.0 - 0.46 * k * seen + 0.24 * max(0.0, lipk - k) * seen;
face = smoothstep(bev - aw, bev + aw, m);
lit = mix(facet, top, face);
lit *= smoothstep(0.0, aw * 1.3, min(min(dOut, dEnd), dIn + 0.25));
}
float far = max(0.0, r - 1.0);
float fall = 0.86 / (1.0 + 1.25 * far + 1.9 * far * far);
float reach = smoothstep(0.0, 0.5, open * 4.2 - far);
float wall = lit * fall * (0.84 + 0.36 * sh) * reach * br * (1.0 - 0.80 * smoothstep(0.35, 0.85, u_dive));
float inWall = smoothstep(-0.8, 0.8, (r - 1.0) * R / aw);
col += BONE * wall * inWall;
float rn = r / RING, op = smoothstep(0.0, 0.55, open);
float deep = lit * 0.050 * smoothstep(1.05, 1.9, rn) * open;
float grow = mix(0.35, 1.0, op);
float core = 1.75 * exp(-sq(rn / (0.36 * grow))) + 0.62 * exp(-pow(rn / (0.72 * grow), 1.6));
float halo = 0.16 * exp(-sq(rn / 1.15)) + 0.130 * exp(-rn * 0.70);
float rays = sh * exp(-rn * 0.60) * smoothstep(0.75, 1.5, rn) * 0.24;
col += BONE * ((core * (1.0 + 1.6 * u_dive) + halo * op + rays * open) * br * op + deep) * (1.0 - inWall);
col += BONE * (0.055 * exp(-far * 1.7) + sh * 0.045 * exp(-far * 1.1)) * open * inWall;
float rw = max(1.8 * u_px, 0.0068 * R) + soft * 5.0, rs = (rn - 1.0) * RING * R, rd = abs(rs);
float ring = 1.0 - smoothstep(rw - 0.7, rw + 0.7 + soft * 8.0, rd);
float ringOn = smoothstep(0.35, 0.75, open);
vec3 hot = mix(mix(ACC, BONE, 0.62), ACC * 0.98, smoothstep(-rw, rw * 0.7, rs)) * (0.82 + 0.34 * sh);
col = mix(col, hot, ring * ringOn * (1.0 - 0.6 * soft));
col += ACC * ringOn * (0.20 * exp(-rd / (0.022 * R)) + (0.050 + 0.060 * sh) * exp(-sq((rn - 1.30) / 0.42)) * step(1.0, rn));
return col;
}
#endif
#ifdef TITLEWATER
vec2 waves(vec2 w, float px) {
vec2 s = vec2(0.0); float k = 3.4, a = 0.34, t = u_time * 0.55;
w.x += 0.22 * sin(w.y * 1.3 + t * 0.31); w.y += 0.10 * sin(w.x * 2.1 - t * 0.23);
for (int i = 0; i < 7; i++) {
float an = 1.57 + (h1(float(i) * 3.7 + 1.0) - 0.5) * 1.15; vec2 dr = vec2(cos(an), sin(an)); float f = k * px;
s += dr * a * cos(dot(w, dr) * k + t * sqrt(k) * 0.75 + float(i) * 2.3) * exp(-f * f * 0.45);
k *= 1.66; a *= i < 3 ? 1.06 : 0.84;
}
return s;
}
float shore(float x, float yH, float hw, float Sd) { float k = x / Sd, a = 1.0 + k * k; return yH + hw * a / (1.2 + sqrt(max(0.0, 1.44 + a * (WALLFAR - 1.2) * (WALLFAR - 1.2) - 1.44 * a))); }
float foot(float y, float yH, float fy, float R) { return 1.0 - 0.58 * smoothstep(yH - 0.16 * R, fy, y); }
#endif
void main() {
vec2 p = vec2(gl_FragCoord.x, u_res.y - gl_FragCoord.y);
float cx = u_hall.x, yH = u_hall.y, yN = u_hall.z, Sd = u_hall.w;
float dv = u_dive, zoom = pow(5.2, dv);
vec2 m = vec2(cx, mix(u_mouth.y, yH, smoothstep(0.0, 0.8, dv)));
float R = u_mouth.z * zoom;
vec3 col;
float fy = yH + (u_floorY - yH) * zoom;
#ifdef TITLEWATER
fy = yH + (shore((p.x - cx) / zoom, yH, u_sea - yH, Sd) - yH) * zoom;
#endif
if (p.y < fy) {
col = well(p - m, R, 0.0);
#ifdef TITLEWATER
col *= foot(p.y, yH, fy, R);
#else
col *= 1.0 - smoothstep(yH - 0.16 * R, fy - 0.02 * R, p.y);
#endif
} else {
float dep = (p.y - fy) / max(1.0, u_res.y - fy);
#ifdef TITLEWATER
float hw = (u_sea - yH) * zoom, zz = hw / max(1.0, p.y - yH), step_ = zz * zz / hw;
vec2 w = vec2((p.x - cx) * zz / Sd, zz), sl = waves(w, step_) * mix(0.42, 0.80, smoothstep(1.05, 1.9, abs(w.x)));
float K = u_res.y / 810.0, still = smoothstep(0.0, 0.16, dep);
vec2 mir = vec2(p.x + sl.x * 7.0 * K * still, 2.0 * fy - p.y + sl.y * 24.0 * K * still);
mir.y = min(mir.y, 2.0 * fy - mir.y);
vec3 re = well(mir - m, R, 0.30) * foot(mir.y, yH, fy, R);
float bx = u_foot.y, by = u_foot.x, inB = smoothstep(by - 1.0, by + 5.0 * K, p.y) * (1.0 - smoothstep(bx - 3.0 * K, bx + 3.0 * K, abs(p.x + sl.x * 9.0 * K - cx))) * (1.0 - dv);
re = mix(re, BONE * 0.020, inB * 0.92);
vec2 M = vec2(m.x, 2.0 * fy - m.y), q = (M - p) / vec2(1.55 * R, 0.80 * R);
float gl = exp(-sq(q.x - sl.x * 0.9) * 0.9 - sq(q.y - 0.42 - sl.y * 0.95) * 5.5);
col = re * mix(0.62, 0.25, dep) + BONE * gl * mix(0.20, 0.42, dep) * (1.0 - 0.85 * inB) * u_open * (1.0 - dv);
vec2 eo = vec2(cx - u_eye.x * Sd * 0.98, 2.0 * u_sea - u_you.x), ev = (p - eo + vec2(sl.x * 7.0, sl.y * 24.0) * K) / vec2(u_you.y * 1.25, u_you.y * 6.5);
col += ACC * exp(-dot(ev, ev)) * 0.50 * u_you.z * smoothstep(u_sea, u_sea + 8.0 * K, p.y) * smoothstep(0.15, 0.6, u_open) * (1.0 - smoothstep(0.0, 0.35, dv));
#else
float z = (fy - yH) / max(1.0, p.y - yH), wx = (p.x - cx) / Sd * z;
float lz = 17.0 / max(0.05, z);
float swell = sin(lz + sin(wx * 2.3 + u_time * 0.21) * 1.7 - u_time * 0.42) * 0.62 + sin(lz * 1.9 - wx * 2.6 + u_time * 0.31) * 0.38;
vec2 mir = vec2(p.x + swell * 1.2 * u_px, 2.0 * fy - p.y + swell * mix(3.0, 13.0, dep) * u_px);
vec3 re = well(mir - m, R, 1.0) * (0.66 + 0.16 * swell);
col = re * mix(0.44, 0.13, sqrt(dep)) * smoothstep(0.0, 0.30, dep) * (1.0 - 0.70 * smoothstep(0.30, 1.0, dep));
#endif
}
float yT = yH + (yN - yH) / 1.55, tt = (p.y - m.y) / max(1.0, yT - m.y);
float hw = mix(0.30 * R, 0.92 * Sd, clamp(tt, 0.0, 1.0));
float fallB = smoothstep(0.02, 0.25, tt) * (1.0 - smoothstep(0.70, 1.10, tt));
float beam = exp(-sq((p.x - cx) / hw) * 2.6) * fallB;
float bs = 0.75 + 0.25 * sin((p.x - cx) / max(1.0, hw) * 9.0 + u_time * 0.16) * sin((p.x - cx) / max(1.0, hw) * 4.0 - u_time * 0.11);
col += BONE * beam * bs * 0.115 * u_open * (1.0 - dv);
float zs = (yN - yH) / max(1e-3, p.y - yH);
float dz = dv * dv * 3.0, zw = zs + dz;
vec4 t = vec4(0.0);
if (p.y > yH + 1.0) {
float xw = (p.x - cx) * zs / Sd + u_eye.x;
float zr = max(1.0, zw), near = 1.0 - dz;
bool top = zw >= 1.0;
vec2 uvp = top ? vec2(cx + xw * Sd / zr, yH + (yN - yH) / zr)
: vec2(cx + (p.x - cx) * near + u_eye.x * Sd, yH + (p.y - yH) * near);
t = textureLod(u_tab, uvp / u_res, u_lod);
if (t.a > 0.0) {
vec2 dm = vec2(p.x - cx, p.y - m.y);
float sp = shaft(atan(dm.y, dm.x));
float pool = exp(-sq((zr - 1.95) / 1.05)) * exp(-sq(xw / 1.02) * 0.85);
float on = smoothstep(0.45, 1.0, u_open);
float L = 0.17 + on * pool * (0.80 + 0.40 * sp) * (1.0 + 0.04 * sin(u_time * 0.9));
vec3 tb = BONE * t.r * L * 1.50;
if (t.g > 0.01 && top) {
float rm = length(vec2((p.x - cx) * 0.94, (2.0 * yH - p.y - m.y) * 0.62)) / (RING * R);
float re = 0.95 * exp(-sq(rm / 0.62)) + 0.42 * exp(-rm * 0.75) + 0.16 * exp(-sq((rm - 1.0) * 6.0));
tb += BONE * re * on * t.g * (0.10 + 0.24 * smoothstep(1.0, 2.6, zr));
}
tb = mix(tb, ACC * 1.05, t.b);
col = mix(col, tb * (1.0 - smoothstep(0.38, 0.80, dv)), t.a);
}
}
float ed = length(p - vec2(cx - u_eye.x * Sd * 0.98, u_you.x)), er = u_you.y;
float eOn = (1.0 - smoothstep(0.0, 0.35, dv)) * smoothstep(0.15, 0.6, u_open);
col += ACC * (0.34 * exp(-ed * ed / (er * er * 5.0)) + 0.10 * exp(-ed / (er * 5.5))) * u_you.z * eOn;
col += vec3(1.0, 0.60, 0.38) * 0.95 * exp(-ed * ed / (er * er * 0.42)) * u_you.z * eOn;
vec2 e = (p - vec2(cx, u_res.y * 0.44)) / vec2(0.62 * max(u_res.x, u_res.y * 0.8), 0.78 * u_res.y);
col *= 1.0 - 0.62 * smoothstep(0.45, 1.25, length(e)) * (1.0 - 0.6 * dv);
vec2 cr = vec2(u_res.x - p.x, p.y) / u_px / vec2(min(330.0, 1.02 * u_res.x / u_px), u_res.y > u_res.x ? 140.0 : 118.0);
col *= 1.0 - 0.90 * (1.0 - smoothstep(0.42, 1.12, length(cr))) * (1.0 - dv);
col = mix(col, 0.55 + 0.45 * (1.0 - exp(-(col - 0.55) / 0.45)), step(0.55, col));
col += (h2(gl_FragCoord.xy + 0.37) - 0.5) / 255.0;
fragColour = vec4(max(col, vec3(0.0)), 1.0);
}
