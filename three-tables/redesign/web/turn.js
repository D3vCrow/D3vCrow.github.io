import{begin}from"./linkahead.js";import{PLAN_FN,planSet}from"./plans.js";const VS="#version 300 es\nlayout(location=0) in vec2 q;void main(){gl_Position=vec4(q,0.,1.);}";const FS=`#version 300 es
precision highp float; precision highp int;
uniform vec2 u_res; uniform float u_px, u_time;
uniform vec3 u_cam;                 // the vanishing point (px, y down), the lens (px)
uniform vec3 u_eye, u_up;           // the eye; which way is up for the water
uniform vec4 u_well;                // how far it has rolled; the light's depth; its light 0..1; the water's depth under the axis
uniform vec4 u_wet;                 // the water: there 0..1, its swell; how far out the sheets of the place that is left, and of the one that comes, may reach (1 = to the well's stones)
uniform vec4 u_home[3], u_set[3], u_rect[3], u_slab[3], u_side[3];
uniform vec2 u_size[3];
uniform float u_line[51];           // each place's line of treads, 17 heights along its wall (where S.z is 2)
uniform sampler2D u_p0, u_p1, u_p2;
out vec4 o_c;
const float TAU = 6.28318530718, N = 16.0, Q = 1.142, LQ = 0.13278, RING = 0.37, Z1 = 1.25;
const vec3 BONE = vec3(1.0, 0.975, 0.935), ACC = vec3(0.902, 0.302, 0.161);
float h1(float n) { return fract(sin(n * 12.9898 + 4.1) * 43758.5453); }
float h2(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float sq(float x) { return x * x; }
`+PLAN_FN+`
// the title's own shafts, courses and stones (hall.glsl), on a real cylinder
float turnOf(float id) {
  float s = mod(id, 2.0) < 0.5 ? 1.0 : -1.0;
  return s * u_time * (0.010 + 0.012 * h1(id + 40.0));
}
float shaft(float ang) {
  float a = ang / TAU * N + turnOf(0.0), c = cos(a * TAU) * 0.5 + 0.5;
  return pow(c, 2.6) * (0.72 + 0.28 * sin(a * 0.7853981634 * 3.0 + u_time * 0.21));
}
float cut(float fam, vec2 q, vec2 sz) {
  float n = max(1.0, floor(sz.x / sz.y + 0.5)); vec2 g = vec2(fract(q.x * n), q.y); float d;
  `+planSet("g","0.0","fam")+`if (fam < 0.5) { float a = length(g), b = length(1.0 - g); d = min(min(abs(a - 0.333), abs(a - 0.667)), min(abs(b - 0.333), abs(b - 0.667))); }
  else if (fam < 1.5) { float a = g.x + g.y; d = min(min(abs(a - 0.333), abs(a - 0.667)), min(abs(a - 1.333), abs(a - 1.667))) * 0.707; }
  else if (fam < 2.5) d = min(abs(g.y - 0.333), abs(g.y - 0.667));
  else { vec2 e = min(g, 1.0 - g); d = abs(length(e) - 0.333); }
  float w = max(0.6, 0.030 * sz.y); return 1.0 - smoothstep(w - 0.5, w + 0.5, d * sz.y);
}
// how far a course has gone round: the near ones with the places that stand on them, the deep ones further, each its own way
float course(float id) { return u_well.x * (1.0 + (mod(id, 2.0) < 0.5 ? 1.0 : -1.0) * 0.55 * smoothstep(8.5, 3.0, id)); }

vec3 wall(vec3 P, vec3 rd, float t, float soft) {
  float zz = (u_well.y + Z1) / (max(P.z, -1.1) + Z1);                 // 1 at the light's rim, larger toward the eye
  float lr = log(max(zz, 1.0)) / LQ, id = floor(lr), q0 = exp(id * LQ);
  float za = (u_well.y + Z1) / q0 - Z1, dz = (za + Z1) * (1.0 - 1.0 / Q);      // the course's far end, its length
  float f = clamp((za - P.z) / dz, 0.0, 1.0);
  float ang = atan(P.y, P.x), a = (ang - course(id)) / TAU * N + 0.5 * mod(id, 2.0) + turnOf(id), cell = mod(floor(a), N), g = fract(a);
  // what one pixel covers here, along the shaft and round it
  float L = length(rd), nd = max(0.03, abs(dot(P.xy, rd.xy)) / L), pw = t * u_px / u_cam.z * (1.0 + soft * 9.0), pz = pw / nd, pa = pw;
  float arc = TAU / N, w = dz, gap = 0.115 * w, bev = 0.11 * w, jn = max(0.55 * pa, 0.018 * w);
  float dIn = f * w, dOut = (1.0 - f) * w - gap, dEnd = min(g, 1.0 - g) * arc - jn;
  float lit = 0.0;
  float inn = smoothstep(-0.6 * pz, 0.6 * pz, dOut) * smoothstep(-0.6 * pa, 0.6 * pa, dEnd) * smoothstep(0.0, 1.2 * pz, dIn + 0.3 * pz);
  {
    float m = min(min(dIn, dOut), dEnd);
    vec2 tang = vec2(-sin(ang), cos(ang)) * (g < 0.5 ? -1.0 : 1.0);
    float ends = 0.40 + 0.30 * dot(tang, vec2(-0.35, 0.89));
    float facet = m == dIn ? mix(1.42, 1.02, smoothstep(0.2, 0.6, dIn / bev)) : m == dOut ? 0.30 : ends;
    float top = mix(0.74, 0.55, f) * (0.88 + 0.24 * h1(cell + id * 17.0));
    vec2 sz = vec2(arc - 2.0 * (jn + bev), w - gap - 2.0 * bev), q = vec2(g * arc - jn - bev, dIn - bev) / max(sz, vec2(1e-3));
    float px = min(sz.x, sz.y) / max(pz, pa);                          // the face, in pixels: too few and it carries no cut
    float fam = mod(id + 8.0, 4.0), has = step(h1(cell * 3.7 + id * 31.0), 0.34) * smoothstep(12.0, 26.0, px) * (1.0 - soft);
    if (has > 0.0) {
      vec2 sp = sz / vec2(pa, pz), k2 = clamp(q, 0.0, 1.0); float iso = min(sp.x, sp.y);
      float k = cut(fam, k2, vec2(sz.x, sz.y) / sz.y * iso), lk = cut(fam, clamp(q - vec2(0.0, 0.030), 0.0, 1.0), vec2(sz.x, sz.y) / sz.y * iso);
      top *= 1.0 - 0.50 * k * has + 0.26 * max(0.0, lk - k) * has;
    }
    float fw = clamp(max(pz, pa) / bev, 0.05, 1.0);
    lit = mix(facet, top, smoothstep(1.0 - fw, 1.0 + fw, m / bev)) * inn;
    lit = mix(lit, 0.42, soft * 0.80);
  }
  float far = zz - 1.0, sh = shaft(ang - u_well.x), on = u_well.z;
  float fall = 1.06 / (1.0 + 0.85 * far + 0.66 * far * far), reach = smoothstep(0.0, 0.5, on * 3.4 - far);
  vec3 c = BONE * (lit * fall * (0.84 + 0.36 * sh) * reach);
  return (c + BONE * (0.040 * exp(-far * 1.7) + sh * 0.030 * exp(-far * 1.1)) * on) * (1.0 - 0.58 * soft);
}
// the light at the end, its throat and its ring
vec3 mouth(vec2 p, float pw) {
  float r = length(p), rn = r / RING, ang = atan(p.y, p.x + (r < 1e-3 ? 1e-3 : 0.0)), sh = shaft(ang - u_well.x), on = u_well.z, op = smoothstep(0.0, 0.55, on);
  float br = 1.0 + 0.035 * sin(u_time * 0.9);
  float core = 1.75 * exp(-sq(rn / 0.36)) + 0.62 * exp(-pow(rn / 0.72, 1.6)), halo = 0.16 * exp(-sq(rn / 1.15)) + 0.130 * exp(-rn * 0.70), rays = sh * exp(-rn * 0.60) * smoothstep(0.75, 1.5, rn) * 0.24;
  vec3 c = BONE * (core * op + halo * op + rays * on) * br;
  float rw = max(1.5 * pw, 0.0068), rs = r - RING, rd = abs(rs), ring = 1.0 - smoothstep(rw - 0.7 * pw, rw + 0.7 * pw, rd), ro = smoothstep(0.35, 0.75, on);
  c = mix(c, mix(mix(ACC, BONE, 0.62), ACC * 0.98, smoothstep(-rw, rw * 0.7, rs)) * (0.82 + 0.34 * sh), ring * ro);
  return c + ACC * ro * (0.20 * exp(-rd / 0.022) + (0.050 + 0.060 * sh) * exp(-sq((rn - 1.30) / 0.42)) * step(1.0, rn));
}
// a place's own picture at a pixel of it
vec4 pic(int i, vec2 p, float lod) {
  vec2 uv = p / u_size[i];
  vec4 c = i == 0 ? textureLod(u_p0, uv, lod) : i == 1 ? textureLod(u_p1, uv, lod) : textureLod(u_p2, uv, lod);
  return c;
}
/** a point of side i (its own frame) in its picture: x, y in px; z = its depth from that eye */
vec3 home(int i, vec3 p) { vec4 h = u_home[i]; float z = p.z - u_set[i].w; return vec3(h.x + h.z * p.x / z, h.y - h.z * (p.y + h.w) / z, z); }
vec3 turned(vec3 p, float a) { float c = cos(a), s = sin(a); return vec3(c * p.x + s * p.y, c * p.y - s * p.x, p.z); }     // the world's into the side's frame

/** what a ray meets, but the water: its colour; t = how far */
vec3 scene(vec3 ro, vec3 rd, float soft, float t0, out float t, out int on_) {
  on_ = -1;
  float a = dot(rd.xy, rd.xy), b = dot(ro.xy, rd.xy), c = dot(ro.xy, ro.xy) - 1.0;
  float tc = (-b + sqrt(max(0.0, b * b - a * c))) / max(a, 1e-7), tm = (u_well.y - ro.z) / rd.z;
  vec3 col; float pwm = (t0 + tm) * u_px / u_cam.z;
  if (tm < tc) { t = tm; col = mouth((ro + rd * tm).xy, pwm); if (soft > 0.0) col += BONE * 0.13 * u_well.z * (1.0 - 0.5 * smoothstep(0.0, 1.0, length((ro + rd * tm).xy))); }
  else { t = tc; vec3 P = ro + rd * tc; col = wall(P, rd, t0 + tc, soft); }
  vec3 Pw = ro + rd * t; float ts0 = 1e9;
  for (int i = 0; i < 3; i++) {
    float there = u_side[i].z; if (there <= 0.0) continue;
    float an = u_set[i].x + u_well.x; vec3 so = turned(ro, an), sd = turned(rd, an);
    float D = u_set[i].y; vec4 R = u_rect[i], S = u_slab[i];
    // it stands on the stones round it: their light is less where they meet
    if (R.y > R.x) { vec3 q = turned(Pw, an); float n = smoothstep(0.35, -0.6, q.y) * exp(-abs(q.z - D) * 5.0); col *= 1.0 - 0.60 * n * there; }
    // THE TABLE: a level sheet, and its block's front
    if (S.w < 0.0) {
      float ts = (S.w - so.y) / sd.y;
      if (sd.y < 0.0 && ts > 0.0 && ts < ts0) {
        vec3 p = so + sd * ts; if (length(p.xy) < (i == 0 ? u_wet.z : i == 1 ? u_wet.w : 1.0)) { float e = (t0 + ts) * u_px / u_cam.z, al = smoothstep(-e, e, S.x - abs(p.x)) * step(S.y, p.z) * step(p.z, S.z);
        if (al > 0.0) { vec3 h = home(i, p); float lod = log2(max(1.0, (u_home[i].z / h.z) / (u_cam.z / (t0 + ts)))) + soft * 2.0; col = mix(col, pic(i, h.xy, lod).rgb * u_side[i].x, al * there); if (al * there > 0.5) { t = ts0 = ts; on_ = i; } } }
      }
      float tf = (S.y - so.z) / sd.z;
      if (so.z < S.y && tf > 0.0 && tf < ts0) {
        vec3 p = so + sd * tf; if (length(p.xy) < (i == 0 ? u_wet.z : i == 1 ? u_wet.w : 1.0)) { float e = (t0 + tf) * u_px / u_cam.z, al = smoothstep(-e, e, S.x - abs(p.x)) * step(p.y, S.w) * step(S.w - 0.13, p.y);
        if (al > 0.0) { float dn = (S.w - p.y) / 0.13; vec3 h = home(i, vec3(p.x, S.w, p.z + 0.02)); vec3 k = pic(i, h.xy, 2.0).rgb * mix(0.72, 0.20, dn) * (1.0 - 0.65 * smoothstep(0.20, 0.23, dn) * smoothstep(0.31, 0.28, dn)); col = mix(col, k * u_side[i].x, al * there); if (al * there > 0.5) { t = ts0 = tf; on_ = i; } } }
      }
    }
    // THE WALL: an upright sheet, and the plinth under it down to the well's own stones
    if (R.y > R.x) {
      float tw = (D - so.z) / sd.z;
      if (sd.z > 0.0 && tw > 0.0 && tw < ts0 && tw < tm) {
        vec3 p = so + sd * tw; if (length(p.xy) < (i == 0 ? u_wet.z : i == 1 ? u_wet.w : 1.0)) { float e = (t0 + tw) * u_px / u_cam.z;
        float al = smoothstep(-e, e, min(p.x - R.x, R.y - p.x)) * smoothstep(-e, e, R.w - p.y);
        if (al > 0.0) {
          vec3 h = home(i, vec3(p.x, max(p.y, R.z + 0.004), p.z)); float lod = log2(max(1.0, (u_home[i].z / h.z) / (u_cam.z / (t0 + tw)))) + soft * 2.0;
          vec3 k = pic(i, h.xy, lod).rgb; float dn = max(0.0, R.z - p.y); if (dn > 0.0) {                                                  // the wall's own footing, down to the well's stones
            vec2 b = vec2(p.x * 5.5 + 0.5 * mod(floor(dn * 14.0), 2.0), dn * 14.0), f = abs(fract(b) - 0.5); float jx = e * 5.5, jy = e * 14.0;
            k = BONE * 0.105 * (0.82 + 0.36 * h2(floor(b) + 7.0)) * mix(0.30, 1.0, smoothstep(0.50, 0.46 - jx, f.x) * smoothstep(0.50, 0.44 - jy, f.y)) * mix(1.0, 0.45, smoothstep(0.0, 0.3, dn));
          }
          if (u_side[i].w > 0.0) {                                             // a stair against the night: its own stone under the line of its treads, and what is lit over it
            vec3 bl = pic(i, h.xy, 2.5).rgb; float lx = (p.x - R.x) / (R.y - R.x), ln = mix(S.x, S.y, lx);
            if (S.z > 1.5) { float a = clamp(lx, 0.0, 0.9999) * 16.0; int j = i * 17 + int(a); ln = mix(u_line[j], u_line[j + 1], fract(a)); }
            al *= max(min(S.z, 1.0) * smoothstep(0.012, -0.012, p.y - ln), smoothstep(S.w > 0.0 ? S.w : 0.045, S.w > 0.0 ? S.w * 3.0 : 0.110, dot(bl, vec3(0.4, 0.4, 0.2))));
          }
          col = mix(col, k * u_side[i].x, al * there); if (al * there > 0.5) { t = ts0 = tw; on_ = i; }
        } }
      }
    }
  }
  return col;
}
/** the two screens' own whole pictures, laid on whatever the ray met */
vec3 whole(vec3 col, vec3 P, int on_) {
  for (int i = 0; i < 2; i++) {
    float k = u_side[i].y; if (k <= 0.0) continue;
    vec3 h = home(i, turned(P, u_set[i].x + u_well.x)); if (h.z <= 0.02) continue;
    // (its wall and its table stand on their own sheets: what the stones behind them take is only the dark round them)
    float own = 0.0;
    if (on_ < 0 && k < 0.97) {
      vec2 d = vec2(h.x - u_home[i].x, u_home[i].y - h.y) / u_home[i].z, q = d * u_set[i].y - vec2(0.0, u_home[i].w); vec4 R = u_rect[i], S = u_slab[i];
      if (R.y > R.x) { vec2 m = min(q - vec2(R.x, R.z), R.yw - q); own = smoothstep(-0.012, 0.0, min(m.x, m.y)); if (own > 0.0 && u_side[i].w < 0.5) { float yt = u_home[i].y - u_home[i].z * (R.w + u_home[i].w) / u_set[i].y; h.y = 2.0 * yt - h.y - 14.0; own = 0.0; } }
      if (S.w < 0.0 && d.y < 0.0) { float z = (S.w + u_home[i].w) / d.y; own = max(own, smoothstep(-0.03, 0.0, S.x - abs(d.x * z)) * step(S.y * 0.97, z) * step(z, S.z * 1.02)); }
    }
    vec2 e = min(h.xy, u_size[i] - h.xy) / u_size[i]; float in_ = smoothstep(-0.003, 0.003 + 0.10 * (1.0 - k), min(e.x, e.y));
    // (its edges go soft while it is only partly there, so no frame shows)
    col = mix(col, pic(i, clamp(h.xy, vec2(0.5), u_size[i] - 0.5), own * 5.0).rgb * (1.0 - 0.85 * own), k * in_);
  }
  return col;
}
void main() {
  vec2 p = vec2(gl_FragCoord.x * u_px, u_res.y - gl_FragCoord.y * u_px);      // (css px, whatever the screen's own)
  vec3 rd = vec3((p.x - u_cam.x) / u_cam.z, -(p.y - u_cam.y) / u_cam.z, 1.0), ro = u_eye;
  float t; int on_; vec3 col = scene(ro, rd, 0.0, 0.0, t, on_);
  // THE WATER: level whatever the well does
  vec3 P = ro + rd * t; float dn = dot(rd, u_up);
  if (u_wet.x > 0.0 && dn < -1e-4) {
    float tw = -(dot(ro, u_up) + u_well.w) / dn;
    if (tw > 0.0 && tw < t) {
      vec3 w = ro + rd * tw; vec3 ax = normalize(cross(u_up, vec3(0.0, 0.0, 1.0)) + vec3(1e-4, 0.0, 0.0)), az = cross(ax, u_up);
      vec2 s = vec2(dot(w, ax), dot(w, az)) * 9.0; float A = u_wet.y;
      float far = exp(-tw * 0.75);
      vec2 g = A * far * vec2(0.4, 1.0) * vec2(cos(s.x * 2.1 + s.y * 0.7 + u_time * 1.7) + 0.6 * cos(s.x * 3.7 - s.y * 2.9 - u_time * 2.3), 0.8 * cos(s.y * 3.1 + s.x * 0.9 - u_time * 1.9) + 0.5 * cos(s.y * 5.3 - s.x * 1.7 + u_time * 2.9));
      vec3 n = normalize(u_up + ax * g.x + az * g.y); vec3 r = reflect(rd, n); if (dot(r, u_up) < 0.01) r -= u_up * (dot(r, u_up) - 0.01);
      r /= max(0.05, r.z);
      int o2; float t2, fr = 0.10 + 0.62 * pow(1.0 - clamp(-dot(normalize(rd), n), 0.0, 1.0), 2.2);
      vec3 re = scene(w, r, 1.0, tw, t2, o2);
      vec3 wc = re * fr + vec3(0.006, 0.0056, 0.0054);
      col = mix(col, wc, u_wet.x); P = w; on_ = -1;
    }
  }
  col = whole(col, P, on_);
  vec2 e = (p - vec2(u_res.x * 0.5, u_res.y * 0.46)) / vec2(0.62 * max(u_res.x, u_res.y * 0.8), 0.80 * u_res.y);
  float edge = 1.0 - max(u_side[0].y, u_side[1].y);
  col *= 1.0 - 0.45 * smoothstep(0.45, 1.25, length(e)) * edge;
  col = mix(col, 0.55 + 0.45 * (1.0 - exp(-(col - 0.55) / 0.45)), step(0.55, col) * edge);
  col += (h2(gl_FragCoord.xy + 0.37) - 0.5) / 255.0;
  o_c = vec4(max(col, 0.0), 1.0);
}`;export const LEV=.8;export const lens=(W,H)=>Math.max(W,H)*.5;export const highIn=(p,y)=>-p.e-(y-p.vp[1])/p.f*p.D;export function wallPlace(side,W,H,x0,y0,x1,y1,bare=0,wide=1.3,line=null){wide=Math.min(wide,.72*Math.max(40,x1-x0)/Math.max(20,y1-y0));const f=lens(W,H),D=wide*f/Math.max(40,x1-x0),cx=W/2,vy=y0+(y1-y0)*.45,e=LEV-(y1-vy)/f*D;return{side,W,H,vp:[cx,vy],f,e,hz:0,zm:4,D,rect:[(x0-cx)/f*D,(x1-cx)/f*D,-LEV,-e-(y0-vy)/f*D],slab:line?[-e-(line[0]-vy)/f*D,-e-(line[1]-vy)/f*D,1,0]:[0,0,0,0],bare,lit:0}}export function waterPlace(side,W,H,line){return{side,W,H,vp:[W/2,line],f:lens(W,H),e:.62,hz:0,zm:4,D:9,rect:[0,-1,0,0],slab:[0,0,0,0],bare:0,lit:0}}export function tablePlace(side,W,H,far,near,wall,half,top){const f=lens(W,H),cx=W/2,vy=far[0]-far[1]*(near[0]-far[0])/Math.max(1,near[1]-far[1]);const D=half*f/far[1],up=(far[0]-vy)/f*D,zn=up*f/(near[0]-vy),e=-top-up;const r=wall?[(wall[0]-cx)/f*D,(wall[2]-cx)/f*D,top,-e-(wall[1]-vy)/f*D]:[0,-1,0,0];return{side,W,H,vp:[cx,vy],f,e,hz:0,zm:4,D,rect:r,slab:[half,zn,D,top],bare:0,lit:0}}export function tubePlace(W,H,vp,hz,zm){return{side:-STAND/(Math.PI/2),W,H,vp,f:lens(W,H),e:0,hz,zm,D:9,rect:[0,-1,0,0],slab:[0,0,0,0],bare:0,lit:0}}export class WellTurn{static sources=[{vs:VS,fs:FS}];cv;ok=false;g=null;begun=null;p=null;u={};tex=[];size=[[1,1],[1,1],[1,1]];constructor(){this.cv=document.createElement("canvas");this.cv.setAttribute("aria-hidden","true");const g=this.cv.getContext("webgl2",{antialias:false,alpha:false,powerPreference:"high-performance"});if(!g)return;this.g=g;this.begun=begin(g,WellTurn.sources);g.flush();this.ok=true}get lost(){return!this.g||this.g.isContextLost()}get ready(){return this.ok&&!this.lost&&(!!this.p||!!this.begun&&this.begun.done())}make(){if(this.p)return true;const g=this.g;if(!g||!this.begun)return false;try{this.p=this.begun.take(0,this.u);g.bindVertexArray(g.createVertexArray());g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);for(let i=0;i<3;i++){const t=g.createTexture();this.tex.push(t);g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,t);g.texImage2D(g.TEXTURE_2D,0,g.RGBA8,1,1,0,g.RGBA,g.UNSIGNED_BYTE,new Uint8Array([5,5,5,255]));for(const[k,v]of[[g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D,k,v);g.generateMipmap(g.TEXTURE_2D)}return true}catch(e){console.warn("the turn unavailable:",e);this.ok=false;return false}}picture(i,c){const g=this.g;if(!g||!this.make())return;g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,this.tex[i]);g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,false);g.texImage2D(g.TEXTURE_2D,0,g.RGBA8,g.RGBA,g.UNSIGNED_BYTE,c);g.generateMipmap(g.TEXTURE_2D);this.size[i]=[c.width,c.height]}frame(ms,W,H,q,s,places){const g=this.g,u=this.u;if(!g||!this.make())return;const w=Math.round(W*q),h=Math.round(H*q);if(this.cv.width!==w||this.cv.height!==h){this.cv.width=w;this.cv.height=h}g.viewport(0,0,w,h);g.useProgram(this.p);g.uniform2f(u.u_res,W,H);g.uniform1f(u.u_px,1/q);g.uniform1f(u.u_time,ms/1e3%5e3);g.uniform3f(u.u_cam,s.vp[0],s.vp[1],s.f);g.uniform3fv(u.u_eye,s.eye);g.uniform3fv(u.u_up,s.up);g.uniform4f(u.u_well,s.roll,s.zm,s.on,s.lev);g.uniform4f(u.u_wet,s.wet,s.swell,s.reach[0],s.reach[1]);const F=n=>new Float32Array(n);const home=F(12),set=F(12),rect=F(12),slab=F(12),side=F(12),size=F(6),line=F(51);for(let i=0;i<3;i++){const p=places[i];if(!p){size.set([1,1],i*2);continue}home.set([p.vp[0],p.vp[1],p.f,p.e],i*4);set.set([p.side*Math.PI/2,p.D,0,p.hz],i*4);rect.set(p.rect,i*4);slab.set(p.slab,i*4);if(p.line)line.set(p.line.slice(0,17),i*17);const[l,k,a]=s.sides[i]||[0,0,0];side.set([l,k,a,p.bare],i*4);size.set([p.W,p.H],i*2)}g.uniform4fv(u.u_home,home);g.uniform4fv(u.u_set,set);g.uniform4fv(u.u_rect,rect);g.uniform4fv(u.u_slab,slab);g.uniform4fv(u.u_side,side);g.uniform2fv(u.u_size,size);g.uniform1fv(u.u_line,line);for(let i=0;i<3;i++){g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,this.tex[i]);g.uniform1i(u["u_p"+i],i)}g.drawArrays(g.TRIANGLE_STRIP,0,4)}}const S5=(a,b,t)=>{const x=Math.min(1,Math.max(0,(t-a)/(b-a)));return x*x*x*(x*(6*x-15)+10)};const mix=(a,b,k)=>a+(b-a)*k;export function rollAt(t,A,B){const out=S5(0,.42,t),in_=S5(.6,1,t),turn=S5(.12,.84,t),mid=out*(1-in_);const go=(A.side-B.side)*Math.PI/2,from=-A.side*Math.PI/2;const roll=from+go*turn-Math.sign(go)*.03*Math.sin(Math.PI*Math.min(1,t/.17))*(1-turn);const run=Math.sin(Math.PI*Math.min(1,Math.max(0,(t-.12)/.72))),slosh=Math.sign(go)*(-.1*run+.055*Math.sin((t-.7)*22)*S5(.62,.78,t)*(1-S5(.84,1,t)));const mv=[A.W/2,A.H*.44],k=S5(.35,.65,t);const e=mix(mix(A.e,.16,out),B.e,in_),z=mix(mix(A.hz,-.62,out),B.hz,in_);return{vp:[mix(mix(A.vp[0],mv[0],out),B.vp[0],in_),mix(mix(A.vp[1],mv[1],out),B.vp[1],in_)],f:mix(mix(A.f,A.f*.92,out),B.f,in_),eye:[0,-e,z],up:[Math.sin(slosh),Math.cos(slosh),0],roll,zm:mix(A.zm,B.zm,k),on:Math.max(mix(A.lit,1,S5(0,.34,t))*(1-in_),mix(1,B.lit,in_)*S5(.3,.5,t)),lev:LEV,wet:S5(0,.16,t)*(1-S5(.9,1,t)),swell:.012+.05*run,reach:[1+.6*(1-out),1+.6*in_],sides:[[1-S5(.66,.82,t),1-S5(.02,.22,t),1-S5(.76,.87,t)],[mix(1.35,1,in_)*S5(.03,.26,t),S5(.83,.995,t),1],[S5(.05,.28,t)*(1-S5(.56,.73,t)),0,1-S5(.68,.79,t)]]}}export const STAND=.55;export function standAt(t,A,B){const lean=S5(.26,.74,t),out=S5(0,.5,t),up=S5(.26,1,t),an=lean*Math.PI/2;const mv=[A.W/2,A.H*.46],e=mix(A.e,0,S5(0,.62,t)),z=mix(mix(A.hz,-.3,S5(0,.34,t)),B.hz,up);return{vp:[mix(mix(A.vp[0],mv[0],out),B.vp[0],up),mix(mix(A.vp[1],mv[1],out),B.vp[1],up)],f:mix(A.f,B.f,up),eye:[0,-e,z],up:[0,Math.cos(an),Math.sin(an)],roll:-A.side*Math.PI/2+STAND*S5(.1,1,t),zm:mix(A.zm,B.zm,S5(.2,.9,t)),on:mix(A.lit,1,S5(0,.32,t))*mix(1,.16,S5(.6,.86,t)),lev:mix(LEV,1.25,lean),wet:S5(0,.12,t),swell:.012+.07*Math.sin(Math.PI*lean),reach:[1+.6*(1-out),1],sides:[[1,1-S5(.02,.28,t),t<.93?1:0],[1,S5(.72,.985,t),0],[S5(.05,.3,t),0,t<.93?1:0]]}}export function lieAt(t,A,B){const s=rollAt(t,A,B),an=(1-S5(.1,.62,t))*Math.PI/2,x=s.up[0];return{...s,up:[x*Math.cos(an),Math.cos(an),Math.sin(an)],lev:mix(1.25,LEV,S5(.1,.62,t)),swell:s.swell+.04*Math.sin(Math.PI*S5(.1,.8,t))}}export function seenAt(s,p,x,y){const X=(x-p.vp[0])/p.f*p.D,Y=-p.e-(y-p.vp[1])/p.f*p.D,an=s.roll+p.side*Math.PI/2,c=Math.cos(an),n=Math.sin(an);const z=Math.max(.05,p.D+p.hz-s.eye[2]),wx=c*X-n*Y-s.eye[0],wy=n*X+c*Y-s.eye[1];return{x:s.vp[0]+s.f*wx/z,y:s.vp[1]-s.f*wy/z,k:s.f/z/(p.f/p.D),a:-an}}export function shotOf(list,into,W,H,q){const w=Math.round(W*q),h=Math.round(H*q),x=into.getContext("2d");if(into.width!==w||into.height!==h){into.width=w;into.height=h}if(!x)return;x.setTransform(q,0,0,q,0,0);x.globalAlpha=1;x.fillStyle="#050505";x.fillRect(0,0,W,H);for(const c of list){if(c.width<2||c.height<2)continue;const r=c.getBoundingClientRect();if(r.width<2||r.height<2)continue;let o=1;for(let e=c;e&&o>.01;e=e.parentElement){const s=getComputedStyle(e);o=s.visibility==="hidden"||s.display==="none"?0:o*Number(s.opacity);if(e===document.body)break}if(o<=.01)continue;x.globalAlpha=o;const clip=/^inset\(([\d.]+)px/.exec(c.style.clipPath);if(clip){const k=Number(clip[1]);x.save();x.beginPath();x.rect(r.left,r.top+k,r.width,r.height-k);x.clip()}try{x.drawImage(c,r.left,r.top,r.width,r.height)}catch{}if(clip)x.restore()}x.globalAlpha=1}export function runTurn(st,a){const W=innerWidth,H=innerHeight,q=Math.min(devicePixelRatio||1,2),cv=st.cv,live=document.createElement("canvas");cv.style.cssText="position:fixed;left:0;top:0;width:100vw;height:100vh;z-index:43;cursor:pointer;background:#050505";let t=0,last=performance.now(),fast=1,dead=false,told=false,B=null,gone=-1;const time=now=>{t+=Math.max(0,Math.min(now-last,50))*fast;last=Math.max(last,now);if(a.hold)t=Math.min(t,a.hold*a.ms);return t};const key=e=>{if(told||e.ctrlKey||e.metaKey||e.altKey||e.key==="Tab")return;e.preventDefault();e.stopImmediatePropagation();if(!e.repeat&&t>120)fast=5};const press=e=>{if(told)return;e.preventDefault();e.stopPropagation();if(t>120)fast=5};const stop=()=>{if(dead)return;dead=true;document.removeEventListener("keydown",key,true);document.removeEventListener("pointerdown",press,true);cv.remove();cv.width=cv.height=1;cv.style.opacity=""};const later=fn=>{const c=new MessageChannel;c.port1.onmessage=()=>{c.port1.close();requestAnimationFrame(fn)};c.port2.postMessage(0)};const state=u=>(a.kind==="roll"?rollAt:a.kind==="stand"?standAt:lieAt)(u,a.from,B||{...a.from,side:a.side,rect:[0,-1,0,0],slab:[0,0,0,0]});const draw=(now,u)=>{const A=a.from,s=state(u);if(a.blind){s.sides[1][1]=0;s.wet=Math.min(1,u*8)}st.frame(now,W,H,q,s,[A,B,a.past?a.past.place:null])};const step=now=>{if(dead)return;if(!a.here()||st.lost||innerWidth!==W||innerHeight!==H){stop();return}time(now);const u=Math.min(1,t/a.ms);if(u>.03&&!told){const p=a.to();if(!p){stop();return}B={...p,lit:a.lit??p.lit};if(!a.still){shotOf(a.live(),live,W,H,u>.72?q:1);st.picture(1,live)}}draw(now,u);if(u>=1&&!told){told=true;gone=t;document.removeEventListener("keydown",key,true);document.removeEventListener("pointerdown",press,true);cv.style.pointerEvents="none";if(B&&a.done){const c=document.createElement("canvas");shotOf([],c,W,H,1);const x=c.getContext("2d");if(x){x.setTransform(1,0,0,1,0,0);x.drawImage(live,0,0,c.width,c.height)}a.done(c,B)}}if(told){const k=Math.min(1,(t-gone)/Math.max(1,a.out??180));cv.style.opacity=(1-k*k*(3-2*k)).toFixed(3);if(k>=1){stop();return}}later(step)};st.picture(0,a.pic);if(a.still)st.picture(1,a.still);if(a.past)st.picture(2,a.past.pic);document.body.appendChild(cv);document.addEventListener("keydown",key,true);document.addEventListener("pointerdown",press,true);draw(last,0);later(step);return{T:a.ms,time,over:()=>dead||told,stop,at:(x,y)=>seenAt(state(Math.min(1,t/a.ms)),a.from,x,y),bare:pic=>{if(!dead)st.picture(0,pic)}}}
