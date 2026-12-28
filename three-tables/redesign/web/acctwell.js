import{begin}from"./linkahead.js";import{HALL_FN}from"./tablehall.js";export const PIT={R:470,LW:40,HH:68,RIM:40,POOL:80,NW:25,TS:17,TH:5,EYE:1120,LEAN:.52};export function pitCam(u,lens){const e=Math.max(0,Math.min(1,u)),a1=Math.atan2(1,PIT.LEAN),a=.235+(a1-.235)*e,d1=PIT.EYE*Math.hypot(1,PIT.LEAN),d=860+(d1-860)*e;const eye=[0,Math.sin(a)*d,-Math.cos(a)*d],ty=-120*(1-e),tz=-60*(1-e);const n=Math.hypot(ty-eye[1],tz-eye[2]),fwd=[0,(ty-eye[1])/n,(tz-eye[2])/n];return{eye,fwd,up:[0,fwd[2],-fwd[1]],lens}}export function pitAt(c,x,y,z){const v=[x-c.eye[0],y-c.eye[1],z-c.eye[2]];const d=v[1]*c.fwd[1]+v[2]*c.fwd[2],w=v[1]*c.up[1]+v[2]*c.up[2];return[c.lens[0]+c.lens[2]*v[0]/d,c.lens[1]-c.lens[2]*w/d,d]}export function pitFrom(c,px,py,d){const a=(px-c.lens[0])/c.lens[2]*d,b=(c.lens[1]-py)/c.lens[2]*d;return[c.eye[0]+a,c.eye[1]+c.fwd[1]*d+c.up[1]*b,c.eye[2]+c.fwd[2]*d+c.up[2]*b]}export function pitLens(cx,cy,rad){const c=pitCam(1,[0,0,1]),R=PIT.R+PIT.RIM;const f=rad/pitAt(c,R,0,0)[0];const n=pitAt(c,0,0,R)[1]*f,s=pitAt(c,0,0,-R)[1]*f;return[cx,cy-(n+s)/2,f]}export function pitTall(){const c=pitCam(1,[0,0,1]),R=PIT.R+PIT.RIM;return(pitAt(c,0,0,-R)[1]-pitAt(c,0,0,R)[1])/2/pitAt(c,R,0,0)[0]}export const pitMid=i=>[.75,.25,1.25,1.75][i]*Math.PI;const level=n=>n>=8?0:-PIT.HH*(8-n);export function pitSeat(i,n,k,m){const{R,LW,RIM,TS,TH}=PIT,mid=pitMid(i),h=Math.abs(Math.sin((i*7.3+n*3.1+k*12.7)*43.76))%1;let r=0,off=0,lay=0,turn=(h-.5)*.12;if(n<=0){lay=Math.floor(k/7);const j=k-lay*7,rest=Math.min(7,m-lay*7),inner=j>=4,c=inner?rest-4:Math.min(4,rest),q=inner?j-4:j;r=inner?105:144;off=(q-(c-1)/2)*(inner?.45:.32)+lay*.12;if(lay){r-=15;turn+=.4}}else{r=n>=8?R+RIM+30+41*Math.min(2,n-8):R-LW*(7.5-n);const step=41/(r-TS),cap=Math.max(1,Math.floor((Math.PI/2-2*Math.asin((PIT.NW+8)/r))/step));lay=Math.floor(k/cap);const c=Math.min(cap,m-lay*cap);off=(k-lay*cap-(c-1)/2)*step+lay*.05;if(n>=8)turn=(h-.5)*.5}const a=mid+off,g=level(Math.max(0,n));return{x:Math.cos(a)*r,y:g+TH+lay*TH*2.1,z:Math.sin(a)*r,r:a+turn,fam:i,o:h>.5?1:0,hot:n>=8?1:0,g,a:1,s:1}}export function pitClimb(seat,n,v){const{R,LW,HH,TH,RIM}=PIT,u=Math.max(0,Math.min(n,v));if(u>=n)return seat;const a=Math.atan2(seat.z,seat.x),rs=Math.hypot(seat.x,seat.z);const at=k2=>k2>=n?rs:k2<=0?125:k2===8?R+RIM/2:R-LW*(7.5-k2);const k=Math.floor(u),f=u-k,e=f*f*(3-2*f),y0=level(k),y1=level(k+1);const r=at(k)+(at(k+1)-at(k))*e,y=y0+(y1-y0)*Math.min(1,e*1.5)+Math.sin(Math.PI*f)*HH*.42;return{...seat,x:Math.cos(a)*r,z:Math.sin(a)*r,y:y+TH,g:e>.5?y1:y0,hot:seat.hot&&u>=7.5?1:0}}const VS="#version 300 es\nlayout(location=0) in vec2 q;void main(){gl_Position=vec4(q,0.,1.);}";const HEAD=`#version 300 es
precision highp float; precision highp int;
uniform vec2 u_res; uniform vec3 u_eye, u_fwd, u_up, u_lens;
uniform float u_kept;
out vec4 o_;
const vec3 BONE = vec3(1.0, 0.965, 0.905), ACC = vec3(0.902, 0.302, 0.161), LAMP = vec3(1.0, 0.90, 0.74), COOL = vec3(1.0, 0.985, 0.955);
const float R0 = ${PIT.R.toFixed(2)}, LW = ${PIT.LW.toFixed(2)}, HH = ${PIT.HH.toFixed(2)}, RIM = ${PIT.RIM.toFixed(2)}, POOL = ${PIT.POOL.toFixed(2)}, NW = ${PIT.NW.toFixed(2)};
float h21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }
vec3 tone(vec3 c) { c = max(c, 0.0); c /= 1.0 + 0.42 * max(c.r, max(c.g, c.b)); return pow(c, vec3(0.86)); }
vec3 ray(vec2 px) { return u_fwd * u_lens.z + vec3(px.x - u_lens.x, 0.0, 0.0) + u_up * (u_lens.y - px.y); }
`;const PIT_FS=HEAD+`uniform vec4 u_best, u_top, u_way; uniform int u_n, u_k;
`+HALL_FN.slice(HALL_FN.indexOf("float blocks("),HALL_FN.indexOf("// the nearest thing so far"))+`
const vec3 L = vec3(-0.120, 0.957, -0.262);
// the light over the pit: what the rings above let through to a place, soft with the distance it fell
float open_(vec3 p, int k) {
  float s = 1.0;
  for (int j = 0; j < u_k; j++) { if (j >= k) break; float t = (-float(j) * HH - p.y) / L.y; s = min(s, smoothstep(-1.2, 1.4 + 0.07 * t, R0 - LW * float(j) - length(p.xz + L.xz * t))); }
  return s;
}
// a stair cut down through the rings at a joint of the quarters: is the place p over it, and does the ray come down on it (3) or on its
// side (4)? A ray too flat to meet the near one passes over it and on
int stair(vec3 o, vec3 d, inout float t, inout vec3 p) {
  vec2 q = abs(p.xz); bool ns = q.x < q.y; float a = R0 - max(q.x, q.y);
  if (min(q.x, q.y) >= NW || a <= -LW || a >= 7.0 * LW + 4.0) return 0;
  vec2 e = ns ? vec2(0.0, sign(p.z)) : vec2(sign(p.x), 0.0);
  float lo = dot(o.xz, e), ld = dot(d.xz, e), xo = ns ? o.x : o.z, xd = ns ? d.x : d.z, dn = d.y - ld * HH / LW;
  float ts = dn < -1e-3 ? -(o.y + ((R0 - lo) / LW + 1.0) * HH) / dn : 1e9, tw = abs(xd) < 1e-5 ? 1e9 : ((xd > 0.0 ? NW : -NW) - xo) / xd;
  if (tw > t && tw < ts) { vec3 w = o + d * tw; float b = R0 - dot(w.xz, e), f = floor(b / LW); if (b > -LW && b < 7.0 * LW && w.y < -(f + 1.0) * HH) { t = tw; p = w; return 4; } }
  if (ts > 1e8) return -1;
  vec3 w = o + d * max(ts, t); if (R0 - dot(w.xz, e) > 7.0 * LW + 6.0) return -1;
  t = max(ts, t); p = w; return 3;
}
vec3 pit(vec2 px) {
  vec3 o = u_eye, d = ray(px);
  if (d.y > -1e-3) return vec3(0.0);
  float t = 0.0, r = 0.0, lev = 8.0; int id = -1, k = 0, k0 = o.y > 0.0 ? 0 : int(floor(-o.y / HH)); vec3 p = o;
  if (o.y > 0.0) { t = -o.y / d.y; p = o + d * t; r = length(p.xz); if (r >= R0) { int s = stair(o, d, t, p); id = s > 0 ? s : s < 0 ? -1 : 0; } }
  if (id < 0) for (int i = 0; i < u_k; i++) {
    if (i < k0) continue;
    float Rk = R0 - LW * float(i); k = i;
    t = (-float(i + 1) * HH - o.y) / d.y; p = o + d * t; r = length(p.xz);
    if (r > Rk) { float a = dot(d.xz, d.xz), b = dot(o.xz, d.xz), c = dot(o.xz, o.xz) - Rk * Rk; t = (-b + sqrt(max(b * b - a * c, 0.0))) / a; p = o + d * t; r = Rk; id = 1; lev = 8.0 - float(i); int s = stair(o, d, t, p); if (s > 0) id = s; break; }
    if (i == 7) { id = 2; lev = 0.0; break; }
    if (r > Rk - LW) { int s = stair(o, d, t, p); if (s < 0) continue; id = s > 0 ? s : 2; lev = 7.0 - float(i); break; }
  }
  if (id > 2) r = length(p.xz);
  vec2 ap = abs(p.xz); bool ns = ap.x < ap.y; float ac = min(ap.x, ap.y); vec2 e = ns ? vec2(0.0, sign(p.z)) : vec2(sign(p.x), 0.0);
  float th = atan(p.z, p.x), al = 0.13, sh = 1.0, ao = 1.0; vec3 n = vec3(0.0, 1.0, 0.0), add = vec3(0.0);
  vec4 qv = p.z > 0.0 ? (p.x < 0.0 ? vec4(1, 0, 0, 0) : vec4(0, 1, 0, 0)) : (p.x < 0.0 ? vec4(0, 0, 1, 0) : vec4(0, 0, 0, 1));
  float best = dot(qv, u_best), top = dot(qv, u_top), on = clamp(best - lev + 1.0, 0.0, 1.0) * step(0.5, lev);
  // (the rings a climb went up are lit along its way out, less to the sides; the deeper the ring, the less light there is)
  float side = abs(atan(sin(th - dot(qv, u_way)), cos(th - dot(qv, u_way)))), glow = 0.34 + 0.80 * exp(-side * side / 0.16);
  float lit = mix(0.10 + 0.0045 * lev, mix(0.24, 0.92, smoothstep(1.0, 8.0, lev)) * glow, on);
  if (id == 0) {
    if (r < R0 + RIM) {
      float jn = min(fract(th * 48.0 / 6.28319), 1.0 - fract(th * 48.0 / 6.28319)) * 6.28319 * r / 48.0;
      al = 0.165 * (1.0 - 0.40 * (1.0 - smoothstep(0.6, 2.0, jn))); al += 0.16 * (1.0 - smoothstep(1.0, 3.0, R0 + RIM - r));
      add += ACC * 0.95 * top * (1.0 - smoothstep(3.0, 4.2, r - R0)) * step(NW + 3.0, ac);
      add += BONE * 0.10 * (1.0 - smoothstep(0.8, 2.4, r - R0)) * (1.0 - top);
    } else {
      al = 0.105 * (1.0 - 0.30 * blocks(p.xz, vec2(190.0, 190.0), 1.5)) * (0.16 + 0.95 * smoothstep(1150.0, 500.0, r)) * smoothstep(2600.0, 1100.0, t * length(d));
      ao = 0.45 + 0.55 * smoothstep(0.0, 26.0, r - R0 - RIM);
    }
  } else if (id == 1) {
    n = vec3(-p.xz / r, 0.0).xzy; float v = clamp((-p.y - float(k) * HH) / HH, 0.0, 1.0);
    float jn = min(fract(th * 32.0 / 6.28319 + 0.5), 1.0 - fract(th * 32.0 / 6.28319 + 0.5)) * 6.28319 * r / 32.0;
    al = lit * 0.80 * (1.0 - 0.30 * (1.0 - smoothstep(0.8, 2.2, jn))); ao = 0.42 + 0.58 * smoothstep(1.0, 0.25, v); sh = open_(p, k);
  } else if (id == 2) {
    float in_ = R0 - LW * float(k) - r, ed = r - (R0 - LW * float(k + 1)), jn = min(fract(th * 32.0 / 6.28319 + 0.5), 1.0 - fract(th * 32.0 / 6.28319 + 0.5)) * 6.28319 * r / 32.0;
    al = lev < 0.5 ? 0.125 : lit * (1.0 - 0.42 * (1.0 - smoothstep(0.7, 2.0, jn))); ao = 0.38 + 0.62 * smoothstep(0.0, LW * 0.72, in_); sh = open_(p, k + 1);
    if (lev > 0.5) add += BONE * mix(0.045, 0.50 * glow, on) * (1.0 - smoothstep(0.7, 2.2, abs(ed - 2.8)));
    if (lev < 0.5) {
      if (ac < NW) { float q = smoothstep(6.0, 40.0, in_); ao = mix(0.85, ao, q); sh = mix(1.0, sh, q); }   // (a stair's foot lies open)
      float w = r - POOL;
      if (w < 0.0) {
        float m = 1.0 - smoothstep(-12.0, -2.0, w);
        return tone(mix(vec3(0.0045), BONE * (0.10 + 1.02 * u_kept), m * smoothstep(0.0, 0.12, u_kept)) + vec3(0.030) * (1.0 - smoothstep(0.0, 3.0, abs(w + 2.0))));
      }
      al += 0.20 * (1.0 - smoothstep(4.0, 6.0, w)); ao *= 0.6 + 0.4 * smoothstep(0.0, 3.0, abs(w - 6.0));
    }
  } else {
    float a = (R0 - dot(p.xz, e)) / LW * 4.0, f = fract(a); vec2 g = p.xz;
    // (it lies below the rings it cuts: the side the light comes over throws its shade across the treads, longer the deeper they are)
    float deep = (fract(a * 0.25) + 0.12) * HH; sh = 0.12 + 0.88 * smoothstep(-2.0, 3.5, (ns ? p.x : p.z) + NW - deep * (ns ? 0.125 : 0.27));
    if (id == 3) { al = 0.235; ao = (0.30 + 0.70 * smoothstep(0.0, 0.60, f)) * (0.45 + 0.55 * smoothstep(0.0, 8.0, NW - ac)); add += BONE * 0.10 * smoothstep(0.80, 0.94, f); }
    else { al = 0.20; n = ns ? vec3(-sign(p.x), 0.0, 0.0) : vec3(0.0, 0.0, -sign(p.z)); ao = 0.72; sh = 1.0; }
  }
  float spot = smoothstep(980.0, 140.0, length(p.xz - vec2(-70.0, 40.0)));
  vec3 c = COOL * (2.1 * spot + 0.13) * max(dot(n, L), 0.0) * sh + vec3(0.95, 0.97, 1.0) * 0.115 * (0.5 + 0.5 * n.y) * (1.0 - 0.055 * (8.0 - lev));
  // the water gives back the light it holds
  vec3 v = vec3(0.0, -8.0 * HH + 55.0, 0.0) - p; float g = length(v);
  c += LAMP * u_kept * 1.15 * (max(dot(n, v / g), 0.0) * 0.75 + 0.25) * exp(-g / 74.0);
  float nse = 0.86 + 0.18 * vn(p.xz * 0.035 + p.y * 0.02) + 0.10 * vn(p.xz * 0.23 + p.y * 0.1);
  return tone(c * al * nse * ao + add * (0.55 + 0.45 * sh));
}
void main() {
  vec2 px = vec2(gl_FragCoord.x, u_res.y - gl_FragCoord.y); vec3 c = vec3(0.0);
  for (int i = 0; i < u_n; i++) c += pit(px + (u_n < 2 ? vec2(0.0) : vec2(fract(float(i) * 0.7549 + 0.25), fract(float(i) * 0.5698 + 0.25)) - 0.5));
  o_ = vec4(c / float(u_n), 1.0);
}`;const LIVE_FS=HEAD+`uniform sampler2D u_pit; uniform float u_time, u_on;
void main() {
  vec2 px = vec2(gl_FragCoord.x, u_res.y - gl_FragCoord.y); vec3 c = texelFetch(u_pit, ivec2(gl_FragCoord.xy), 0).rgb, d = ray(px);
  if (d.y < -1e-3) {
    vec3 p = u_eye + d * ((-8.0 * HH - u_eye.y) / d.y); float r = length(p.xz);
    if (r < POOL - 3.0) {
      vec2 q = p.xz * 0.045; float a = vn(q + vec2(u_time * 0.16, -u_time * 0.11)), b = vn(q * 1.9 + vec2(-u_time * 0.21, u_time * 0.13) + 7.0);
      c = c * (0.965 + 0.035 * (a + b)) + BONE * 0.007 * a;
    } else c *= 1.0 + 0.05 * u_kept * exp(-(r - POOL) / 60.0) * sin(u_time * 0.9 + p.x * 0.03 + p.z * 0.02);
  }
  o_ = vec4(max(mix(vec3(0.0196, 0.0196, 0.0196), c, u_on) + (h21(gl_FragCoord.xy + 0.5) - 0.5) / 170.0, 0.0), 1.0);
}`;const TILE_VS=`#version 300 es
precision highp float;
layout(location=1) in vec4 i_p; layout(location=2) in vec4 i_k; layout(location=3) in vec3 i_g;   // place + turn; whose, which way, hot, shown; ground, size, -
uniform vec2 u_res; uniform vec3 u_eye, u_fwd, u_up, u_lens; uniform int u_flat;
out vec3 v_q; flat out vec4 v_k; flat out vec3 v_n; out float v_h; flat out float v_d; out vec3 v_p;
const vec2 C[6] = vec2[6](vec2(-1, -1), vec2(1, -1), vec2(1, 1), vec2(-1, -1), vec2(1, 1), vec2(-1, 1));
void main() {
  int f = gl_VertexID / 6; vec2 c = C[gl_VertexID % 6]; vec3 q, n; float S = ${PIT.TS.toFixed(2)} * i_g.y, H = ${PIT.TH.toFixed(2)} * i_g.y;
  if (u_flat > 0) { float w = u_flat > 1 ? 96.0 : ${PIT.TS.toFixed(2)} + 9.0 + 0.30 * max(i_p.y - i_g.x, 0.0); q = vec3(c.x * w, 0.0, c.y * w); n = vec3(0.0, 1.0, 0.0); v_q = vec3(c, w); }
  else {
    if (f == 0) { q = vec3(c.x, 1.0, c.y); n = vec3(0, 1, 0); } else if (f == 1) { q = vec3(1.0, c.y, c.x); n = vec3(1, 0, 0); } else if (f == 2) { q = vec3(-1.0, c.y, c.x); n = vec3(-1, 0, 0); }
    else if (f == 3) { q = vec3(c.x, c.y, 1.0); n = vec3(0, 0, 1); } else { q = vec3(c.x, c.y, -1.0); n = vec3(0, 0, -1); }
    v_q = q; q *= vec3(S, H, S);
  }
  if (u_flat > 1) v_h = i_g.z;
  v_d = clamp(-i_p.y / (8.0 * ${PIT.HH.toFixed(2)}), 0.0, 1.0);
  float a = i_p.w, s = sin(a), k = cos(a); mat2 M = mat2(k, s, -s, k);
  q.xz = M * q.xz; n.xz = M * n.xz; v_n = n; v_k = i_k; if (u_flat < 2) v_h = max(i_p.y - i_g.x - H, 0.0);
  vec3 p = q + (u_flat > 0 ? vec3(i_p.x, i_g.x + 0.6, i_p.z) + vec3(0.125, 0.0, 0.274) * (v_h + 10.0) * (u_flat > 1 ? 0.0 : 1.0) : i_p.xyz);
  v_p = p; vec3 v = p - u_eye; float z = dot(v, u_fwd), x = u_lens.x * z + u_lens.z * v.x, y = u_lens.y * z - u_lens.z * dot(v, u_up);
  gl_Position = vec4(x / u_res.x * 2.0 - z, z - y / u_res.y * 2.0, (z - 20.0) / 2400.0 * 2.0 * z - z, z);
}`;const TILE_FS=HEAD+`in vec3 v_q; flat in vec4 v_k; flat in vec3 v_n; in float v_h; flat in float v_d; in vec3 v_p; uniform int u_flat; uniform float u_on;
`+HALL_FN.slice(0,HALL_FN.indexOf("float blocks("))+`
void main() {
  // the near edges stand before what lies under them: a tile is seen only through the rings' openings above it
  if (v_p.y < -1.5) { vec3 E = u_eye - v_p; for (int j = 0; j < 8; j++) { float t = (-float(j) * HH - v_p.y) / E.y; if (t < 0.001) break; if (length(v_p.xz + E.xz * t) > R0 - LW * float(j) + 0.8) discard; } }
  if (u_flat > 1) { float r = length(v_q.xy); if (v_k.z < 0.5) discard; float g = pow(max(1.0 - r, 0.0), 2.2) * 0.42 * v_h * u_on * v_k.w; o_ = vec4(ACC * g, g * 0.4); return; }
  if (u_flat > 0) { vec2 q = abs(v_q.xy) * v_q.z - ${PIT.TS.toFixed(2)}; float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0), w = 5.0 + 0.30 * v_h; o_ = vec4(0.0, 0.0, 0.0, (1.0 - smoothstep(-w * 0.5, w, d)) * 0.80 / (1.0 + 0.030 * v_h) * u_on * v_k.w); return; }
  vec3 L = vec3(-0.120, 0.957, -0.262), c; float ndl = max(dot(v_n, L), 0.0), top = step(0.5, v_n.y), hot = v_k.z;
  vec2 u = v_q.xz * 0.5 + 0.5; float d = mot(u, v_k.y, v_k.x), w = max(fwidth(d) * 0.7, 0.012), ln = (1.0 - smoothstep(0.066 - w, 0.066 + w, d)) * top;
  float e = max(abs(v_q.x), abs(v_q.z)), rim = smoothstep(0.90, 0.985, e) * top;
  vec3 cold = BONE * (0.42 + 1.45 * ndl) * mix(0.42, 1.0, top), warm = ACC * (0.62 + 1.55 * ndl) * mix(0.55, 1.0, top);
  c = mix(cold, warm, hot); c *= 1.0 - mix(0.90, 0.62, hot) * ln; c *= 1.0 - 0.20 * rim; c *= mix(1.0, 0.74, smoothstep(0.62, 1.0, v_d));
  o_ = vec4(mix(vec3(0.0196), tone(c), u_on), 1.0) * v_k.w;
}`;export class AcctWell{static sources=[{vs:VS,fs:PIT_FS},{vs:VS,fs:LIVE_FS},{vs:TILE_VS,fs:TILE_FS}];cv;ok=false;g;p=[];u=[{},{},{}];quad=null;solids=null;buf=null;tex=null;fb=null;size="";key="";moved=0;begun=null;constructor(later=false){this.cv=document.createElement("canvas");this.g=this.cv.getContext("webgl2",{antialias:true,alpha:false,premultipliedAlpha:true});if(this.g)this.begun=begin(this.g,AcctWell.sources);if(!later)this.finish(true)}finish(wait=false){const g=this.g,b=this.begun;if(!g||!b)return true;if(!wait&&!b.can)return true;if(!wait&&!b.done())return false;this.begun=null;try{for(let k=0;k<3;k++)this.p.push(b.take(k,this.u[k]));this.quad=g.createVertexArray();g.bindVertexArray(this.quad);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);this.solids=g.createVertexArray();g.bindVertexArray(this.solids);this.buf=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,this.buf);for(const[i,n,at]of[[1,4,0],[2,4,16],[3,3,32]]){g.enableVertexAttribArray(i);g.vertexAttribPointer(i,n,g.FLOAT,false,44,at);g.vertexAttribDivisor(i,1)}g.bindVertexArray(null);this.tex=g.createTexture();g.bindTexture(g.TEXTURE_2D,this.tex);for(const[a,v]of[[g.TEXTURE_MIN_FILTER,g.NEAREST],[g.TEXTURE_MAG_FILTER,g.NEAREST],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D,a,v);this.fb=g.createFramebuffer();this.ok=true}catch(e){console.warn("the account's well is unavailable:",e)}return true}get lost(){return!this.g||this.g.isContextLost()}frame(sec,v){const g=this.g;if(!g||!this.ok||v.W<8||v.H<8)return;if(this.cv.width!==v.W||this.cv.height!==v.H){this.cv.width=v.W;this.cv.height=v.H}const size=v.W+" "+v.H,now=performance.now();g.disable(g.BLEND);g.disable(g.DEPTH_TEST);g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,this.tex);if(this.size!==size){this.size=size;this.key="";g.texImage2D(g.TEXTURE_2D,0,g.RGBA8,v.W,v.H,0,g.RGBA,g.UNSIGNED_BYTE,null)}g.viewport(0,0,v.W,v.H);const c=v.cam,use=k=>{const u2=this.u[k];g.useProgram(this.p[k]);g.uniform2f(u2.u_res,v.W,v.H);g.uniform3fv(u2.u_eye,c.eye);g.uniform3fv(u2.u_fwd,c.fwd);g.uniform3fv(u2.u_up,c.up);g.uniform3fv(u2.u_lens,c.lens);if(u2.u_kept)g.uniform1f(u2.u_kept,v.kept);if(u2.u_on)g.uniform1f(u2.u_on,v.on);return u2};const key=size+[...c.eye,...c.fwd,...c.lens,...v.best,...v.top,...v.way,v.kept].map(x=>x.toFixed(3)).join(" "),move=key!==this.key;if(move||this.moved>0&&now-this.moved>110){this.key=key;this.moved=move?now:0;g.bindTexture(g.TEXTURE_2D,null);g.bindFramebuffer(g.FRAMEBUFFER,this.fb);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,this.tex,0);const u2=use(0);g.uniform4fv(u2.u_best,v.best);g.uniform4fv(u2.u_top,v.top);g.uniform4fv(u2.u_way,v.way);g.uniform1i(u2.u_n,move?2:8);g.uniform1i(u2.u_k,8);g.bindVertexArray(this.quad);g.drawArrays(g.TRIANGLE_STRIP,0,4);g.bindFramebuffer(g.FRAMEBUFFER,null);g.bindTexture(g.TEXTURE_2D,this.tex)}const u=use(1);g.uniform1i(u.u_pit,0);g.uniform1f(u.u_time,sec%3600);g.bindVertexArray(this.quad);g.drawArrays(g.TRIANGLE_STRIP,0,4);const n=v.tiles.length;if(n){const a=new Float32Array(n*11);const lit=[0,1,2,3].map(f=>1/Math.pow(Math.max(1,v.tiles.filter(t=>t.hot&&t.fam===f).length),.8));v.tiles.forEach((t,i)=>a.set([t.x,t.y,t.z,t.r,t.fam,t.o,t.hot,t.a,t.g,t.s,lit[t.fam]],i*11));g.bindVertexArray(this.solids);g.bindBuffer(g.ARRAY_BUFFER,this.buf);g.bufferData(g.ARRAY_BUFFER,a,g.DYNAMIC_DRAW);const w=use(2);g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);for(const flat of[2,1]){g.uniform1i(w.u_flat,flat);g.drawArraysInstanced(g.TRIANGLES,0,6,n)}g.enable(g.DEPTH_TEST);g.depthFunc(g.LEQUAL);g.clear(g.DEPTH_BUFFER_BIT);g.uniform1i(w.u_flat,0);g.drawArraysInstanced(g.TRIANGLES,0,30,n);g.disable(g.DEPTH_TEST);g.disable(g.BLEND)}g.bindVertexArray(null)}rest(){const g=this.g;this.size="";this.key="";this.cv.width=this.cv.height=1;if(g&&this.tex){g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,this.tex);g.texImage2D(g.TEXTURE_2D,0,g.RGBA8,1,1,0,g.RGBA,g.UNSIGNED_BYTE,null)}this.cv.remove()}}
