import{begin}from"./linkahead.js";import{HALL_COMMON,HALL_FN}from"./tablehall.js";const TILEWORK=1;const asked=typeof location==="undefined"?null:new URLSearchParams(location.search);export const TILEWORK_ON=TILEWORK===1?!asked||asked.get("tilework")!=="0":!!asked&&asked.get("tilework")==="1";const TILELIT=1;export const TILELIT_ON=TILEWORK_ON&&(TILELIT===1?!asked||asked.get("tilelit")!=="0":!!asked&&asked.get("tilelit")==="1");const COINCHAIN=1;export const COINCHAIN_ON=TILEWORK_ON&&(COINCHAIN===1?!asked||asked.get("coinchain")!=="0":!!asked&&asked.get("coinchain")==="1");export const panelsFor=zFar=>zFar<3?{x:19.2,w:310.5,d0:846,d1:984,r0:1034,r1:1156}:{x:19.2,w:310.5,d0:930,d1:1110,r0:1200,r1:1356};export const LANE=348.88,HALF=697.76;export const cellOf=(zone,kind,index,far=0)=>zone*22+(kind==="pattern"?index:10+index*2+far);export const CELL={wantW:0,wantB:1,white:2,black:3,room:4,bare:5,hollow:6};const PANEL_FN=HALL_FN.slice(0,HALL_FN.indexOf("float blocks("))+`
uniform vec4 u_c[88];                      // a cell: what it is, which way its cut runs, how far it stands over its seat, its water (0..1, over 1 a wave going through)
uniform vec4 u_pan, u_pan2;                // the panels: x, width, door near, door far; room near, room far, how far the highest tile stands out
const float LW = 0.058;
float gl, gi, ge, gp; vec2 gu, gs;
/** where a place is: its lane, its cell, the place in it, how far to the cell's edge and to the panel's (negative = outside) */
bool cell(vec2 p) {
  gl = clamp(floor((p.x + 697.76) / 348.88), 0.0, 3.0); float x = p.x + 697.76 - 348.88 * gl - u_pan.x; bool rm = p.y > (u_pan.w + u_pan2.x) * 0.5; float a = rm ? u_pan2.x : u_pan.z, b = rm ? u_pan2.y : u_pan.w;
  gp = min(min(x, u_pan.y - x), min(p.y - a, b - p.y)); if (gp < 0.0) { gi = -1.0; return false; }
  float n = rm ? 6.0 : 5.0; gs = vec2(u_pan.y / n, (b - a) * 0.5); vec2 c = vec2(x, p.y - a) / gs, i = min(floor(c), vec2(n - 1.0, 1.0)); gu = c - i;
  gi = gl * 22.0 + (rm ? 10.0 + i.x * 2.0 + i.y : i.y * 5.0 + i.x); vec2 e = min(gu, 1.0 - gu) * gs; ge = min(e.x, e.y); return true;
}
float cutAt(vec4 c) { ${COINCHAIN_ON?"vec2 q = clamp((gu - 0.5) * (gl > 1.5 && gl < 2.5 ? 1.30 : 1.20) + 0.5, 0.0, 1.0); return mot(vec2(q.x, 1.0 - q.y), c.y, gl);":"return mot(vec2(gu.x, 1.0 - gu.y), c.y, gl);"} }
float dotAt() { return length((gu - 0.5) * gs * vec2(1.0, 0.72)); }
`;const VS="#version 300 es\nlayout(location=0) in vec2 q;void main(){gl_Position=vec4(q,0.,1.);}";const RELIEF_FS=HALL_COMMON+PANEL_FN+`
uniform int u_n; uniform vec2 u_off;
layout(location=0) out vec4 o_a; layout(location=1) out vec4 o_b;
float stone(vec2 q) { return 0.19 * (0.86 + 0.20 * vn(q * 0.011) + 0.16 * vn(q * 0.05 + 9.0) + 0.10 * vn(q * vec2(0.35, 0.22))); }
float marble(vec2 q) { float a = abs(vn(q * 0.045 + vec2(vn(q * 0.02) * 3.0)) - 0.5) * 2.0, b = abs(vn(q * 0.11 + 20.0) - 0.5) * 2.0; return 1.0 - 0.26 * pow(1.0 - a, 7.0) - 0.10 * pow(1.0 - b, 6.0); }
float H(vec2 p) {
${COINCHAIN_ON?`  if (!cell(p)) { float q = -gp; return q < 6.6 ? 9.0 - 2.2 * smoothstep(5.2, 6.6, q) + 1.1 * (1.0 - smoothstep(0.7, 1.7, abs(q - 3.4))) : 0.0; }
  vec4 c = u_c[int(gi)]; float rib = mix(8.4, 2.6, smoothstep(2.0, 2.8, ge));
  if (c.x > 1.5 && c.x < 3.5) return ge < 3.8 ? rib : (ge < 4.4 ? mix(2.6, 11.6, smoothstep(3.8, 4.4, ge)) : 11.6 + 2.0 * smoothstep(4.4, 6.0, ge)) - 2.6 * (1.0 - smoothstep(LW * 0.45, LW * 1.05, cutAt(c))) * smoothstep(5.6, 7.0, ge) + c.z;
  if (c.x > 4.5) return rib;
  { float r = dotAt(); return c.x > 0.5 && c.x < 1.5 ? rib - 1.8 * (1.0 - smoothstep(8.0, 9.2, r)) : rib + 1.6 * (1.0 - smoothstep(8.0, 9.4, r)); }
}
float H0(vec2 p) {
`:""}  if (!cell(p)) { float q = -gp; return q < 9.0 ? -3.4 * smoothstep(2.0, 3.6, q) * (1.0 - smoothstep(6.0, 7.6, q)) : 0.0; }
  vec4 c = u_c[int(gi)];
  if (c.x > 4.5) return c.x < 5.5 ? -0.4 : mix(0.4, -9.0, smoothstep(1.6, 3.2, ge));
  if (c.x > 1.5 && c.x < 3.5) return 3.4 * smoothstep(0.4, 2.8, ge) - 1.6 * (1.0 - smoothstep(0.0, 0.9, ge)) - (c.x < 2.5 ? 5.6 : 4.4) * (1.0 - smoothstep(LW * 0.45, LW * 1.05, cutAt(c))) + c.z;
  float f = mix(0.4, -9.0, smoothstep(1.6, 3.2, ge)), r = dotAt(); return c.x > 0.5 && c.x < 1.5 ? f - 9.0 * (1.0 - smoothstep(9.0, 10.4, r)) : f + 2.2 * (1.0 - smoothstep(9.0, 10.6, r));
}
void main() {
  vec4 A = vec4(0.0), B = vec4(0.0); vec2 Nn = vec2(0.0);
  for (int j = 0; j < 6; j++) {
    if (j >= u_n) break;
    vec2 f = floor(gl_FragCoord.xy) + u_off + (u_n < 2 ? vec2(0.5) : vec2(fract(0.5 + float(j) * 0.7549), fract(0.5 + float(j) * 0.5698)));
    vec3 o = vec3(u_cx, u_cam.w, 0.0), d = ray(vec2(f.x, u_res.y - f.y)); if (d.y > -1e-3) continue;
    vec3 v = normalize(d), g = o + v * (o.y / -v.y); if (!cell(g.xz) && gp < -26.0) continue;
    float hi = ${COINCHAIN_ON?"14.4":"4.4"} + u_pan2.z, t0 = (o.y - hi) / -v.y, t1 = (o.y + ${COINCHAIN_ON?"1.0":"19.0"}) / -v.y, dt = (t1 - t0) / 30.0, t = t0; for (int i = 0; i < 30; i++) { vec3 p = o + v * t; if (p.y < H(p.xz)) break; t += dt; }
    float a = t - dt, b = t; for (int i = 0; i < 5; i++) { float m = (a + b) * 0.5; vec3 p = o + v * m; if (p.y < H(p.xz)) b = m; else a = m; }
    vec3 p = o + v * b; vec2 e = vec2(0.55, 0.0); vec3 n = normalize(vec3(H(p.xz - e.xy) - H(p.xz + e.xy), 1.1, H(p.xz - e.yx) - H(p.xz + e.yx)));
    // the lamp stands over the lane it lights: the shade in a cut falls the same way whatever lane the hand works
    float lane = clamp(floor((p.x + 697.76) / 348.88), 0.0, 3.0); vec3 l = normalize(vec3(-523.3 + 348.88 * lane + 143.0, 1500.0, 380.0) - p); float sh = 1.0;
    for (int i = 1; i < 11; i++) { vec3 q = p + l * (0.8 + float(i) * 2.2); if (q.y > hi) break; sh = min(sh, 1.0 - smoothstep(0.0, 2.6, H(q.xz) - q.y)); }
    bool in_ = cell(p.xz); float al = stone(p.xz), pol = 0.10, cut = 0.0, by = 0.0, k = 1.0;
    if (in_) {
      vec4 c = u_c[int(gi)]; float m = cutAt(c), edge = smoothstep(0.6, 2.4, ge); cut = 1.0 - smoothstep(LW * 0.5, LW, m);
${COINCHAIN_ON?`      if (ge < 3.8 || c.x < 1.5 || c.x > 3.5) {   // the tray: its ribs, its seats, and what an empty one asks for
        float r = dotAt(), w = c.x > 4.5 && c.x < 6.5 ? 0.0 : 1.0; al = 0.13 * (0.86 + 0.20 * vn(p.xz * 0.09) + 0.16 * vn(p.xz * 0.5)) * (ge < 2.4 ? 1.25 : 0.72); pol = 0.42; cut = 0.0;
        if (ge > 3.8 || c.x < 1.5) al = c.x > 0.5 && c.x < 1.5 ? mix(mix(al, 0.55, 1.0 - smoothstep(10.6, 11.6, r)), 0.012, 1.0 - smoothstep(8.6, 9.6, r)) : mix(al, 0.80, w * (1.0 - smoothstep(8.0, 9.2, r)));
      }
      else if (c.x < 2.5) { float ed = 1.0 - smoothstep(6.6, 7.6, ge); al = 0.43 * marble(p.xz + gi * 17.0) * mix(1.0 - 0.90 * cut, 1.1, ed); pol = 0.22; by = exp(-m * gs.x / 6.0); cut = (1.0 - smoothstep(LW * 0.34, LW * 0.74, m)) * (1.0 - ed); }
      else { float ed = 1.0 - smoothstep(6.6, 7.6, ge); al = mix(mix(0.018, 0.15, cut), 0.22, ed); pol = 0.7 - 0.5 * max(cut, ed); cut = 0.0; }
      if (false) `:"      "}if (c.x > 4.5) { al = c.x < 5.5 ? al * (0.94 - 0.4 * (1.0 - smoothstep(0.3, 1.2, ge))) : mix(0.115, 0.44, 1.0 - smoothstep(1.8, 3.0, ge)); cut = 0.0; }
      else if (c.x > 1.5 && c.x < 2.5) { al = 0.43 * marble(p.xz + gi * 17.0) * (1.0 - 0.86 * cut) * (0.45 + 0.55 * edge); pol = 0.28; by = exp(-m * gs.x / 6.0); cut = 1.0 - smoothstep(LW * 0.34, LW * 0.74, m); }
      else if (c.x > 2.5 && c.x < 3.5) { al = mix(0.020, 0.34, cut) * (0.6 + 0.4 * edge); pol = 1.0 - 0.8 * cut; cut = 0.0; }
      else {
        float r = dotAt(); al = mix(0.165 * (0.8 + 0.5 * vn(p.xz * 0.3)), 0.52, 1.0 - smoothstep(1.8, 3.0, ge)); cut = 0.0;
        al = c.x > 0.5 && c.x < 1.5 ? mix(mix(al, 0.60, 1.0 - smoothstep(11.8, 13.0, r)), 0.010, 1.0 - smoothstep(9.0, 10.0, r)) : mix(al, 0.86, 1.0 - smoothstep(9.0, 10.2, r));
      }
      if (${COINCHAIN_ON?"false":"c.x < 1.5 || c.x > 3.5"}) al *= clamp(1.0 + (p.y + 1.0) * 0.045, 0.10, 1.0);
    } else { float q = -gp; ${COINCHAIN_ON?"k = 1.0 - smoothstep(6.2, 7.4, q); al = mix(0.15 * (0.86 + 0.20 * vn(p.xz * 0.09) + 0.16 * vn(p.xz * 0.5)), 0.95, 1.0 - smoothstep(1.2, 1.9, abs(q - 3.4))); pol = 0.42;":"k = 1.0 - smoothstep(8.4, 9.6, q); cut = -smoothstep(2.4, 3.6, q) * (1.0 - smoothstep(6.0, 7.2, q));"} }
    Nn += n.xz * k; A += vec4(0.0, 0.0, al * k, k); B += vec4(max(cut, 0.0) * k, sh * k, pol * k, (cut < 0.0 ? -cut * 0.5 : by > 0.0 ? 0.5 + 0.5 * by : 0.0) * k);
  }
  float w = max(A.w, 1e-3); o_a = vec4(Nn / w * 0.5 + 0.5, sqrt(clamp(A.z / w, 0.0, 1.0)), A.w / float(u_n)); o_b = vec4(B.xyz / w, B.w / w);
}`;const LIGHT_FN=`
uniform vec4 u_pool; uniform float u_key, u_rise, u_time;
const float AR = 131.0;
float arch(vec2 q) { float s = u_rise - AR; return q.y > s ? length(vec2(q.x, q.y - s)) - AR : abs(q.x) - AR; }
vec3 wall(vec3 p, vec3 r, float so) {
  if (r.z < 0.02) return vec3(0.012) * max(r.y, 0.0);
  float dz = max(u_zf - p.z, 0.0), x = p.x + r.x / r.z * dz, y = p.y + r.y / r.z * dz; so += 0.03 * dz;
  float i = clamp(floor((x + 698.0) / 349.0), 0.0, 3.0), h = of(u_lv, i), in_ = smoothstep(so * 0.5, -so * 0.5, arch(vec2(x + 523.5 - 349.0 * i, y))) * step(abs(x), 698.0), g = in_ * smoothstep(h + so, h - so, y) * step(1.0, h) * of(u_lit, i);
  return wcol(i) * g * mix(0.34, 0.95, exp(-max(h - y, 0.0) / (70.0 + 0.3 * h))) * (1.0 + 0.9 * of(u_cl, i)) + vec3(0.045) * (1.0 - in_) * smoothstep(640.0 + so, 640.0 - so, y) * step(abs(x), 740.0);
}
vec3 light(vec3 p, vec3 n, vec3 v, float al, float gloss, float sh) {
  vec3 l = normalize(vec3(u_pool.x + 143.0, 1500.0, u_pool.y - 480.0) - p), r = reflect(v, n); float key = (u_key + u_pool.w * smoothstep(1.0, 0.27, length(p.xz - u_pool.xy) / u_pool.z)) * sh;
  vec3 L = vec3(1.0, 0.985, 0.95) * key * (max(dot(n, l), 0.0) * al + gloss * pow(max(dot(r, l), 0.0), 34.0)) + vec3(0.93, 0.96, 1.0) * 0.124 * al * (0.6 + 0.4 * n.y);
  for (int i = 0; i < 4; i++) { float f = float(i), h = of(u_lv, f); if (h < 1.0) continue; vec3 q = vec3(clamp(p.x, -660.0 + 349.0 * f, -386.0 + 349.0 * f), min(60.0, h), u_zf - 2.0) - p; float e = length(q); q /= e; L += wcol(f) * al * 0.9 * of(u_lit, f) * (0.25 + 0.75 * h / 489.0) * (max(dot(q, n), 0.0) * 0.9 + 0.1) * exp(-e / 360.0) * (1.0 + 0.25 * of(u_cl, f)); }
  return L;
}
`;const LIVE_FS=HALL_COMMON+PANEL_FN+LIGHT_FN+`
uniform sampler2D u_a, u_b; uniform vec2 u_off, u_size; uniform float u_on; out vec4 o_;
/** light on moving water, running up toward the arches */
float run(vec2 p) { float s = p.y * 0.013 - u_time * 0.55; return 0.35 + 0.9 * pow(1.0 - abs(vn(vec2(p.x * 0.06, s)) * 2.0 - 1.0), 3.0) + 0.5 * pow(1.0 - abs(vn(vec2(p.x * 0.11 + 4.0, s * 2.3 - u_time * 0.3)) * 2.0 - 1.0), 4.0); }
${TILELIT_ON?`/** (TILELIT) a pane's light: warm white, its pillar's ember once the bet clears the bar; the lane under the lamp full, the others lower */
vec3 wlit(float i) { return mix(vec3(1.0, 0.955, 0.88), wcol(i), of(u_cl, i) * 0.62); }
float leads(float x) { return mix(0.90, 1.0, smoothstep(330.0, 130.0, abs(x - u_pool.x))); }
/** what the lit tiles of this lane send to a place on the table */
float spill(vec2 p, float far_) {
  float i0 = clamp(floor((p.x + 697.76) / 348.88), 0.0, 3.0), x = p.x + 697.76 - 348.88 * i0 - u_pan.x, s = 0.0;
  for (int k = 0; k < 22; k++) { vec4 c = u_c[int(i0) * 22 + k]; if (c.x < 1.5 || c.x > 2.5) continue; bool rm = k >= 10; float N = rm ? 6.0 : 5.0, a = rm ? u_pan2.x : u_pan.z, b = rm ? u_pan2.y : u_pan.w; vec2 z = vec2(u_pan.y / N, (b - a) * 0.5), at = rm ? vec2(float((k - 10) / 2), float((k - 10) % 2)) : vec2(float(k % 5), float(k / 5));
    s += min(c.w, 1.0) * exp(-length(max(abs(vec2(x, p.y - a) - (at + 0.5) * z) - z * 0.40, 0.0)) / far_); }
  return s;
}
`:""}void main() {
  vec2 uv = (gl_FragCoord.xy - u_off) / u_size; vec4 A = texture(u_a, uv); ${TILELIT_ON?`if (A.w < 0.004) { vec3 v0 = normalize(ray(vec2(gl_FragCoord.x, u_res.y - gl_FragCoord.y))); vec2 q0 = vec2(u_cx, 0.0) + v0.xz * (u_cam.w / -v0.y); if (abs(q0.x) > 690.0) discard; float i0 = clamp(floor((q0.x + 697.76) / 348.88), 0.0, 3.0), e0 = abs(q0.x + 523.32 - 348.88 * i0);
    o_ = vec4(wlit(i0) * spill(q0, 26.0) * leads(q0.x) * 0.17 * (0.75 + 0.5 * vn(q0 * 0.05)) * smoothstep(172.0, 156.0, e0) * u_on, 0.0); return; }`:"if (A.w < 0.004) discard;"} vec4 B = texture(u_b, uv);
  vec3 o = vec3(u_cx, u_cam.w, 0.0), v = normalize(ray(vec2(gl_FragCoord.x, u_res.y - gl_FragCoord.y))), p = o + v * ((o.y - 1.0) / -v.y), n = vec3(A.x * 2.0 - 1.0, 0.0, A.y * 2.0 - 1.0); n.y = sqrt(max(1.0 - dot(n.xz, n.xz), 0.02));
  float al = A.z * A.z, pol = B.z, co = max(dot(-v, n), 0.0); vec3 L = light(p, n, v, al, 0.04 + 0.38 * pol, B.y);
  L += ${TILELIT_ON?"min(vec3(0.10), ":"("}wall(p, reflect(v, n), 8.0) * (0.055 + 0.125 * pol + 0.55 * pow(1.0 - co, 3.0) * (0.35 + 0.65 * pol)) * (0.35 + 0.65 * B.y));
  if (B.w > 0.004) {
    bool in_ = cell(p.xz); vec3 W = wcol(gl); float g = run(p.xz);
    if (B.w >= 0.5 && in_) { float f = u_c[int(gi)].w, on = smoothstep(gu.y - 0.12, gu.y + 0.12, min(f, 1.0) * 1.25 - 0.12) * step(0.001, f), wv = max(f - 1.0, 0.0); ${TILELIT_ON?`float pane = smoothstep(0.05, 0.30, al), lead = mix(0.80, 1.0, smoothstep(330.0, 130.0, abs(p.x - u_pool.x))), mid = 1.0 - 0.45 * smoothstep(0.10, 0.62, length(gu - 0.5)); L = L * (1.0 - 0.6 * on * pane) + mix(vec3(1.0, 0.955, 0.88), W, of(u_cl, gl) * 0.62) * on * lead * mix(0.030, 1.0, pane) * mid * (0.93 + 0.60 * min(g, 1.3) + 0.40 * wv); }`:`L += W * on * (B.x * (0.55 + 1.10 * g + 1.6 * wv) + (0.05 + 0.22 * wv) * (B.w * 2.0 - 1.0) * (0.5 + 0.5 * g)); }`}
    else if (B.w < 0.5) L += W * 0.30 * g * B.w * 2.0 * smoothstep(1.0, 60.0, of(u_lv, gl)) * of(u_lit, gl);
  }
${TILELIT_ON?`  // the light of the white ones on the stone beside them: the blacks, the open places, the panel's rim
  if (B.w < 0.5) { cell(p.xz); L += wlit(gl) * spill(p.xz, 13.0) * leads(p.x) * (0.35 * al + 0.012); }
