#version 300 es
precision highp float;
uniform vec2 u_res;
uniform vec4 u_sheet;
uniform vec3 u_mouth;
uniform float u_glow;
uniform float u_rings;
uniform float u_time;
uniform vec4 u_floor;
uniform float u_ground;
uniform float u_rise;
out vec4 fragColour;
const float TAU = 6.28318530718;
const vec3 BONE = vec3(1.0, 0.988, 0.965);
const vec3 ACC = vec3(0.902, 0.302, 0.161);
float hash(vec2 p) {
p = fract(p * vec2(123.34, 456.21));
p += dot(p, p + 45.32);
return fract(p.x * p.y);
}
void main() {
vec2 px = vec2(gl_FragCoord.x, u_res.y - gl_FragCoord.y);
vec2 p = px - u_sheet.xy;
if (p.x < 0.0 || p.y < 0.0 || p.x > u_sheet.z || p.y > u_sheet.w) {
float ny = clamp(px.y / max(1.0, u_res.y), 0.0, 1.0);
float key = 0.030 + 0.062 * pow(ny, 1.6);
float mottle = 0.010 * sin(px.x / max(40.0, u_res.x * 0.09) + ny * 2.1);
float rule = (1.0 - step(0.5, fract(px.x / 8.0))) * 0.0045;
vec2 qd = max(u_sheet.xy - px, px - (u_sheet.xy + u_sheet.zw));
float dOut = length(max(qd, vec2(0.0)));
float contact = exp(-dOut / max(2.0, u_res.y * 0.026));
float lip = exp(-abs(dOut - u_res.y * 0.0028) / max(1.0, u_res.y * 0.0013))
* step(u_sheet.y + u_sheet.w, px.y) * 0.20;
float tone = (key + rule + mottle) * (1.0 - 0.88 * contact) + lip;
fragColour = vec4(vec3(tone * 1.02, tone * 0.98, tone * 0.93), 1.0);
return;
}
vec3 col = vec3(0.031, 0.027, 0.024);
vec2 d = p - u_mouth.xy;
float r = length(d);
float ang = atan(d.y, d.x);
float R = max(1.0, u_mouth.z);
float rn = r / R;
float breath = 1.0 + 0.035 * sin(u_time * 0.9);
float spoke = cos(ang * 16.0) * 0.5 + 0.5;
spoke = pow(spoke, 3.4);
float shaftFall = exp(-rn * 0.62) * smoothstep(0.75, 1.35, rn);
float shafts = spoke * shaftFall * u_glow * 0.55 * breath;
float corona = exp(-pow(max(0.0, rn - 1.0) * 2.6, 1.6)) * u_rings * 0.30 * breath;
float core = exp(-pow(rn * 1.15, 2.1)) * u_glow * breath;
float HYp = u_floor.x, YNp = u_floor.y, Kp = u_floor.z, DFAR = u_floor.w;
if (p.y > HYp && u_ground > 0.001) {
float sPersp = (p.y - HYp) / max(1e-4, YNp - HYp);
if (sPersp > 0.0001) {
float dd = (1.0 / sPersp - 1.0) / max(1e-4, Kp);
float uu = (p.x - u_sheet.z * 0.5) / max(1e-4, u_sheet.z * 0.86 * sPersp);
if (dd > 0.0 && dd < DFAR && abs(uu) < 1.0) {
float lit = step(dd / DFAR, u_ground);
float gr = length(p - u_mouth.xy) / R;
float land = exp(-gr * 0.42) * (0.35 + 0.65 * spoke);
float graze = pow(smoothstep(0.0, 1.0, 1.0 - dd / DFAR), 0.7);
float edge = 1.0 - smoothstep(0.72, 1.0, abs(uu));
col += BONE * lit * edge * (land * 0.085 * u_glow + graze * 0.020 * u_rings) * breath;
}
}
}
vec2 cell = floor(px / 3.0);
float grain = hash(cell) * hash(cell.yx + 7.13);
float dust = smoothstep(0.86, 1.0, grain) * (shafts * 1.5 + corona * 0.7);
col += BONE * (core * 0.92 + shafts * 0.30 + corona * 0.42 + dust * 0.85);
float rim = exp(-pow(abs(rn - 1.02) * 7.0 * max(1.0, u_rise), 2.0)) * u_glow;
col += ACC * rim * 0.22;
fragColour = vec4(col, 1.0);
}
