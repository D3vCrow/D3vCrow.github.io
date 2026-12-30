import{begin}from"./linkahead.js";import{PLANSIGN_ON,PLAN_FN,planSet}from"./plans.js";import{drawSign}from"./signs.js";import{PHONEFIX_ON}from"./players.js";import{MASON_FN,MASON_ON,ONEHAND_ON,strokes}from"./mason.js";export function archPitch(W,box,lane){const p=Math.min(W>=1100?lane:1e9,(W-140)/5.4,box*.75*.76);return p>=130&&box>=230?p:0}export function archSeat(cv,geo,half,barY,W,H,five){const h=geo.floor-geo.ceil,k=Math.min(geo.colW/228,h/339*1.25);const foot=cv.top+geo.floor,water=foot+geo.padBot+5;const x0=cv.left+geo.colW/2,n=five?5:4,hp=water-foot,figS=Math.max(12,20*k);const S={W,H,k,x0,pitch:geo.colW,r:half,n,top:cv.top+geo.ceil,foot,water,bar:cv.top+barY,signY:foot+hp*.37,signS:Math.min(geo.colW*.34,geo.padBot*.46),figY:foot+hp*.82,figS,carved:k>=.47};if(PHONEFIX_ON&&hp>20&&hp<48&&geo.colW>110){S.dx=Math.min(25,geo.colW*.15);S.signY=foot+hp*.5;S.figS=Math.max(13.5,figS);S.figY=S.signY+S.figS*.36}return S}const BEYOND=1;const BY_=typeof location==="undefined"?null:new URLSearchParams(location.search).get("beyond");export const BEYOND_ON=BEYOND===1?BY_!=="0":BY_==="1";const VS="#version 300 es\nlayout(location=0) in vec2 q;void main(){gl_Position=vec4(q,0.,1.);}";const COMMON=`#version 300 es
precision highp float;
uniform vec2 u_res, u_eye;                 // the buffer, px; the eye, css px from the window's corner
uniform float u_q, u_k;                    // px a css px; the module
uniform vec4 u_bay;                        // the first arch's middle, the pitch, the radius, how many
uniform vec4 u_y;                          // the crown, the sill, the black water, the bar - up from the eye
uniform vec4 u_lv, u_cl, u_lit;            // the four levels, up from the eye; 1 = past its bar; how lit each water is
uniform vec4 u_five;                       // the fifth arch: its level, 1 = glazed, 1 = past, how lit
uniform float u_on;
out vec4 o_;
const vec3 BG = vec3(0.0196), BONE = vec3(1.0, 0.965, 0.905), ACC = vec3(0.902, 0.302, 0.161), EMB = vec3(1.0, 0.72, 0.55);
#define F (1020.0 * u_k)
#define TOP u_y.x
#define FL u_y.y
#define WL u_y.z
#define BAR u_y.w
#define R u_bay.z
#define SP (TOP - R)
#define DEEP (132.0 * u_k)
#define PANE (8.0 * u_k)
float h21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }
float bay(float x) { return clamp(floor((x - u_bay.x) / u_bay.y + 0.5), 0.0, u_bay.w - 1.0); }
float mid(float i) { return u_bay.x + u_bay.y * i; }
float of(vec4 v, float i) { return i < 0.5 ? v.x : i < 1.5 ? v.y : i < 2.5 ? v.z : v.w; }
float lvl(float i) { return i > 3.5 ? u_five.x : of(u_lv, i); }
float cld(float i) { return i > 3.5 ? u_five.z : of(u_cl, i); }
float ltd(float i) { return i > 3.5 ? u_five.w : of(u_lit, i); }
vec3 wcol(float i) { return mix(BONE, EMB, cld(i)) * ltd(i); }
/** how far outside an arch's opening a point of its plane stands */
float arch(vec2 q) { float y = q.y - SP; return max(y > 0.0 ? length(vec2(q.x, y)) - R : abs(q.x) - R, FL - q.y); }
/** joints of a course: 1 on them */
float joints(vec2 p, vec2 s, float w) { float rw = floor(p.y / s.y), jy = min(fract(p.y / s.y), 1.0 - fract(p.y / s.y)) * s.y, x = p.x / s.x + 0.5 * mod(rw, 2.0), jx = min(fract(x), 1.0 - fract(x)) * s.x; return 1.0 - smoothstep(w * 0.33, w, min(jx, jy)); }
`;const CUT_FN=`${PLAN_FN}float relief(float fam, vec2 q, float px) {
  float d;
  ${planSet("q","0.0","fam")}if (fam < 0.5)      { float a = length(q), b = length(1.0 - q); d = min(min(abs(a - 0.333), abs(a - 0.667)), min(abs(b - 0.333), abs(b - 0.667))); }
  else if (fam < 1.5) { float a = q.x + q.y; d = min(min(abs(a - 0.333), abs(a - 0.667)), min(abs(a - 1.333), abs(a - 1.667))) * 0.707; }
  else if (fam < 2.5) { d = min(abs(q.y - 0.333), abs(q.y - 0.667)); }
  else                { float l = length(min(q, 1.0 - q)); d = min(abs(l - 0.333), min(abs(l - 0.140) + 0.012, abs(l - 0.500) + 0.018)); }
  return 1.0 - smoothstep(0.085 * px - 1.2, 0.085 * px + 1.2, d * px);
}
float carve(vec2 p, float fam, float s) {
  vec2 t = p / s, id = floor(t), q = fract(t);
  if (fam < 1.5) { if (h21(id + 14.0) < 0.5) q.x = 1.0 - q.x; } else if (fam < 2.5 && mod(id.x + id.y, 2.0) < 0.5) q = q.yx;
  return relief(fam, q, s);
}
`;const DRY_FS=COMMON+MASON_FN+`
uniform float u_rod, u_news; uniform int u_n;`+(BEYOND_ON?" uniform vec2 u_far; uniform sampler2D u_pic;":"")+`
uniform sampler2D u_words, u_figs; uniform vec4 u_wr, u_fr;    // the words and the shares, and where each sheet lies (css px)
uniform float u_cells; uniform float u_show[9]; uniform vec4 u_said;                  // 0-3 a sign and its share, 4 the frieze's line, 5 the bar's, 6-8 the facts

${CUT_FN}/** the words cut in the stone at a point of the window: how deep, and in whose colour */
float said(vec2 pg, out vec3 tint) {
  tint = vec3(1.0);
  vec2 a = (pg - u_wr.xy) / u_wr.zw, b = (pg - u_fr.xy) / u_fr.zw; float m = 0.0;
  if (all(greaterThan(a, vec2(0.0))) && all(lessThan(a, vec2(1.0)))) {
    vec2 t = textureLod(u_words, a, 0.0).rg;
    if (t.r > 0.01) { int id = int(floor(t.g / t.r * 10.0 + 0.5)); m = t.r * u_show[clamp(id, 0, 8)]; if (id < 4) tint = mix(tint, vec3(1.0, 0.42, 0.26), of(u_said, float(id))); }
  }
  if (all(greaterThan(b, vec2(0.0))) && all(lessThan(b, vec2(1.0)))) {
    float i = floor(b.x * u_cells), t = textureLod(u_figs, b, 0.0).r * u_show[i < 3.5 ? int(i) : 8];
    if (t > m) { m = t; tint = mix(vec3(1.0), vec3(1.0, 0.42, 0.26), i < 3.5 ? of(u_said, i) : 0.0); }
  }
  return m;
}

/** the light of the four waters on a point of the stone */
vec3 lamps(vec3 p, vec3 n) {
  vec3 L = vec3(0.0);
  for (int j = 0; j < 5; j++) {
    if (j == 4 && u_five.y < 0.5) break;
    float i = float(j), l = lvl(i);
    if (l < FL + 2.0 * u_k) continue;
    vec3 v = vec3(mid(i) + clamp(p.x - mid(i), -0.68 * R, 0.68 * R), clamp(p.y, mix(FL, l, 0.4), l), p.z < 6.0 * u_k ? -2.0 * u_k : 45.0 * u_k) - p;
    float d = length(v); v /= max(d, 0.01); d /= u_k;
    L += wcol(i) * max(dot(n, v) * 0.75 + 0.25, 0.0) * 46.0 / (d + 26.0) * smoothstep(260.0, 20.0, d);
  }
  return L;
}
// (the waters' light is worked out in ONE place, main(): each surface only says where it stands and how much of that light it takes. Written out at each of
//  its nine surfaces, Windows' compiler copied it into all of them and a fresh browser needed 12 seconds for this shader, 12-27)
vec3 gP, gN, gW; float gM;
const vec3 KEY = vec3(-0.334, 0.782, -0.525);
float xm() { return mid((u_bay.w - 1.0) * 0.5); }
float WX() { return u_bay.y * u_bay.w * 0.5 + 22.0 * u_k; }
/** the lamp over the wall dies toward its ends and its head */
float fade(vec3 p) { return smoothstep(TOP + 237.0 * u_k, TOP - 33.0 * u_k, p.y) * mix(0.48, 1.0, smoothstep(WX() * 1.115, WX() * 0.64, abs(p.x - xm()))); }
/** a dressed face under that lamp and beside the waters */
vec3 lit(vec3 p, vec3 n, float al, float ao) {
  gM = 1.0 - smoothstep(1.25, 2.6, al);
  al *= 0.36 * (0.86 + 0.2 * vn(p.xy / u_k * 0.09) + 0.14 * vn(p.xy / u_k * 0.55 + p.z * 0.5));
  float key = max(dot(n, KEY), 0.0) * 0.80 + 0.05 * max(0.0, 0.5 - 0.5 * n.z) + 0.035;
  gP = p; gN = n; gW = vec3(al * 0.95 * mix(ao, 1.0, 0.4));
  return vec3(1.0, 0.985, 0.96) * al * key * ao * fade(p);
}
/** iron, polished by hands */
vec3 iron(vec3 p, vec3 n, vec3 rd) {
  float sp = pow(max(dot(reflect(rd, n), KEY), 0.0), 18.0);
  gP = p; gN = n; gW = vec3(0.8 * u_rod);
  return vec3(1.0, 0.95, 0.86) * (0.30 + 0.72 * max(n.y, 0.0) + 1.1 * sp) * mix(0.7, 1.0, fade(p));
}

// the nearest box so far: its depth, its place, its face and which it is
float bz; vec3 bp, bn; float bi, be;
void box(vec2 s, vec2 c, vec2 h, float d, float id) {
  float f = 1.0 - d / F; vec2 q = s * f - c;
  if (abs(q.x) < h.x && abs(q.y) < h.y) { if (-d < bz) { bz = -d; bp = vec3(s * f, -d); bn = vec3(0.0, 0.0, -1.0); bi = id; vec2 e = h - abs(q); float w = 1.6 * u_k; bn.xy = sign(q) * vec2(1.0 - smoothstep(0.0, w, e.x), 1.0 - smoothstep(0.0, w, e.y)); bn = normalize(bn); be = min(e.x, e.y); } return; }
  // its under side over the eye, its top under it, and the end that looks this way
  for (int a = 0; a < 2; a++) {
    float ci = a == 0 ? c.y : c.x, hi = a == 0 ? h.y : h.x, si = a == 0 ? s.y : s.x;
    float e = ci - hi > 0.0 ? ci - hi : ci + hi < 0.0 ? ci + hi : 0.0;
    if (e == 0.0 || abs(si) < 1e-3) continue;
    float z = (e / si - 1.0) * F; if (z < -d || z > 0.0 || z > bz) continue;
    vec2 p = s * (1.0 + z / F); if (a == 0 ? abs(p.x - c.x) > h.x : abs(p.y - c.y) > h.y) continue;
    bz = z; bp = vec3(p, z); bi = id; be = 9.0; float g = e > 0.0 ? -1.0 : 1.0; bn = a == 0 ? vec3(0.0, g, 0.0) : vec3(g, 0.0, 0.0);
  }
}

`+(BEYOND_ON?`/** BEYOND: what is seen through an opening along s: the menu's own hall (title-well.webp) round the light, one picture for all four, behind the wall (so it moves a little less than the wall does).
 *  The light keeps behind the middle pier: it belongs to none of the four */
vec2 sun(vec2 s) { float pr = mid(1.5); return (s - vec2(pr + clamp((0.2 - 0.05 * u_bay.w) * u_bay.y - 0.10 * pr, -0.05 * u_bay.y, 0.05 * u_bay.y), mix(FL, TOP, 0.60))) / u_bay.y; }
vec3 beyond(vec2 s) {
  vec2 q = sun(s), o = q; float r = length(q), e = 1.0 / (u_q * u_bay.y), th = atan(q.x, q.y), w = 1.0;
  // (its foot stands in the black water, as in the menu: under that line it comes back, broken and dimmer)
  if (o.y < -0.56) { float dp = -0.56 - o.y; o.y = -1.12 - o.y; o.x += 0.030 * sin(dp * 58.0 + sin(o.x * 9.0) * 2.0) * smoothstep(0.0, 0.05, dp); w = 0.42 * exp(-dp / 0.30); }
  float st = textureLod(u_pic, vec2(0.5 + o.x / 3.7, 0.503 - o.y / 3.7), max(log2(277.0 * e), 0.0)).r; st *= st * 1.5 * u_far.x * w;
  vec3 col = BONE * st * smoothstep(1.85, 1.35, max(abs(q.x), abs(q.y)));
  float ray = pow(0.5 + 0.5 * cos(th * 16.0), 5.0) * 0.6 + 0.4;
  col += BONE * u_far.y * (smoothstep(0.170 + e, 0.170 - e, r) * (0.34 + 0.95 * exp(-r * r / 0.0075)) + 0.45 * smoothstep(0.012 + e, 0.0, abs(r - 0.170)) + 0.26 * ray * exp(-max(r - 0.17, 0.0) / 0.20) * step(0.17, r));
  return col;
}
`:"")+`/** one ray at the stone; alpha 0 = the glass, with what stands behind it dry */
vec4 stone(vec2 pg) {
  float k = u_k; vec2 s = vec2(pg.x - u_eye.x, u_eye.y - pg.y); vec3 rd = normalize(vec3(s, F));
  float x_ = xm(), w_ = WX();
  // THE ROD and its balls, nearest but for the deep mouldings
  float rz = -13.0 * k; vec2 rp = s * (1.0 + rz / F);
  float jn = clamp(floor((rp.x - u_bay.x) / u_bay.y + 1.0), 0.0, u_bay.w), jx = mid(min(jn, 4.0) - 0.5);
  float ry = (rp.y - BAR) / (4.4 * k), br = length(rp - vec2(jx, BAR)) / (9.5 * k);
  bz = 1e9; bi = 0.0; be = 9.0;
  float i = bay(s.x), sd = s.x > mid(i) ? 1.0 : -1.0, pj = mid(clamp(floor((s.x - u_bay.x) / u_bay.y + 1.0), 0.0, u_bay.w) - 0.5);
  // (the boxes are asked for from one place, in a loop the compiler cannot unroll: seven copies of box() took it four seconds)
  vec4 B[7] = vec4[7](
    vec4(x_, TOP + 94.0 * k, w_ + 20.0 * k, 9.0 * k), vec4(x_, TOP + 43.0 * k, w_ + 12.0 * k, 5.0 * k), vec4(pj, (SP + TOP + 42.0 * k) * 0.5, 6.0 * k, (TOP + 38.0 * k - SP) * 0.5),
    vec4(mid(i) + sd * (R + 13.0 * k), SP - 2.0 * k, 17.0 * k, 6.5 * k), vec4(pj, BAR, 13.0 * k, 13.0 * k),
    vec4(x_, FL - 6.0 * k, w_ + 20.0 * k, 6.0 * k), vec4(x_, (FL + WL) * 0.5 - 16.0 * k, w_ + 10.0 * k, (FL - WL) * 0.5 + 10.0 * k));
  float D[7] = float[7](32.0, 22.0, 7.0, 16.0, 9.0, 32.0, 20.0);
  for (int j = 0; j < 7 + min(u_n, 0); j++) { if (j == 4 && pj >= mid(3.6)) continue; box(s, B[j].xy, B[j].zw, D[j] * k, j == 6 ? 3.0 : 1.0); }
  if (u_rod > 0.01 && (bz > -13.0 * k || bz > 1e8)) {
    if (br < 1.0) { vec3 n = normalize(vec3((rp - vec2(jx, BAR)) / (9.5 * k), -sqrt(max(0.0, 1.0 - br * br)))); return vec4(iron(vec3(rp, rz), n, rd) * u_rod, 1.0); }
    if (abs(ry) < 1.0 && rp.x > mid(-0.5) && rp.x < mid(3.5)) { vec3 n = vec3(0.0, ry, -sqrt(1.0 - ry * ry)); return vec4(iron(vec3(rp, rz), n, rd) * u_rod, 1.0); }
  }
  vec3 tint; float cut = said(pg, tint);
  if (bz < 1e8) {
    float al = 1.0, ao = 1.0;
    if (bi > 2.5) {
      if (abs(bp.x - x_) < w_ && bn.z < -0.5) {
        float e = 0.7, cx, cy; vec3 t2; cx = said(pg + vec2(e, 0.0), t2); cy = said(pg - vec2(0.0, e), t2);
        bn = normalize(bn + vec3(cx - cut, cy - cut, 0.0));
        ao = 1.0 - 0.60 * exp(-(FL - 12.0 * k - bp.y) / (9.0 * k));
        float j = abs(bp.x - mid(jn - 0.5)); al *= 1.0 - 0.6 * (1.0 - smoothstep(0.6 * k, 1.6 * k, j));
        if (bp.x > mid(3.5) && u_five.y < 0.5) al *= 1.0 - 0.42 * joints(bp.xy - vec2(mid(4.0), FL - 12.0 * k), vec2(76.0 * k, (FL - 12.0 * k - WL) / 3.0), 1.5 * k);
      }
      al = mix(al, 4.4, cut);
      vec3 cl = lit(bp, bn, al, ao), by = mix(vec3(1.0), tint, cut); gW *= by; return vec4(cl * by + BONE * cut * 0.20 * u_news * step(mid(3.5), bp.x), 1.0);
    }
    if ((i < 3.5 || u_five.y > 0.5) && bp.z < -31.0 * k && abs(bp.y - FL + 6.0 * k) < 6.1 * k) {
      vec2 o = vec2(abs(bp.x - mid(bay(bp.x)) * (1.0 + bp.z / F)) - 0.31 * R, abs(bp.y - FL + 5.4 * k) - 2.6 * k) / k; float od = max(o.x, o.y);
      if (od < 0.0) { gP = vec3(bp.xy, 0.0); gN = vec3(0.0, 1.0, 0.0); gW = vec3(0.05); return vec4(vec3(0.012), 1.0); }
      if (od < 1.8) return vec4(vec3(1.0, 0.93, 0.82) * (bp.y < FL - 6.0 * k ? 0.30 : 0.13) * fade(bp), 1.0);
      // (the fifth glazed: a channel cut from slot to slot, for what the ones through give up to run in)
      float ch = abs(bp.y - FL + 5.4 * k) / k;
      if (u_five.y > 0.5 && ch < 2.4 && bp.x > mid(0.0) && bp.x < mid(4.0)) return vec4(ch < 1.5 ? vec3(0.010) : vec3(1.0, 0.93, 0.82) * (bp.y < FL - 5.4 * k ? 0.24 : 0.07) * fade(bp), 1.0);
    }
    return vec4(lit(bp, bn, al, abs(bn.y) > 0.5 && bp.y > 0.0 ? 0.55 : 1.0), 1.0);
  }
  // THE WALL
  vec3 p = vec3(s, 0.0), n = vec3(0.0, 0.0, -1.0);
  if (abs(p.x - x_) > w_ || p.y > TOP + 99.0 * k) return vec4(0.0, 0.0, 0.0, 1.0);      // (nothing: no stone is ever quite black, main())
  vec2 q = vec2(p.x - mid(i), p.y); float d = arch(q), ra = d / k;
  float ao = (1.0 - 0.5 * exp(-(TOP + 38.0 * k - p.y) / (12.0 * k)) * step(p.y, TOP + 40.0 * k)) * (1.0 - 0.35 * exp(-abs(p.y - BAR + 9.0 * k) / (4.0 * k)) * u_rod * step(p.x, mid(3.5)));
  if (d > 0.0) {
    if (p.y > TOP + 38.0 * k) {       // the frieze, and the line cut in it
      vec3 t2; float cx = said(pg + vec2(1.0, 0.0), t2), cy = said(pg - vec2(0.0, 1.0), t2);
      n = normalize(n + vec3(cx - cut, cy - cut, 0.0));
      vec3 cf = lit(p, n, mix(1.0, 6.0, cut), 1.0 - 0.65 * exp(-(TOP + 85.0 * k - p.y) / (10.0 * k))); return vec4(cf + BONE * cut * 0.55 * u_news, 1.0);
    }
    vec2 g = q.y > SP ? normalize(q - vec2(0.0, SP)) : vec2(sign(q.x), 0.0);
    if (ra < 17.0 && ra > 2.0) {      // the arch's own ring of stones, a groove run round it
      float sl = smoothstep(14.5, 16.5, ra) - (1.0 - smoothstep(3.5, 5.5, ra)) + smoothstep(7.0, 8.2, ra) * (1.0 - smoothstep(8.2, 9.6, ra)) - smoothstep(10.4, 11.8, ra) * (1.0 - smoothstep(11.8, 13.0, ra));
      float al = 1.12 - 0.5 * (1.0 - smoothstep(1.2, 2.4, abs(ra - 10.0)));
      float run = q.y > SP ? atan(q.y - SP, q.x) * (R + 10.0 * k) / (22.0 * k) : (q.y - SP) / (26.0 * k), jt = min(fract(run), 1.0 - fract(run)) * 22.0;
      al *= 1.0 - 0.34 * (1.0 - smoothstep(0.4, 1.2, jt));
      return vec4(lit(vec3(p.xy, -9.0 * k), normalize(vec3(g * sl * 0.9, -1.0)), al, 1.0), 1.0);
    }
    if (i > 3.5) {
      ao *= (1.0 - 0.55 * exp(-max(ra - 17.0, 0.0) / 5.0)) * (p.y > SP ? 1.0 - 0.4 * exp(-max(abs(p.x - pj) / k - 6.0, 0.0) / 5.0) : 1.0);
      return vec4(lit(p, n, 0.92 - 0.42 * joints(p.xy - vec2(mid(4.0), SP), vec2(58.0, 26.0) * k, 1.5 * k), ao), 1.0);
    }
    float bb = min(i, 3.0), cs = max(38.0 * k, 17.0), e = 0.8; vec2 o = p.xy - vec2(mid(bb), SP);
    vec3 cv = vec3(0.0); for (int j = 0; j < 3 + min(u_n, 0); j++) cv[j] = carve(o + (j == 0 ? vec2(0.0) : j == 1 ? vec2(e, 0.0) : vec2(0.0, e)), bb, cs);
    float c0 = cv.x, cx = cv.y, cy = cv.z;
    n = normalize(n + vec3(cx - c0, cy - c0, 0.0) * 1.5);
    ao *= 1.0 - 0.55 * exp(-max(ra - 17.0, 0.0) / 5.0);
    if (p.y > SP) ao *= 1.0 - 0.4 * exp(-max(abs(p.x - pj) / k - 6.0, 0.0) / 5.0);
    return vec4(lit(p, n, 1.0 - 0.42 * c0, ao), 1.0);
  }
  bool blind = i > 3.5 && u_five.y < 0.5, own = i > 3.5 && u_news > 0.5;      // (own: the hand's niche has a back of its own, no house behind it)
  // the glass's own bronze frame
  float fz = 1.0 * k, fd = arch(vec2(s.x * (1.0 + fz / F) - mid(i), s.y * (1.0 + fz / F))) / k;
  if (!blind && fd > -6.0 && fd <= 0.5) {
    vec2 g = q.y > SP ? normalize(q - vec2(0.0, SP)) : q.y < FL + 7.0 * k ? vec2(0.0, -1.0) : vec2(sign(q.x), 0.0);
    vec3 fnn = normalize(vec3(-g * (smoothstep(-3.6, -5.6, fd) - smoothstep(-2.4, -0.4, fd)), -1.0));
    float sp = pow(max(dot(reflect(rd, fnn), KEY), 0.0), 12.0);
    gP = vec3(p.xy, fz); gN = fnn; gW = vec3(0.34); return vec4(vec3(1.0, 0.93, 0.82) * (0.055 + 0.16 * max(fnn.y, 0.0) + 0.30 * sp) * fade(p), 1.0);
  }
  // THE HOLLOW: its back, its sides, its vault, its floor
  float dp = blind ? 16.0 * k : DEEP`+(BEYOND_ON?" * (own ? 0.62 : u_far.x > 0.0 ? 0.36 : 1.0)":"")+`, m = mid(i), z = dp; n = vec3(0.0, 0.0, -1.0);
  if (s.y < 0.0) { float t = (FL / s.y - 1.0) * F; if (t > 0.0 && t < z) { z = t; n = vec3(0.0, 1.0, 0.0); } }
  { float xs = s.x > 0.0 ? m + R : m - R, t = (xs / s.x - 1.0) * F; if (t > 0.0 && t < z && s.y * (1.0 + t / F) < SP) { z = t; n = vec3(s.x > 0.0 ? -1.0 : 1.0, 0.0, 0.0); } }
  { vec2 v = s - vec2(m, SP); float a = dot(s, s), b = dot(v, s), c = dot(v, v) - R * R, t = (-b + sqrt(max(b * b - a * c, 0.0))) / a * F; vec2 h = s * (1.0 + t / F); if (t > 0.0 && t < z && h.y > SP) { z = t; n = vec3(-normalize(h - vec2(m, SP)), 0.0); } }
  p = vec3(s * (1.0 + z / F), z);
  float in_ = arch(vec2(p.x - m, p.y)) / k;
  if (blind) {                        // the blind arch: the night's facts, cut in its back
    vec3 t2; float cx = said(pg + vec2(1.0, 0.0), t2), cy = said(pg - vec2(0.0, 1.0), t2);
    if (n.z < -0.5) n = normalize(n + vec3(cx - cut, cy - cut, 0.0));
    float sh = 1.0 - 0.62 * exp(in_ / 13.0) * step(n.z, -0.5);
    vec3 cb = lit(p, n, 0.62, sh) * mix(1.0, 3.0, cut); gW *= mix(1.0, 3.0, cut); return vec4(cb + BONE * cut * 0.44, 1.0);
  }
`+(BEYOND_ON?`  if (u_far.x > 0.0 && !own) {       // (no back: the house; over a water its light hangs in the air, and the stone at the sides has the far light on it)
    vec3 air = wcol(i) * exp(-max(p.y - lvl(i), 0.0) / (46.0 * k)) * step(FL + 2.0 * k, lvl(i));
    if (n.z < -0.5) return vec4(beyond(s) + air * 0.17, 0.0);
    vec2 q = sun(s); float a2 = 1.0 - 0.45 * joints(vec2(p.z, p.y), vec2(44.0, 22.0) * k, 1.5 * k), fc = max(dot(n.xy, -normalize(q)), 0.0);
    return vec4((lit(p, n, a2, 0.5) * 0.6 + BONE * u_far.y * 0.17 * a2 * (0.25 + 0.75 * fc) * exp(-length(q) / 0.75) * mix(0.35, 1.0, z / dp) + air * 0.30 * a2) * 0.85, 0.0);
  }
`:"")+`  float l = lvl(i), al = 1.0 - 0.55 * joints(vec2(n.z < -0.5 ? p.x : p.z, p.y), vec2(44.0, 22.0) * k, 1.5 * k);
  float ao2 = mix(0.45, 1.0, smoothstep(0.0, 30.0, -in_)) * mix(1.0, 0.5, z / dp);
  vec3 c = lit(p, n, al, (own ? 1.15 * mix(0.40, 1.0, smoothstep(0.0, 46.0, -in_)) : ao2 * 0.18)) * 0.75 + wcol(i) * 0.30 * exp(-max(p.y - l, 0.0) / (46.0 * k)) * (0.6 + 0.4 * max(-n.y, 0.0)) * (n.z < -0.5 ? 1.0 : 1.25) * step(FL + 2.0 * k, l) * (0.75 + 0.25 * al);
  gW *= 0.75 * 0.85;
  return vec4(c * 0.85, 0.0);
}
void main() {
  vec4 a = vec4(0.0); int n = u_n;
  for (int j = 0; j < n; j++) {
    gW = vec3(0.0); gM = 0.0; gP = vec3(0.0); gN = vec3(0.0, 0.0, -1.0);
    vec2 o = n < 2 ? vec2(0.5) : vec2(fract(0.5 + float(j) * 0.7549), fract(0.5 + float(j) * 0.5698)), f = floor(gl_FragCoord.xy) + o;
    vec4 c = stone(vec2(f.x, u_res.y - f.y) / u_q); if (gW.r + gW.g + gW.b > 0.0) c.rgb += gW * lamps(gP, gN);
`+(BEYOND_ON?`    if (u_far.y > 0.0 && c.a > 0.5 && c.r > 0.0) { vec2 pg = vec2(f.x, u_res.y - f.y) / u_q, q = sun(vec2(pg.x - u_eye.x, u_eye.y - pg.y)); vec2 v = vec2(pg.x - u_eye.x, u_eye.y - pg.y); float r = length(q), d = min(arch(vec2(v.x - mid(1.0), v.y)), arch(vec2(v.x - mid(2.0), v.y))) / u_k; c.rgb += BONE * u_far.y * (0.030 + 2.0 * c.r) * exp(-r * r / 0.075) * exp(-max(d, 0.0) / 6.5); }   // (the light comes round the pier's edges)
`:"")+(MASON_ON?`    // (the mason's chisel, in this one place too: on the stone, never on the words cut in it nor on iron)
    c.rgb *= mix(1.0, ${strokes("(gP.x + gP.z) / u_k","gP.y / u_k","1.0 / (u_q * u_k)","96.0",.24,"floor((gP.x - u_bay.x) / u_bay.y + 0.5) * 3.1 + floor(gP.y / (90.0 * u_k)) * 7.7")}, gM);
`:"")+`    c.rgb = max(c.rgb, c.r + c.g + c.b > 0.0 ? 0.0085 : 0.0);
    c.rgb /= 1.0 + 0.18 * max(c.r, max(c.g, c.b)); a += c;
  }
  o_ = a / float(n); o_.rgb *= u_on;
}`;const SIDE_FS=COMMON+MASON_FN+`uniform int u_n;
${CUT_FN}/** THE ROOM'S OWN WALL, a step behind the arcade and gone into the dark at its ends: the courses of the wall over the arches, and the stones the door's
 *  and the wheels' walls have, one in seven cut with a pillar's pattern. Its light is the arcade's lamp and what the waters throw */
vec3 beside(vec2 s) {
  float x_ = mid((u_bay.w - 1.0) * 0.5), w_ = u_bay.y * u_bay.w * 0.5 + 22.0 * u_k, k = u_k; vec2 p = s, b = vec2(176.0, 66.0), q = vec2(p.x - x_, p.y - TOP - 104.0 * k) / k;      // (the courses of the wall over the arches, SLAB_FS: the two are one wall)
  float r = floor(q.y / b.y), x = q.x / b.x + 0.5 * mod(r + 1.0, 2.0); vec2 id = vec2(floor(x), r), f = vec2(fract(x), fract(q.y / b.y)) * b, e = min(f, b - f); float j = min(e.x, e.y), h = h21(id + 5.3);
  vec3 n = normalize(vec3((e.x < e.y ? vec2(f.x < b.x * 0.5 ? -1.0 : 1.0, 0.0) : vec2(0.0, f.y < b.y * 0.5 ? -1.0 : 1.0)) * (1.0 - smoothstep(1.0, 3.2, j)) * 0.42, -1.0));
  float al = (0.70 + 0.34 * h21(id + 3.7)) * (1.0 - 0.60 * (1.0 - smoothstep(0.5, 1.7, j))) * (0.86 + 0.20 * vn(p / k * 0.09) + 0.14 * vn(p / k * 0.55));
`+(MASON_ON?`  al *= ${strokes("p.x / k","p.y / k","1.0 / (u_q * k)","96.0",.3,"id.x * 1.7 + id.y * 5.3")};
`:"")+`  if (h < 0.15 && j > 5.0) { float fam = floor(h / 0.0375), cs = 28.0, c0 = carve(f - 5.0, fam, cs), c1 = carve(f - 5.0 + vec2(0.0, 0.9), fam, cs); al *= 1.0 - 0.50 * c0; al += 0.42 * max(c1 - c0, 0.0); }
  // (the arcade stands before it: its shade lies on the stones beside it and over it)
  float dx = max(abs(p.x - x_) - w_ - 20.0 * k, 0.0) / k, dy = max(p.y - TOP - 103.0 * k, 0.0) / k, sh = 1.0 - 0.62 * exp(-max(dx, dy) / 22.0);
  vec2 l = vec2((p.x - x_ + 0.10 * w_) / (w_ * 1.12), (p.y - SP) / (420.0 * k)); float lamp = exp(-dot(l, l) * 1.25);
  float key = max(dot(n, vec3(-0.334, 0.782, -0.525)), 0.0) * 0.80 + 0.035;
  // (what the nearest water throws on it)
  float bi = bay(p.x), lt = lvl(bi), away = length(vec2(max(abs(p.x - mid(bi)) - R, 0.0), p.y - clamp(p.y, mix(FL, lt, 0.4), lt))) / k; vec3 glow = wcol(bi) * 30.0 / (away + 40.0) * smoothstep(300.0, 20.0, away) * step(FL + 2.0 * k, lt) * step(bi, 3.5 + u_five.y);
  return vec3(1.0, 0.985, 0.96) * 0.36 * al * key * sh * (lamp * 1.55 + 0.10) + glow * al * 0.16 * sh;
}
void main() {
  vec3 a = vec3(0.0); vec2 f = floor(gl_FragCoord.xy); int n = u_n;
  for (int j = 0; j < n; j++) { vec2 o = n < 2 ? vec2(0.5) : vec2(fract(0.5 + float(j) * 0.7549), fract(0.5 + float(j) * 0.5698)), pg = vec2(f.x + o.x, u_res.y - f.y - o.y) / u_q; a += beside(vec2(pg.x - u_eye.x, u_eye.y - pg.y)); }
  a /= float(n); a /= 1.0 + 0.18 * max(a.r, max(a.g, a.b)); o_ = vec4(a + (h21(f + 0.3) - 0.5) / 200.0, 1.0);
}`;const WET_FS=COMMON+`
uniform sampler2D u_dry, u_sd; uniform float u_time, u_back, u_bare, u_side, u_head, u_news;`+(BEYOND_ON?" uniform vec2 u_far;":"")+`
/** the water in arch i, seen from the pane at p along rd */
vec3 water(vec3 p, vec3 rd, float i, float l) {
  float k = u_k, m = mid(i); vec3 W = wcol(i), r = refract(rd, vec3(0.0, 0.0, -1.0), 0.75);
  float tb = (DEEP - PANE) / r.z, tx = ((r.x > 0.0 ? m + R : m - R) - p.x) / (abs(r.x) < 1e-4 ? 1e-4 : r.x), tu = r.y > 0.0 ? (l - p.y) / r.y : 1e9, t = min(tb, min(tx, tu));
  vec3 q = p + r * t; q /= k;
  float dp = (l - p.y) / k, H = (l - FL) / k, cl = cld(i), g = mix(mix(0.045, 0.19, cl), mix(0.56, 0.74, cl), exp(-dp / ((26.0 + 0.26 * H) * (1.0 + 0.35 * cl)))) + 0.15 * exp(-dp / 10.0);
  // the light's web on the back wall, drifting
  vec2 cq = vec2((q.x + q.z * 0.6) * 0.050 + 0.10 * sin(u_time * 0.31 + i), q.y * 0.030 + i * 7.0 + u_time * 0.055);
  cq += 0.55 * vec2(vn(cq * 1.3 + 3.0 + u_time * 0.06), vn(cq * 1.3 + 9.0 - u_time * 0.05));
  float cu = pow(1.0 - abs(vn(cq) * 2.0 - 1.0), 7.0) + 0.7 * pow(1.0 - abs(vn(cq * 1.9 + 4.0) * 2.0 - 1.0), 7.0);
  float px = p.x / k, ray = vn(vec2((px + dp * 0.16) * 0.055 + i * 3.0, 1.7 + u_time * 0.11)) * vn(vec2((px - dp * 0.10) * 0.021 + i * 5.0, 4.2 - u_time * 0.07));
  float bl = t == tb ? 1.0 - 0.07 * joints(q.xy, vec2(44.0, 22.0), 1.8) : 0.90;
  float s = g * (0.70 + 1.10 * ray) * bl * (1.0 + (t == tb ? 1.15 : 0.8) * cu * exp(-dp / 110.0));
  if (t == tu) s = g * 1.25;
`+(ONEHAND_ON?`  // (the money that clears burns down to its foot: its web goes on, and what is deep is ember, not brown)
  float dn = dp * min(1.0, 300.0 / max(H, 1.0));      // (measured on its own height: a phone's arch is three times as tall)
  s = s * (1.0 - 0.36 * cl * smoothstep(50.0, 190.0, dn)) + cl * bl * 0.23 * cu * smoothstep(30.0, 120.0, dn) * exp(-dn / 330.0) + cl * bl * 0.055 * smoothstep(300.0, 700.0, H) * (0.5 + ray);
  W = mix(W, vec3(1.0, 0.52, 0.32) * ltd(i), 0.66 * cl * smoothstep(20.0, 230.0, dn));
`:"")+`  return W * s * mix(0.62, 1.0, smoothstep(R, R - 34.0 * k, abs(p.x - m)));
}
/** the wall as it stands at a point of the window, its glass filled */
vec3 look(vec2 pg, bool calm) {
  vec2 uv = vec2(pg.x, u_res.y / u_q - pg.y) * u_q / u_res; vec4 d = texture(u_dry, uv);
  if (d.a > 0.995) return u_side < 0.5 ? d.rgb : d.rgb + textureLod(u_sd, uv, 0.0).rgb * u_on * (u_head > 0.5 ? smoothstep(0.0, 190.0 * u_k, pg.y - (u_eye.y - TOP) + 104.0 * u_k) : 1.0) * (1.0 - smoothstep(0.0, 0.0078 * u_on + 1e-5, max(d.r, max(d.g, d.b))));
  float k = u_k; vec2 s = vec2(pg.x - u_eye.x, u_eye.y - pg.y); vec3 p = vec3(s * (1.0 + PANE / F), PANE), rd = normalize(vec3(s, F));
  float i = min(bay(p.x), 3.0 + step(0.5, u_five.y)), l = lvl(i), gx = (p.x - mid(i)) / R, on = step(FL + 2.0 * k, l), wl = l + 1.4 * k * sin(p.x / k * 0.052 + i + u_time * 1.7) * on;
  vec3 c = d.rgb, hot = mix(BONE, ACC * 1.15, cld(i)) * (u_news > 0.5 ? pow(ltd(i), 0.38) : ltd(i));      // (HOMELIT: a lost water is dark, its surface still says how near it came)
  if (calm) {                                     // turned over in the black water: its light alone, no web and no pane
    float dp = max(l - p.y, 0.0) / k;
    if (on > 0.0) c = p.y < l ? wcol(i) * (mix(mix(0.045, 0.19, cld(i)), 0.62, exp(-dp / (26.0 + 0.26 * (l - FL) / k))) + 0.30 * exp(-dp / 6.0)) * u_on : c;
    return mix(c, d.rgb, d.a);
  }
  if (on > 0.0 && p.y < wl) c = water(p, rd, i, l) * u_on;
  else if (on > 0.0 && rd.y < 0.0) {            // over it, looking down: the surface itself, front to back
    float z = (l / s.y - 1.0) * F; if (z > PANE && z < DEEP) { vec2 q = vec2(s.x * (1.0 + z / F), z) / k; c = wcol(i) * (1.0 - 0.56 * u_bare) * (0.62 + 0.34 * vn(q * mix(vec2(0.09, 0.16), vec2(0.030, 0.045), u_bare) + u_time * vec2(0.3, 0.2))) * mix(1.15, 0.75, (z - PANE) / DEEP) * u_on;
`+(BEYOND_ON?`      if (u_far.x > 0.0) {   // (the house behind it lies in it too: no lid any more, and its far edge is gone)
        float bk = (z - PANE) / (DEEP - PANE), my = 2.0 * l / (1.0 + DEEP / F) - s.y; vec2 mu = vec2(pg.x + (vn(vec2(q.x * 0.05, q.y * 0.4 + u_time * 0.6)) - 0.5) * 12.0 * k * (1.0 - 0.8 * bk), u_res.y / u_q - u_eye.y + my) * u_q / u_res;
        vec4 mr = textureLod(u_dry, mu, 0.0); c = c * mix(1.0, 0.16, smoothstep(0.05, 0.85, bk)) + mr.rgb * (1.0 - mr.a) * mix(0.18, 0.50, bk) * u_on;
      }
`:"")+`    }
  }
  if (on > 0.0) { float e = abs(p.y - wl) / k, q1 = 1.0 / (u_q * k); c = mix(c, hot * 1.05 * u_on, 1.0 - smoothstep(0.9, max(2.0, 0.9 + q1), e)); c += hot * 0.20 * exp(-e / 7.0) * u_on; }
  float gy = p.y / k * 0.0004;                  // the pane: two long lights on it
  c += (0.085 * smoothstep(0.05, 0.0, abs(gx + 0.66 - gy) - 0.050) + 0.035 * smoothstep(0.02, 0.0, abs(gx - 0.70 - gy) - 0.012)) * BONE * u_on * (u_bare > 1.5 ? 0.30 : 1.0);
  c /= 1.0 + 0.18 * max(c.r, max(c.g, c.b));
  return mix(c, d.rgb, smoothstep(0.0, 1.0, d.a));
}
/** how much of a pixel one of the wall's own boxes covers: its face, d in front of the wall */
float slab(vec2 s, vec2 c, vec2 h, float d) { vec2 q = h - abs(s * (1.0 - d / F) - c); return clamp(min(q.x, q.y) * u_q + 0.5, 0.0, 1.0); }
void main() {
  vec2 pg = vec2(gl_FragCoord.x, u_res.y - gl_FragCoord.y) / u_q; float k = u_k, f = F / (F - 20.0 * k), wy = u_eye.y - WL * f;
  if (u_bare > 0.5) {      // on the table: the wall as it stands on the stone, clear air round it
    vec2 s = vec2(pg.x - u_eye.x, u_eye.y - pg.y); float x = u_bay.x + u_bay.y * (u_bay.w - 1.0) * 0.5, w = u_bay.y * u_bay.w * 0.5 + 22.0 * k, m = 0.0;
    m = slab(s, vec2(x, (TOP + FL + 87.0 * k) * 0.5), vec2(w, (TOP - FL + 111.0 * k) * 0.5), 0.0);
    for (int i = 0; i < 2; i++) { float o = i == 0 ? 0.0 : 1.0; m = max(m, max(slab(s, vec2(x, TOP + 94.0 * k), vec2(w + 20.0 * k, 9.0 * k), 32.0 * k * o), max(slab(s, vec2(x, TOP + 43.0 * k), vec2(w + 12.0 * k, 5.0 * k), 22.0 * k * o), slab(s, vec2(x, FL - 6.0 * k), vec2(w + 20.0 * k, 6.0 * k), 32.0 * k * o)))); }
    o_ = vec4(max(look(pg, false), 0.0) + (h21(gl_FragCoord.xy) - 0.5) / 170.0, 1.0) * m; o_.rgb = max(o_.rgb, 0.0); return;
  }
  vec3 c;
  if (pg.y < wy) c = look(pg, false) + BG;
  else {
    // THE BLACK WATER it stands in: where the eye's ray meets it, how it lies there, and the wall turned over
    float sy = u_eye.y - pg.y, z = (WL / sy - 1.0) * F, far = -20.0 * k - z; vec2 w = vec2((pg.x - u_eye.x) * WL / sy, z) / k;
    float t = u_time;
    vec2 n = vec2((vn(w * vec2(0.035, 0.10) + vec2(0.0, t * 0.22)) - 0.5) * 0.10 + (vn(w * vec2(0.11, 0.30) + vec2(7.0, 7.0 - t * 0.35)) - 0.5) * 0.05, (vn(w * vec2(0.035, 0.10) + vec2(31.0, 31.0 + t * 0.2)) - 0.5) * 0.10);
    // (seven looks along the ripple: what stands there is drawn out down the water, never cut into rings)
    vec2 m = vec2(pg.x + 2.0 * n.x * far, 2.0 * wy - pg.y + 2.0 * n.y * far * 0.55), sp = vec2(0.012, 0.055) * far + vec2(0.3, 0.7);
    float gr = h21(gl_FragCoord.xy + 0.5) - 0.5; c = vec3(0.0);
    for (int j = 0; j < 7; j++) { float o = (float(j) - 3.0 + gr) / 3.0; vec2 a = m + sp * vec2(o * (mod(float(j), 2.0) < 0.5 ? 1.0 : -1.0), o); a.y = min(a.y, 2.0 * wy - a.y); c += look(vec2(a.x, min(a.y, wy - 0.5)), true); }
    c = c / 7.0 * u_back * exp(-far / (420.0 * k)) * mix(0.8, 1.0, smoothstep(0.0, 6.0, pg.y - wy)) + BG + vec3(0.004) * u_on;
    c *= mix(1.0, 0.75, smoothstep(0.72, 1.0, pg.y * u_q / u_res.y) * 0.6);
  }
  // nothing here ends on a hard edge: the picture is carried smaller than the window while the camera comes
  vec2 e = min(pg, u_res / u_q - pg) / (u_res / u_q);
  c = BG + (c - BG) * smoothstep(0.0, 0.03, e.x) * smoothstep(0.0, 0.06, e.y);
  c += (h21(gl_FragCoord.xy) - 0.5) / 140.0 * u_on;
  o_ = vec4(max(c, BG), 1.0);
}`;const SERIF='"Palatino Linotype",Palatino,"Iowan Old Style",Georgia,serif',MONO="ui-monospace,Menlo,Consolas,monospace";const SLAB_FS=COMMON+MASON_FN+`
uniform vec4 u_box[4]; uniform int u_boxes;  // the tablets, css px: left, top, width, height; how many
uniform vec4 u_all;                          // all of them together: where the lamp stands
uniform float u_wet;                         // where black water begins under the wall, css px; 0 = none
uniform vec2 u_joint;                        // where a course begins, so the courses meet the cornice under them
vec3 slab(vec2 pg) {
  float k = u_k, d = 1e4; vec4 u_pan = u_box[0]; vec2 c = vec2(0.0), q = vec2(1e4);
  for (int i = 0; i < 4; i++) { if (i >= u_boxes) break; vec4 b = u_box[i]; vec2 ci = b.xy + 0.5 * b.zw, qi = abs(pg - ci) - 0.5 * b.zw; float di = max(qi.x, qi.y) / k; if (di < d) { d = di; c = ci; q = qi; u_pan = b; } }
  vec2 g = q.x > q.y ? vec2(sign(pg.x - c.x), 0.0) : vec2(0.0, -sign(pg.y - c.y));
  vec3 n = vec3(0.0, 0.0, -1.0); float al = 1.0, ao = 1.0, W = u_res.x / u_q, H = u_res.y / u_q;
  // the lamp stands over the tablet's head, left of its middle, and dies to the ends of the wall
  vec2 l = (pg - vec2(u_all.x + 0.40 * u_all.z, u_all.y - 0.10 * H)) / vec2(0.62 * W, 0.72 * H); float lamp = 0.12 + 0.76 * exp(-dot(l, l) * 1.9);
  if (d > 0.0) {
    if (d < 25.0) {                          // the tablet's own moulding: a fillet, a groove, a round, and the arris down to it
      float s = smoothstep(21.0, 24.0, d) - (1.0 - smoothstep(0.6, 4.2, d)) * 1.3 + smoothstep(12.0, 13.6, d) * (1.0 - smoothstep(13.6, 15.4, d)) - smoothstep(16.0, 17.6, d) * (1.0 - smoothstep(17.6, 19.4, d));
      n = normalize(vec3(g * s * 0.95, -1.0)); al = 1.16 - 0.5 * (1.0 - smoothstep(1.2, 2.6, abs(d - 15.6)));
      // (it is laid of stones, as the arches' rings are: a mitre at each corner, a joint every two hands)
      float m = q.x > 0.0 && q.y > 0.0 ? abs(q.x - q.y) / k : 9.0, a = q.x > q.y ? pg.y - c.y : pg.x - c.x, L = q.x > q.y ? u_pan.w : u_pan.z, st = L / max(1.0, floor(L / (52.0 * k) + 0.5)), jt = abs(fract(a / st) - 0.5) * st / k;
      al *= 1.0 - 0.40 * (1.0 - smoothstep(0.4, 1.4, min(m, jt)));
    } else {
      vec2 s = vec2(176.0, 66.0) * k, p = vec2(pg.x - W * 0.5, pg.y - u_joint.y); float r = floor(p.y / s.y), x = p.x / s.x + 0.5 * mod(r, 2.0); vec2 id = vec2(floor(x), r), f = vec2(fract(x), fract(p.y / s.y)) * s / k;
      vec2 e = min(f, s / k - f); float j = min(e.x, e.y);
      al = (0.66 + 0.20 * h21(id + 3.7)) * `+strokes("p.x / k","p.y / k","1.0 / (u_q * k)","96.0",.3,"id.x * 1.7 + id.y * 5.3")+`; al *= 1.0 - 0.50 * (1.0 - smoothstep(0.5, 1.6, j));
      n = normalize(vec3((e.x < e.y ? vec2(f.x < 20.0 ? -1.0 : 1.0, 0.0) : vec2(0.0, f.y < 20.0 ? 1.0 : -1.0)) * (1.0 - smoothstep(1.2, 3.4, j)) * 0.38, -1.0));
      ao = 1.0 - 0.45 * exp(-(d - 25.0) / 9.0);
    }
  } else if (u_boxes > 0) {                  // the tablet: the darkest stone of the house, rubbed smooth; its rim throws its shade in
    vec2 u = pg - u_pan.xy, v = u_pan.xy + u_pan.zw - pg; float t = vn(pg / k * vec2(0.010, 0.016) + 3.0 * vn(pg / k * 0.006)), ve = pow(1.0 - abs(2.0 * t - 1.0), 14.0);
    al = 0.255 * (0.86 + 0.18 * vn(pg / k * 0.35)) + 0.030 * ve;
    ao = (1.0 - 0.80 * exp(-u.y / (15.0 * k))) * (1.0 - 0.62 * exp(-u.x / (11.0 * k))) * (1.0 - 0.25 * exp(-min(v.x, v.y) / (5.0 * k)));
  }
  al *= 0.36 * (0.86 + 0.2 * vn(pg / k * 0.09) + 0.14 * vn(pg / k * 0.55));
  float key = max(dot(n, vec3(-0.334, 0.782, -0.525)), 0.0) * 0.80 + 0.035;
  // (its foot goes into the shade of the cornice it stands on)
  return vec3(1.0, 0.985, 0.96) * al * key * ao * lamp * mix(0.30, 1.0, smoothstep(0.0, 120.0 * k, (u_wet > 0.0 ? u_wet : H) - pg.y)) + BG * 0.6;
}
/** the wall, or the black water under it and the wall turned over there, drawn out along the ripple */
vec3 place(vec2 pg) {
  if (u_wet <= 0.0 || pg.y < u_wet) return slab(pg);
  float far = pg.y - u_wet; vec2 w = vec2(pg.x, far * 3.0) / u_k; vec3 c = vec3(0.0);
  float n = (vn(w * vec2(0.030, 0.10)) - 0.5) * 0.24 + (vn(w * vec2(0.10, 0.30) + 7.0) - 0.5) * 0.12;
  for (int j = 0; j < 3; j++) { float o = float(j) - 1.0; c += slab(vec2(pg.x + n * far + o * (0.5 + far * 0.02), u_wet - far * (1.0 + n * 0.5) - o * (0.6 + far * 0.05) - 1.0)); }
  return c / 3.0 * 0.50 * exp(-far / (190.0 * u_k)) * smoothstep(0.0, 2.0, far) + BG;
}
void main() {
  vec3 a = vec3(0.0); vec2 f = floor(gl_FragCoord.xy);
  for (int j = 0; j < 4; j++) { vec2 o = vec2(fract(0.5 + float(j) * 0.7549), fract(0.5 + float(j) * 0.5698)); a += place(vec2(f.x + o.x, u_res.y - f.y - o.y) / u_q); }
  o_ = vec4(a / 4.0 + (h21(f) - 0.5) / 200.0, 1.0);
}`;export class ArchStage{static sources=[{vs:VS,fs:DRY_FS},{vs:VS,fs:WET_FS}];static SIDE=false;static beside=[{vs:VS,fs:SIDE_FS}];side=null;d={};static over=[{vs:VS,fs:SLAB_FS}];cv;ok=false;bare;g=null;dry=null;wet=null;wall={begun:null,pr:null,u:{}};u={};w={};tex=[];fb=null;pen=document.createElement("canvas");sideKey="";sideSize="";key="";size="";wordKey="";figKey="";moved=0;wr=[0,0,1,1];fr=[0,0,1,1];begun=null;constructor(bare=false,later=false){this.bare=bare;this.cv=document.createElement("canvas");this.cv.setAttribute("aria-hidden","true");this.g=this.cv.getContext("webgl2",{antialias:false,alpha:bare});if(this.g)this.begun=begin(this.g,ArchStage.SIDE&&!bare?[...ArchStage.sources,...ArchStage.beside]:ArchStage.sources);if(!later)this.finish(true)}finish(wait=false){const g=this.g,b=this.begun;if(!g||!b)return true;if(!wait&&!b.can)return true;if(!wait&&!b.done())return false;this.begun=null;try{this.dry=b.take(0,this.u);this.wet=b.take(1,this.w);if(ArchStage.SIDE&&!this.bare)this.side=b.take(2,this.d);g.bindVertexArray(g.createVertexArray());g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);for(let i=0;i<(this.side?4:3);i++){const t=g.createTexture();this.tex.push(t);g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,t);g.texImage2D(g.TEXTURE_2D,0,g.RGBA8,1,1,0,g.RGBA,g.UNSIGNED_BYTE,null);for(const[p,v]of[[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D,p,v)}this.fb=g.createFramebuffer();this.ok=true}catch(e){console.warn("the arches are unavailable:",e)}return true}static PIC=null;seen=false;pic(){const g=this.g,P=ArchStage.PIC;if(this.seen||!g||!P)return;g.activeTexture(g.TEXTURE4);g.bindTexture(g.TEXTURE_2D,g.createTexture());g.texImage2D(g.TEXTURE_2D,0,g.R8,g.RED,g.UNSIGNED_BYTE,P);g.generateMipmap(g.TEXTURE_2D);for(const[p,v]of[[g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D,p,v);this.seen=true}get lost(){return!this.g||this.g.isContextLost()}words(S,A,q){const g=this.g,k=S.k,xm=S.x0+S.pitch*(S.n-1)/2,hw=S.pitch*S.n/2+22*k;const x=Math.floor(xm-hw),y=Math.floor(S.carved?S.top-90*k:S.foot),w=Math.ceil(hw*2),h=Math.ceil(S.water-y);this.wr=[x,y,w,h];const c=this.pen;c.width=Math.round(w*q);c.height=Math.round(h*q);const p=c.getContext("2d");if(!p)return;p.fillStyle="#000";p.fillRect(0,0,c.width,c.height);p.setTransform(c.width/w,0,0,c.height/h,-x*c.width/w,-y*c.height/h);p.lineCap=p.lineJoin="round";p.textAlign="center";const ink=id=>{p.fillStyle=p.strokeStyle="rgb(255,"+Math.round(id*25.5)+",0)"};A.signs.forEach((d,i)=>{const z=S.signS*(PLANSIGN_ON?.92:i===2?.84:1),s=z/60;ink(i);p.save();p.translate(S.x0+i*S.pitch-z/2-(S.dx||0),S.signY-z/2+(i===2&&!PLANSIGN_ON?2*k:0));p.scale(s,s);p.lineWidth=Math.max(1.3,(i===1?1.7:2.1)*k)/s;drawSign(p,new Path2D(d));p.restore()});const line=(t,at,base,size,id,f=SERIF,b="")=>{ink(id);p.font=b+size.toFixed(2)+"px "+f;p.fillText(t,at,base)};if(A.names&&S.pitch>72){const s=Math.max(10.5,13*k);A.names.slice(0,A.signs.length).forEach((t,i)=>line(t,S.x0+i*S.pitch-(S.dx||0)-S.signS*.5-s*1.15,S.signY+s*.34,s,i,MONO))}if(S.carved){const s=Math.max(PHONEFIX_ON?14.5:12.5,18*k);line(A.head,xm,S.top-66.5*k+s*.31-(PHONEFIX_ON?Math.max(0,s-18*k)*.6:0),s,4)}if(A.hand!==void 0&&S.n>4)line(A.hand,S.x0+4*S.pitch,S.signY+4*k,Math.max(11,14.5*k),8,MONO);else if(S.n>4){const cx=S.x0+4*S.pitch,head=S.top+S.r*.4,foot=S.foot-9*k;const two=t=>{const v=t.split(" ");let best=[t],m=1e9;for(let i=1;i<v.length;i++){const a=[v.slice(0,i).join(" "),v.slice(i).join(" ")],e=Math.max(p.measureText(a[0]).width,p.measureText(a[1]).width);if(e<m){m=e;best=a}}return best};for(let z=1;z>.5;z-=.05){const fs=Math.max(10,16.5*k*z),lh=fs*1.28,gap=lh*.86,high=n2=>n2*lh*2+(n2-1)*gap;const y0=S.bar-lh*1.35,y1=S.bar+lh*1.95,over=[1,0,2].find(n2=>y0-(n2?high(n2):-lh*.4)>=(n2?head:S.top+S.r*.24)&&y1+high(3-n2)<=foot);if(over===void 0&&z>.56&&fs>10)continue;const n=over??(S.bar-head<foot-S.bar?0:2);p.font=fs+"px "+SERIF;const F=A.facts.map(two);const block=(from,to,at)=>{let y2=at;for(let i=from;i<to;i++){F[i].forEach((t,j)=>line(t,cx,y2+(j+.76)*lh,fs,6+i));y2+=lh*2+gap}};line(A.barWord,cx,S.bar+lh*1.42,fs,5);line(A.bar,cx,S.bar+lh*.4,Math.max(15,24*k*z),5,MONO,"600 ");if(n)block(0,n,y0-high(n)-gap*.15);block(n,3,y1+Math.min(gap*.7,Math.max(0,foot-y1-high(3-n))*.4));break}}g.activeTexture(g.TEXTURE1);g.texImage2D(g.TEXTURE_2D,0,g.RGBA8,g.RGBA,g.UNSIGNED_BYTE,c)}figs(S,A,q){const g=this.g,w=S.pitch*A.figs.length,h=Math.ceil(A.ends?S.water-S.figY+S.figS:S.figS*1.3),x=S.x0-S.pitch/2,y=S.figY-S.figS;this.fr=[x,y,w,h];const c=this.pen;c.width=Math.round(w*q);c.height=Math.round(h*q);const p=c.getContext("2d");if(!p)return;p.fillStyle="#000";p.fillRect(0,0,c.width,c.height);p.setTransform(c.width/w,0,0,c.height/h,0,0);p.fillStyle="#fff";p.textAlign="center";p.font="600 "+S.figS.toFixed(2)+"px "+MONO;A.figs.forEach((t,i)=>p.fillText(t,S.pitch*(i+.5)+(i<4?S.dx||0:0),S.figS));if(A.ends){const room=S.pitch-16;let z=Math.max(9.5,13*S.k);p.font=z+"px "+MONO;for(const e of A.ends){const m=p.measureText(e.t).width;if(m>room){z*=room/m;p.font=z+"px "+MONO}}A.ends.forEach((e,i)=>{if(e.on>0){const c2=Math.round(255*e.on);p.fillStyle="rgb("+c2+","+c2+","+c2+")";p.fillText(e.t,S.pitch*(i+.5),S.figS+Math.max(12.5,18.5*S.k))}})}g.activeTexture(g.TEXTURE2);g.texImage2D(g.TEXTURE_2D,0,g.RGBA8,g.RGBA,g.UNSIGNED_BYTE,c)}frame(sec,S,A,L){const g=this.g;if(!g||!this.dry||!this.wet||S.W<8||S.H<8)return;const q=Math.min(devicePixelRatio||1,2),w=Math.round(S.W*q),h=Math.round(S.H*q);if(this.cv.width!==w||this.cv.height!==h){this.cv.width=w;this.cv.height=h}const seat=[w,h,S.k,S.x0,S.pitch,S.r,S.n,S.top,S.foot,S.water,S.bar].map(v=>v.toFixed(2)).join(" ");const wk=seat+"|"+[A.head,A.bar,A.barWord,...A.facts,A.hand??"",...A.names||[]].join("|")+S.signY.toFixed(1)+" "+S.signS.toFixed(1),fk=seat+"|"+S.figY.toFixed(1)+A.figs.join("|")+(A.ends?A.ends.map(e=>e.t+e.on.toFixed(2)).join("|"):"");if(wk!==this.wordKey){this.wordKey=wk;this.key="";this.words(S,A,q)}if(fk!==this.figKey){this.figKey=fk;this.key="";this.figs(S,A,q)}const ex=S.x0+S.pitch*(S.n-1)/2+L.ex,ey=S.foot-(S.foot-S.top)*.46+L.ey;const both=(p,u)=>{g.useProgram(p);g.uniform2f(u.u_res,w,h);g.uniform1f(u.u_q,q);g.uniform1f(u.u_k,S.k);g.uniform2f(u.u_eye,ex,ey);g.uniform1f(u.u_on,L.on);g.uniform4f(u.u_bay,S.x0-ex,S.pitch,S.r,S.n);g.uniform4f(u.u_y,ey-S.top,ey-S.foot,ey-S.water,ey-S.bar);g.uniform4f(u.u_lv,ey-L.lvl[0],ey-L.lvl[1],ey-L.lvl[2],ey-L.lvl[3]);g.uniform4fv(u.u_cl,L.cleared.map(c=>c?1:0));g.uniform4fv(u.u_lit,L.lit||[1,1,1,1]);const f=L.five;g.uniform4f(u.u_five,f?ey-f.lvl:0,f?1:0,f&&f.cleared?1:0,f?f.lit:0)};g.viewport(0,0,w,h);const now=performance.now(),far=BEYOND_ON&&(this.seen||ArchStage.PIC)?L.far||[.4,.8]:[0,0];const key=[seat,L.lvl.map(v=>v.toFixed(1)),L.cleared,L.said,L.lit?L.lit.map(v=>v.toFixed(2)):"",L.five?[L.five.lvl.toFixed(1),L.five.lit.toFixed(2),L.five.cleared]:"",[L.on,L.rod,L.head,L.word,...L.sign,...L.fact].map(v=>v.toFixed(2)),Number(L.news||0),L.ex.toFixed(1),L.ey.toFixed(1),far.join(" ")].join(" ");const move=key!==this.key;if(move||this.moved>0&&now-this.moved>90){this.key=key;this.moved=move?now:0;g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,this.tex[0]);if(this.size!==w+" "+h){this.size=w+" "+h;g.texImage2D(g.TEXTURE_2D,0,g.RGBA8,w,h,0,g.RGBA,g.UNSIGNED_BYTE,null)}g.bindTexture(g.TEXTURE_2D,null);g.bindFramebuffer(g.FRAMEBUFFER,this.fb);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,this.tex[0],0);const u=this.u;both(this.dry,u);g.uniform1i(u.u_words,1);g.uniform1i(u.u_figs,2);g.uniform4fv(u.u_wr,this.wr);g.uniform4fv(u.u_fr,this.fr);g.uniform1f(u.u_cells,A.figs.length);g.uniform1f(u.u_rod,L.rod);g.uniform1f(u.u_news,Number(L.news||0));g.uniform1i(u.u_n,move?3:6);if(BEYOND_ON){this.pic();g.uniform2f(u.u_far,far[0],far[1]);g.uniform1i(u.u_pic,4)}g.uniform1fv(u.u_show,[...L.sign,L.head,L.word,...L.fact]);g.uniform4fv(u.u_said,L.said.map(c=>c?1:0));g.drawArrays(g.TRIANGLE_STRIP,0,4);if(this.side){const sk=[seat,L.ex.toFixed(1),L.ey.toFixed(1),L.lvl.map(v=>v.toFixed(0)),L.lit?L.lit.map(v=>v.toFixed(2)):"",L.five?L.five.lvl.toFixed(0)+L.five.lit.toFixed(2):""].join(" ");if(sk!==this.sideKey||!move){this.sideKey=sk;g.activeTexture(g.TEXTURE3);g.bindTexture(g.TEXTURE_2D,this.tex[3]);if(this.sideSize!==this.size){this.sideSize=this.size;g.texImage2D(g.TEXTURE_2D,0,g.RGBA8,w,h,0,g.RGBA,g.UNSIGNED_BYTE,null)}g.bindTexture(g.TEXTURE_2D,null);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,this.tex[3],0);both(this.side,this.d);g.uniform1i(this.d.u_n,move?1:5);g.drawArrays(g.TRIANGLE_STRIP,0,4);g.bindTexture(g.TEXTURE_2D,this.tex[3])}}g.bindFramebuffer(g.FRAMEBUFFER,null)}g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,this.tex[0]);both(this.wet,this.w);g.uniform1f(this.w.u_side,this.side?1:0);g.uniform1f(this.w.u_news,Number(L.news||0));g.uniform1f(this.w.u_head,L.home?1:0);g.uniform1i(this.w.u_sd,this.side?3:0);g.uniform1i(this.w.u_dry,0);g.uniform1f(this.w.u_time,sec%6283);g.uniform1f(this.w.u_back,L.back);g.uniform1f(this.w.u_bare,this.bare?L.dry?2:1:0);if(BEYOND_ON)g.uniform2f(this.w.u_far,far[0],far[1]);g.drawArrays(g.TRIANGLE_STRIP,0,4)}overAhead(){if(this.g&&!this.wall.begun&&!this.wall.pr)this.wall.begun=begin(this.g,ArchStage.over)}over(into,W,H,pans,k,wet=0){const g=this.g;if(!g||!this.ok||this.lost||W<8||H<8)return false;try{if(!this.wall.pr){this.overAhead();const b=this.wall.begun;this.wall.pr=b.take(0,this.wall.u);this.wall.begun=null}}catch(e){console.warn("the wall over the arches is unavailable:",e);return false}const q=Math.min(devicePixelRatio||1,2),w=Math.round(W*q),h=Math.round(H*q),was=[this.cv.width,this.cv.height],u=this.wall.u;this.cv.width=w;this.cv.height=h;this.key="";g.bindFramebuffer(g.FRAMEBUFFER,null);g.viewport(0,0,w,h);g.useProgram(this.wall.pr);g.uniform2f(u.u_res,w,h);g.uniform1f(u.u_q,q);g.uniform1f(u.u_k,k);g.uniform2f(u.u_joint,0,wet||H);g.uniform1f(u.u_wet,wet);const at=pans.slice(0,4),one=at.length?at:[[W*.1,H*.25,W*.8,H*.6]],x0=Math.min(...one.map(p=>p[0])),y0=Math.min(...one.map(p=>p[1]));g.uniform1i(u.u_boxes,at.length);g.uniform4fv(u.u_box,new Float32Array(16).map((_,i)=>at[i>>2]?.[i&3]??0));g.uniform4f(u.u_all,x0,y0,Math.max(...one.map(p=>p[0]+p[2]))-x0,Math.max(...one.map(p=>p[1]+p[3]))-y0);g.drawArrays(g.TRIANGLE_STRIP,0,4);into.width=w;into.height=h;const x=into.getContext("2d");if(x)x.drawImage(this.cv,0,0);this.cv.width=was[0];this.cv.height=was[1];return!!x}rest(){const g=this.g;this.cv.remove();this.cv.width=this.cv.height=1;this.key=this.size=this.sideSize=this.sideKey=this.wordKey=this.figKey="";if(g)for(let i=0;i<this.tex.length;i++){g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,this.tex[i]);g.texImage2D(g.TEXTURE_2D,0,g.RGBA8,1,1,0,g.RGBA,g.UNSIGNED_BYTE,null)}}}