`:""}  o_ = vec4(mix(vec3(0.0196), tone(L), u_on) * A.w, A.w);
}`;export class TilePanels{static sources=[{vs:VS,fs:RELIEF_FS},{vs:VS,fs:LIVE_FS}];ok=false;g;p=[];u=[{},{}];tex=[];fb=null;w=0;h=0;eye="";was=new Float32Array(88*4);rest=null;begun=null;constructor(g,later=false){this.g=g;if(g)this.begun=begin(g,TilePanels.sources);if(!later)this.finish(true)}finish(wait=false){const g=this.g,b=this.begun;if(!g||!b)return true;if(!wait&&!b.can)return true;if(!wait&&!b.done())return false;this.begun=null;try{for(let k=0;k<2;k++)this.p.push(b.take(k,this.u[k]));for(let i=0;i<2;i++){const t=g.createTexture();this.tex.push(t);g.activeTexture(g.TEXTURE5+i);g.bindTexture(g.TEXTURE_2D,t);for(const[a,v]of[[g.TEXTURE_MIN_FILTER,g.NEAREST],[g.TEXTURE_MAG_FILTER,g.NEAREST],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D,a,v)}this.fb=g.createFramebuffer();this.ok=true}catch(e){console.warn("the carved tiles are unavailable:",e)}return true}get lost(){return!this.g||this.g.isContextLost()}frame(sec,v,q){const g=this.g;if(!g||!this.ok||v.W<8||v.H<8)return;const U=v.S/697.76,zf=600*v.zWall,cam=[v.W/2,v.yH,U,(v.bottom-v.yH)/U],cx=v.camWx*697.76,P=q.pan,C=q.cells,now=performance.now();const X=(x,z)=>cam[0]+(x-cx)*U*600/z,Y=(y,z)=>cam[1]+(cam[3]-y)*U*600/z;let up=0;for(let i=0;i<88;i++)up=Math.max(up,C[i*4+2]);const wide=TILELIT_ON?96:12,y0=Math.max(0,Math.floor(Y(26,P.r1+wide))),y1=Math.min(v.H,Math.ceil(Y(0,P.d0-wide))+2),bh=y1-y0;if(bh<4)return;const eye=[v.W,v.H,...cam,cx,zf,P.d0].map(x=>x.toFixed(2)).join(" "),fresh=eye!==this.eye;if(this.w!==v.W||this.h<bh){this.w=v.W;this.h=Math.ceil(bh/128)*128;for(let i=0;i<2;i++){g.activeTexture(g.TEXTURE5+i);g.bindTexture(g.TEXTURE_2D,this.tex[i]);g.texImage2D(g.TEXTURE_2D,0,g.RGBA8,this.w,this.h,0,g.RGBA,g.UNSIGNED_BYTE,null)}}let x0=1e9,x1=-1e9,a=1e9,b=-1e9;if(fresh){x0=0;x1=v.W;a=y0;b=y1}else for(let i=0;i<88;i++){if(C[i*4]===this.was[i*4]&&C[i*4+1]===this.was[i*4+1]&&C[i*4+2]===this.was[i*4+2])continue;const ln=Math.floor(i/22),k=i%22,rm=k>=10,n=rm?6:5,c=rm?k-10>>1:k%5,r=rm?k-10&1:Math.floor(k/5),za=rm?P.r0:P.d0,dz=((rm?P.r1:P.d1)-za)/2,w=P.w/n;const xa=-HALF+LANE*ln+P.x+c*w-9,xb=xa+w+18,z0=za+r*dz-9,z1=z0+dz+18,top=Math.max(C[i*4+2],this.was[i*4+2])+6;for(const z of[z0,z1])for(const x of[xa,xb]){x0=Math.min(x0,X(x,z));x1=Math.max(x1,X(x,z))}a=Math.min(a,Y(top,z1));b=Math.max(b,Y(0,z0))}this.eye=eye;this.was.set(C);const both=k=>{const u2=this.u[k];g.useProgram(this.p[k]);g.uniform2f(u2.u_res,v.W,v.H);g.uniform4f(u2.u_cam,cam[0],cam[1],cam[2],cam[3]);g.uniform1f(u2.u_cx,cx);if(u2.u_zf)g.uniform1f(u2.u_zf,zf);g.uniform4f(u2.u_pan,P.x,P.w,P.d0,P.d1);g.uniform4f(u2.u_pan2,P.r0,P.r1,up,0);g.uniform4fv(u2.u_c,C);g.uniform2f(u2.u_off,0,v.H-y1);return u2};const relief=(l,r,t,m,n)=>{l=Math.max(0,Math.floor(l));r=Math.min(v.W,Math.ceil(r));t=Math.max(y0,Math.floor(t));m=Math.min(y1,Math.ceil(m));if(r<=l||m<=t)return;g.bindFramebuffer(g.FRAMEBUFFER,this.fb);for(let i=0;i<2;i++){g.activeTexture(g.TEXTURE5+i);g.bindTexture(g.TEXTURE_2D,null);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0+i,g.TEXTURE_2D,this.tex[i],0)}g.drawBuffers([g.COLOR_ATTACHMENT0,g.COLOR_ATTACHMENT1]);g.viewport(0,0,this.w,this.h);g.enable(g.SCISSOR_TEST);g.scissor(l,y1-m,r-l,m-t);const u2=both(0);g.uniform1i(u2.u_n,n);g.drawArrays(g.TRIANGLE_STRIP,0,4);g.disable(g.SCISSOR_TEST);g.bindFramebuffer(g.FRAMEBUFFER,null)};if(x1>x0){relief(x0,x1,a,b,fresh&&v.W*bh>9e5?1:2);const o=this.rest;this.rest=o?{x0:Math.min(o.x0,x0),y0:Math.min(o.y0,a),x1:Math.max(o.x1,x1),y1:Math.max(o.y1,b),at:now}:{x0,y0:a,x1,y1:b,at:now}}else if(this.rest&&now-this.rest.at>110){const o=this.rest;this.rest=null;relief(o.x0,o.x1,o.y0,o.y1,6)}for(let i=0;i<2;i++){g.activeTexture(g.TEXTURE5+i);g.bindTexture(g.TEXTURE_2D,this.tex[i])}g.viewport(0,0,v.W,v.H);g.enable(g.SCISSOR_TEST);g.scissor(0,v.H-y1,v.W,bh);g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);const u=both(1);g.uniform1i(u.u_a,5);g.uniform1i(u.u_b,6);g.uniform2f(u.u_size,this.w,this.h);g.uniform1f(u.u_on,v.on);lights(g,u,sec,v);g.drawArrays(g.TRIANGLE_STRIP,0,4);g.disable(g.BLEND);g.disable(g.SCISSOR_TEST)}sleep(){const g=this.g;this.eye="";this.w=this.h=0;this.rest=null;this.was.fill(0);if(g&&this.ok)for(let i=0;i<2;i++){g.activeTexture(g.TEXTURE5+i);g.bindTexture(g.TEXTURE_2D,this.tex[i]);g.texImage2D(g.TEXTURE_2D,0,g.RGBA8,1,1,0,g.RGBA,g.UNSIGNED_BYTE,null)}}}function lights(g,u,sec,v){g.uniform4f(u.u_pool,v.pool[0]*HALF,v.pool[1]*600,v.pool[2],v.pool[3]);g.uniform1f(u.u_key,v.key);g.uniform1f(u.u_rise,v.rise);if(u.u_time)g.uniform1f(u.u_time,sec%3600);g.uniform4fv(u.u_lv,v.lv.map(x=>x*v.rise));g.uniform4fv(u.u_cl,v.cl);g.uniform4fv(u.u_lit,v.lit)}const T_VS=`#version 300 es
layout(location=0) in vec2 q; layout(location=1) in vec4 iP; layout(location=2) in vec4 iQ; layout(location=3) in vec4 iA; layout(location=4) in vec4 iB;
uniform vec2 u_res; uniform vec4 u_cam; uniform float u_cx; flat out vec4 P, Q, A, B; flat out float R;
void main() {
  P = iP; Q = iQ; A = iA; B = iB; R = mix(iP.w + 5.0, 56.0 * iB.w + 3.0, iA.w); float z = max(iP.z - R, 30.0), k = u_cam.z * 600.0 / z, dy = u_cam.w - iP.y;
  vec2 c = vec2(u_cam.x + (iP.x - u_cx) * u_cam.z * 600.0 / iP.z, u_cam.y + dy * u_cam.z * 600.0 / iP.z), r = vec2(R * k) * (1.0 + 0.6 * R / z) + abs(vec2(iP.x - u_cx, dy)) * (k - u_cam.z * 600.0 / iP.z) + 2.0;
  vec2 g = c + q * r; gl_Position = vec4(g.x / u_res.x * 2.0 - 1.0, 1.0 - g.y / u_res.y * 2.0, 0.0, 1.0);
}`;const T_FS=HALL_COMMON+HALL_FN.slice(0,HALL_FN.indexOf("float blocks("))+LIGHT_FN+`
flat in vec4 P, Q, A, B; flat in float R; out vec4 o_; const float LW = 0.058; float g_z = 0.0; uniform float u_deep;
float chainDepth(float z) { return 0.5 * (1.096774 - 251.6129 / z) + 0.5; }
vec3 un(vec3 v) { return v + 2.0 * cross(-Q.xyz, cross(-Q.xyz, v) + Q.w * v); }   // the hall's directions in its own
vec3 to(vec3 v) { return v + 2.0 * cross(Q.xyz, cross(Q.xyz, v) + Q.w * v); }
float body(vec3 q) {
  float th = mix(4.4, 6.5 * B.w, A.w), d = length(q.xz) - P.w; vec2 b = abs(q.xz) - vec2(29.8, 43.2) * B.w + 3.0; float e = length(max(b, 0.0)) + min(max(b.x, b.y), 0.0) - 3.0;
  vec2 w = vec2(mix(d, e, A.w), abs(q.y) - th) + 1.5; return min(max(w.x, w.y), 0.0) + length(max(w, 0.0)) - 1.5;
}
#define Q_bare step(3.5, A.x)
/** what is cut into a face: the coin its pillar's lines all over inside a raised rim, the tile one place of its panel. x = the lines, y = how deep */
vec2 cut(vec2 p) {
  vec2 c = p / P.w, g = c / 0.62 + 0.5, i = floor(g); float r = length(c), m = mot(fract(g), mod(i.x * 3.0 + i.y * 5.0, 4.0) < 2.0 ? 1.0 : 0.0, A.x) * 0.62;
  float ln = (1.0 - smoothstep(0.026, 0.058, m)) * (1.0 - smoothstep(0.73, 0.76, r)), ring = 1.0 - smoothstep(0.010, 0.040, abs(r - 0.80)); if (Q_bare > 0.5) { ln = 0.0; ring = max(ring * 0.8, 0.6 * (1.0 - smoothstep(0.008, 0.030, abs(r - 0.70)))); }
  ${COINCHAIN_ON?"vec2 tq = p / (vec2(62.0, 90.0) * B.w), te = 0.5 - abs(tq); tq *= A.x > 1.5 && A.x < 2.5 ? 1.30 : 1.20; float t = (1.0 - smoothstep(LW * 0.45, LW * 1.05, mot(clamp(vec2(tq.x + 0.5, 0.5 - tq.y), 0.0, 1.0), A.y, A.x))) * smoothstep(0.075, 0.095, te.x) * smoothstep(0.055, 0.07, te.y)":"float t = 1.0 - smoothstep(LW * 0.45, LW * 1.05, mot(vec2(p.x / (62.0 * B.w) + 0.5, 0.5 - p.y / (90.0 * B.w)), A.y, A.x))"}, k = smoothstep(0.4, 0.8, A.w);
  return vec2(mix(max(ln, ring * 0.9), t, k), mix(ln * 1.5 + ring * 1.2 + 0.9 * (1.0 - smoothstep(0.80, 0.84, r)), t * 3.4 * B.w, k));
}
float marble(vec2 q) { float a = abs(vn(q * 0.045 + vec2(vn(q * 0.02) * 3.0)) - 0.5) * 2.0; return 1.0 - 0.24 * pow(1.0 - a, 7.0); }
vec4 look(vec2 f) {
  vec3 o = vec3(u_cx, u_cam.w, 0.0), v = normalize(ray(vec2(f.x, u_res.y - f.y))), oc = o - P.xyz; float b = dot(oc, v), h = b * b - dot(oc, oc) + R * R; if (h < 0.0) return vec4(0.0);
  h = sqrt(h); float t = max(-b - h, 1.0), end = -b + h; vec3 O = un(oc), D = un(v); bool hit = false; for (int i = 0; i < 40; i++) { float d = body(O + D * t); if (d < 0.03) { hit = true; break; } t += d * 0.95; if (t > end) break; } if (!hit) return vec4(0.0);
  vec3 q = O + D * t; vec2 e = vec2(0.06, 0.0); vec3 n = normalize(vec3(body(q + e.xyy) - body(q - e.xyy), body(q + e.yxy) - body(q - e.yxy), body(q + e.yyx) - body(q - e.yyx)));
  float up = smoothstep(0.80, 0.97, abs(n.y)), W = 0.7; vec2 c = cut(q.xz), dx = vec2(cut(q.xz + vec2(W, 0.0)).y - cut(q.xz - vec2(W, 0.0)).y, cut(q.xz + vec2(0.0, W)).y - cut(q.xz - vec2(0.0, W)).y) / (2.0 * W);
  n = normalize(n + vec3(dx.x, 0.0, dx.y) * up); float ln = c.x * up; bool blk = A.w > 0.5 ? A.z > 0.5 : q.y < 0.0;
  float mil = up < 0.5 && A.w < 0.5 ? 0.66 + 0.34 * smoothstep(0.35, 0.65, abs(fract(atan(q.z, q.x) * 11.459) * 2.0 - 1.0)) : 1.0, al = (blk ? mix(0.040, 0.42, ln) : 0.60 * marble(q.xz * 1.4 + 20.0) * (1.0 - 0.72 * ln)) * mil; if (A.w < 0.5) al = mix(0.62 * mil, al, smoothstep(0.35, 0.75, up));
  g_z = max(g_z, (o + v * t).z); vec3 p = o + v * t, N = to(n), rr = reflect(v, N), L = light(p, N, v, al, blk ? 0.55 : 0.22, 1.0) * B.x; float co = max(dot(-v, N), 0.0);
  // (among the machine's solids it stands in the machine's own light, whatever pillar the lamp is on)
  if (u_deep > 0.5) L += vec3(1.0, 0.965, 0.90) * B.x * (al * (0.78 * max(dot(N, vec3(-0.1411, 0.7937, -0.5926)), 0.0) + 0.42 * max(dot(N, normalize(vec3(p.x * 0.5, 330.0, 1500.0) - p)), 0.0) + 0.05) + 0.10 * pow(max(dot(rr, vec3(-0.1411, 0.7937, -0.5926)), 0.0), 30.0));
  L += (wall(p, rr, 30.0) + vec3(0.05) * max(rr.y, 0.0)) * ((blk ? 0.10 : 0.05) + 0.7 * pow(1.0 - co, 3.0)) * (1.0 - 0.7 * ln) + ACC * B.y * 0.055;
  return vec4(tone(L), 1.0);
}
void main() {
  vec4 a = vec4(0.0); for (int j = 0; j < 4; j++) a += look(floor(gl_FragCoord.xy) + vec2(fract(0.5 + float(j) * 0.7549), fract(0.5 + float(j) * 0.5698)));
  if (a.w < 0.5) discard; o_ = vec4(a.rgb / a.w, a.w * 0.25 * (1.0 - B.z)); gl_FragDepth = u_deep > 0.5 ? chainDepth(g_z) : 0.0;
}`;export class TileThings{static sources=[{vs:T_VS,fs:T_FS}];ok=false;g;pr=null;u={};vao=null;bufs=[];constructor(g,begun){this.g=g;try{this.pr=(begun||begin(g,TileThings.sources)).take(0,this.u);this.vao=g.createVertexArray();g.bindVertexArray(this.vao);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);for(const k of[1,2,3,4]){const b=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,b);g.enableVertexAttribArray(k);g.vertexAttribPointer(k,4,g.FLOAT,false,0,0);g.vertexAttribDivisor(k,1);this.bufs.push(b)}g.bindVertexArray(null);this.ok=true}catch(e){console.warn("the coin is drawn as it was:",e)}}draw(list,v,deep=false){const g=this.g,n=list.length;if(!this.ok||!n)return;const U=v.S/HALF,u=this.u,L=[...list].sort((a,b)=>b.p[2]-a.p[2]||a.p[1]-b.p[1]),put=(k,f)=>{g.bindBuffer(g.ARRAY_BUFFER,this.bufs[k]);g.bufferData(g.ARRAY_BUFFER,new Float32Array(L.flatMap(f)),g.DYNAMIC_DRAW)};g.useProgram(this.pr);g.bindVertexArray(this.vao);put(0,t=>[...t.p,t.s]);put(1,t=>t.q);put(2,t=>[t.bare&&t.sq<.5?4:t.fam,t.o,t.black,t.sq]);put(3,t=>[t.l,t.held,t.sink,t.k]);g.uniform2f(u.u_res,v.W,v.H);g.uniform4f(u.u_cam,v.W/2,v.yH,U,(v.bottom-v.yH)/U);g.uniform1f(u.u_cx,v.camWx*HALF);g.uniform1f(u.u_zf,600*v.zWall);lights(g,u,0,v);g.uniform1f(u.u_deep,deep?1:0);if(deep){g.enable(g.DEPTH_TEST);g.depthFunc(g.LEQUAL)}g.drawArraysInstanced(g.TRIANGLE_STRIP,0,4,n);if(deep)g.disable(g.DEPTH_TEST);g.bindVertexArray(null)}}const mulQ=(a,b)=>[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]];export const turnX=a=>[Math.sin(a/2),0,0,Math.cos(a/2)],turnY=a=>[0,Math.sin(a/2),0,Math.cos(a/2)];export const COIN={s:38,spin:.62,lean:.95,face:-.86};const smooth=x=>{const t=Math.max(0,Math.min(1,x));return t*t*(3-2*t)};export function coinFlight(u,from,to,eye,high,near,turns,black){const k=eye/760,a=.66+.34*high,y=5+COIN.s*Math.sin(COIN.lean)*.97,A=near?[from[0]+70,760*k*a,170]:[from[0]+(to[0]-from[0])*.2,430*k*a,520],B=near?[from[0]+(to[0]-from[0])*.1,940*k*a,250]:[from[0]+(to[0]-from[0])*.75,520*k*a,660];const w=1-u,z=[w*w*w,3*w*w*u,3*w*u*u,u*u*u],C=[to[0],y,to[2]],p=[0,1,2].map(i=>z[0]*from[i]+z[1]*A[i]+z[2]*B[i]+z[3]*C[i]);const end=-Math.PI*2*turns-COIN.lean-(black?Math.PI:0);return{p,q:mulQ(turnY(.5*Math.sin(u*Math.PI)),turnX(COIN.face+(end-COIN.face)*(1-Math.pow(w,1.35)))),l:1.1+2.4*Math.sin(Math.PI*u)*(near?1:.5)}}export function coinSpin(u,black){const th=COIN.lean*Math.pow(1-u,.62)*(1-smooth((u-.9)/.1)),ph=11*u+15*u*u;return{y:5+COIN.s*Math.sin(th)*.97,q:mulQ(mulQ(turnY(ph),mulQ(turnX(-th),turnY(-ph))),turnX(black?Math.PI:0))}}
