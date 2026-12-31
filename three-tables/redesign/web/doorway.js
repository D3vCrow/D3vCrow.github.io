const HALF=183,DR=146,DS=172,DW=30;export const WAY_TOP=DS+DR+DW;const TOP=505,TOP_MAX=860;const COMMON=`#version 300 es
precision highp float;
const float HALF = ${HALF}.0, DR = ${DR}.0, DS = ${DS}.0, DW = ${DW}.0;
uniform float u_top;
const vec3 BG = vec3(0.0196), LAMP = vec3(1.0, 0.955, 0.885);
float hash21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
// the ride's own ramp (stair.glsl)
vec3 inkRamp(float L) { float t = clamp((L - 10.0 / 255.0) / (210.0 / 255.0), 0.0, 1.0); return vec3(10.0 + 210.0 * t, 9.0 + 206.0 * t, 8.0 + 200.0 * t) / 255.0; }
// how far p is outside a door of half width r
float doorD(vec2 p, float r) { return p.y > DS ? length(p - vec2(0.0, DS)) - r : abs(p.x) - r; }
`;const VS="#version 300 es\nlayout(location=0) in vec2 q;void main(){gl_Position=vec4(q,0.,1.);}";const BAKE_FS=COMMON+MASON_FN+`
uniform vec2 u_mid; uniform float u_s; uniform vec3 u_say; out vec4 c;
const float F = 1100.0, CY = 300.0;
// the four pillars' cuts (the ride's wall, stair.glsl)
`+PLAN_FN+`float relief(float fam, vec2 q, float px, float th) {
    float d;
    `+planSet("q","0.0","fam")+`if (fam < 0.5)      { float a = length(q), b = length(1.0 - q); d = min(min(abs(a - 0.333), abs(a - 0.667)), min(abs(b - 0.333), abs(b - 0.667))); }
    else if (fam < 1.5) { float a = q.x + q.y; d = min(min(abs(a - 0.333), abs(a - 0.667)), min(abs(a - 1.333), abs(a - 1.667))) * 0.707; }
    else if (fam < 2.5) { d = min(abs(q.y - 0.333), abs(q.y - 0.667)); }
    else                { float l = length(min(q, 1.0 - q)); d = min(abs(l - 0.333), min(abs(l - 0.140) + 0.012, abs(l - 0.500) + 0.018)); }
    return 1.0 - smoothstep(th * px - 0.6, th * px + 0.6, d * px);
}
vec2 turn(float fam, vec2 id, vec2 q) { if (fam < 1.5) { if (hash21(id + 3.0) < 0.5) q.x = 1.0 - q.x; } else if (fam < 2.5 && mod(id.x + id.y, 2.0) < 0.5) q = q.yx; return q; }
float carve(float fam, vec2 p, float cell, float px, float th) {
    vec2 t = p / cell, id = floor(t), q = turn(fam, id, fract(t)); float s = cell * px;
    float cu = relief(fam, q, s, th), lp = relief(fam, clamp(q + vec2(0.0, 2.0 / s), 0.0, 1.0), s, th);
    return 1.0 - 0.60 * cu + 1.3 * max(0.0, lp - cu);
}
#ifdef DEEP
const float VAULT = 300.0;                                // how far the passage goes back; it narrows and lowers on its way, so its ceiling is seen
float vaultD(vec2 r, float z) { float k = max(z - 46.0, 0.0), rr = DR - k * 0.115, ds = DS - k * 0.10; return r.y > ds ? length(r - vec2(0.0, ds)) - rr : abs(r.x) - rr; }
// the arch's cut: a keystone at the crown, a band where the arch springs, a foot at the water; x = how far out, y = which
vec2 trim(vec2 q, float inner) {                        // inner: the side toward the other door, where nothing stands out
    vec2 r = q - vec2(0.0, DS); float l = length(r), an = abs(atan(r.x, r.y));
    if (q.y > DS && an < 0.098 + (l - DR) * 0.0006 && l > DR && l < DR + DW + 13.0) return vec2(min(min(l - DR, DR + DW + 13.0 - l), (0.098 + (l - DR) * 0.0006 - an) * l), 1.0);
    float x = abs(q.x);
    float o = DR + DW + (inner > 0.5 ? 0.0 : 6.0);
    if (abs(q.y - DS + 9.0) < 9.0 && x > DR && x < o) return vec2(min(min(x - DR, o - x), 9.0 - abs(q.y - DS + 9.0)), 2.0);
    if (q.y < 17.0 && x > DR && x < o) return vec2(min(min(x - DR, o - x), 17.0 - q.y), 3.0);
    return vec2(0.0);
}
#endif
vec4 at(vec2 s) {
    if (s.y < 0.0 || s.y > u_top) return vec4(0.0);
    float sx = s.x < 0.0 ? -1.0 : 1.0; vec2 q = vec2(s.x - sx * HALF, s.y); float e = doorD(q, DR);
#ifdef DEEP
    vec2 tr = trim(q, q.x * sx < 0.0 ? 1.0 : 0.0);
    if (tr.y > 0.0) {                                    // the keystone, the band, the foot: a raised stone, light on its upper edge
        float hi = smoothstep(0.0, 1.0, tr.x) * (1.0 - smoothstep(1.2, 3.4, tr.x)), L = 0.36 * smoothstep(0.0, 1.1, tr.x);
        float up = tr.y < 1.5 ? step(DR + DW * 0.5, length(q - vec2(0.0, DS))) : tr.y < 2.5 ? step(DS - 9.0, q.y) : step(9.0, q.y);
        L += hi * (up > 0.5 ? 0.26 : -0.14);
        if (tr.y < 1.5) { vec2 k = q - vec2(0.0, DS + DR + DW * 0.5 + 2.0); float r = length(k); L *= 1.0 - 0.45 * (1.0 - smoothstep(0.7, 1.5, abs(r - 6.6))) - 0.45 * (1.0 - smoothstep(0.7, 1.5, abs(r - 2.6))); }
        return vec4(sqrt(max(L, 0.0)), 0.0, 0.0, 1.0);
    }
#endif
    if (e >= 0.0 && e < DW) {
        float an = q.y > DS ? atan(q.y - DS, q.x) * (DR + 15.0) / 26.0 : q.y / 26.0 + 0.5, j = abs(fract(an) - 0.5);
        float L = 0.33 * (0.75 + 0.35 * hash21(vec2(floor(an), (sx < 0.0 ? 0.0 : 1.0) + (q.x > 0.0 && q.y <= DS ? 7.0 : 0.0)))) * (1.0 - 0.7 * smoothstep(0.45, 0.5, j)) * `+strokes("an * 26.0","e","1.0 / u_s","96.0",.26,"floor(an) + 40.0 * sx")+`;
#ifdef DEEP
        // every stone's edges are cut: light on the side toward the crown, dark on the other; one groove along the arch
        float w = (fract(an) - 0.5) * 26.0 * (q.y > DS && q.x < 0.0 ? -1.0 : 1.0);
        L += 0.11 * smoothstep(8.2, 10.4, w) * (1.0 - smoothstep(11.2, 12.2, w)); L *= 1.0 - 0.30 * smoothstep(8.0, 11.0, -w);
        L *= 1.0 - 0.55 * (1.0 - smoothstep(0.5, 1.5, abs(e - DW + 6.5))); L += 0.09 * (1.0 - smoothstep(0.5, 1.5, abs(e - DW + 4.9)));
#endif
        return vec4(sqrt(L * (0.7 + 0.3 * smoothstep(0.0, 40.0, q.y))), 0.0, 0.0, 1.0);
    }
    if (e < 0.0) {
        vec2 d = vec2(s.x, s.y - CY) / F;                 // the eye stands over the water between the two
        for (int k = 1; k <= 10; k++) { float z = float(k) * 4.6; vec2 r = q + d * z; if (r.y > 0.0 && abs(r.x) > DR || doorD(vec2(r.x, max(r.y, 0.0)), DR) > 0.0) {
#ifdef DEEP
                // the arch's own stones, carried round the corner into the passage
                float al = r.y > DS ? atan(r.y - DS, r.x) * (DR + 15.0) / 26.0 : r.y / 26.0 + 0.5, j = abs(fract(al) - 0.5) * 26.0;
                float dk = mix(0.20, 0.33, z / 46.0) + 0.05 * (hash21(vec2(floor(al), sx + 8.0)) - 0.5);
                return vec4(sqrt(mix(dk, 0.56, smoothstep(11.6, 12.6, j) * 0.8)), 0.0, 1.0, 0.0);
#else
                return vec4(0.0, mix(0.75, 0.95, z / 46.0), 0.0, 0.0);
#endif
            } }
#ifdef DEEP
        // the vault: where this ray meets the passage's wall, before its floor and before its end
        float zf = s.y < CY ? s.y * F / (CY - s.y) : 1e5, z1 = 46.0, vault = 0.0; bool met = false;
        for (int k = 0; k < 26; k++) { z1 += 10.0; if (z1 > VAULT || z1 > zf) break; vec2 r = q + d * z1; if (vaultD(vec2(r.x, max(r.y, 0.0)), z1) > 0.0) { met = true; break; } }
        if (met) {
            z1 -= 5.0; for (int k = 0; k < 4; k++) { vec2 r = q + d * z1; z1 += (vaultD(vec2(r.x, max(r.y, 0.0)), z1) > 0.0 ? -2.5 : 2.5) * exp2(-float(k)); }
            vec2 r = q + d * z1; float ds = DS - (z1 - 46.0) * 0.10, al = r.y > ds ? DS + atan(r.y - ds, abs(r.x)) * DR + (r.x < 0.0 ? 7.0 : 0.0) : r.y, co = floor((z1 - 46.0) / 42.0), fz = fract((z1 - 46.0) / 42.0) * 42.0, ft = fract(al / 34.0 + 0.5 * mod(co, 2.0)) * 34.0;
            vault = mix(0.36, 0.13, smoothstep(46.0, VAULT, z1)) + 0.07 * (hash21(vec2(co, floor(al / 34.0 + 0.5 * mod(co, 2.0)) + 60.0 * sx)) - 0.5);
            vault = mix(vault, 0.52, (1.0 - smoothstep(0.5, 1.6, min(min(fz, 42.0 - fz) * F / (F + z1) * 0.22, min(ft, 34.0 - ft)))) * 0.55);
            float rib = abs(z1 - 46.0 - 107.0); vault = mix(vault, vault * 0.55, 1.0 - smoothstep(9.0, 11.0, rib)); vault = mix(vault, 0.50, (1.0 - smoothstep(0.0, 3.0, abs(rib - 11.0))) * 0.7);
            return vec4(sqrt(vault), 0.0, 1.0, 0.0);
        }
#endif
        // its floor: flagstones going back into the light, seen from the same eye
        float dark = 0.0;
        if (s.y < 118.0) {
            float z = F * CY / (CY - s.y) - F, x = s.x * (F + z) / F, ro = floor(z / 74.0), fz = fract(z / 74.0) * 74.0, bx = x / 92.0 + 0.5 * mod(ro, 2.0) + 0.21 * sx, fx = fract(bx) * 92.0;
            float jz = min(fz, 74.0 - fz) * CY / (F + z), jx = min(fx, 92.0 - fx);
            float go = 1.0 - smoothstep(30.0, 108.0, s.y);
            dark = (0.17 + 0.07 * hash21(vec2(floor(bx), ro + 40.0 * sx))) * (0.25 + 0.75 * go) * (1.0 - smoothstep(66.0, 118.0, s.y));
            dark = mix(dark, 0.62, (1.0 - smoothstep(0.35, 1.05, min(jz, jx))) * (0.10 + 0.60 * go) * (1.0 - smoothstep(60.0, 104.0, s.y)));
            dark = max(dark, 0.30 * (1.0 - smoothstep(0.0, 2.4, s.y)));
        }
        return vec4(sqrt(dark), 0.0, 1.0, 0.0);
    }
    vec2 p = s; float row = floor(p.y / 49.0), bx = p.x / 98.0 + 0.5 * mod(row, 2.0), id = floor(bx), fx = fract(bx), fy = fract(p.y / 49.0);
    float j = min(min(fx, 1.0 - fx) * 98.0, min(fy, 1.0 - fy) * 49.0), h = hash21(vec2(id, row) + 9.0), L = 0.20 * (0.74 + 0.5 * h);
    // the question stands on plain stone, a little darker
    bool say = abs((row + 0.5) * 49.0 - u_say.x) < 24.5 + u_say.z && abs((id + 0.5 - 0.5 * mod(row, 2.0)) * 98.0) < 49.0 + u_say.y;
#ifdef DEEP
    if (abs((id + 0.5 - 0.5 * mod(row, 2.0)) * 98.0) < 99.0 && p.y < DS + DR) { say = true; L *= mix(0.72, 1.0, smoothstep(DS + DR - 90.0, DS + DR - 6.0, p.y)); }   // between the doors the stone is plain
#endif
    if (!say && hash21(vec2(id, row) + 31.0) < 0.36) L *= carve(floor(hash21(vec2(id, row) + 57.0) * 3.999), vec2(fx * 98.0, fy * 49.0), 24.5, max(1.0, u_s), 0.075);
`+(MASON_ON?`    L *= ${strokes("p.x","p.y","1.0 / u_s","96.0",.3,"id * 1.7 + row * 5.3")};
`:"")+`    L *= 1.0 - 0.75 * (1.0 - smoothstep(0.9, 2.2, j)); L += 0.10 * (1.0 - smoothstep(0.8, 2.6, (1.0 - fy) * 49.0 - 1.0));
    vec2 y = vec2(p.x / (u_say.y * 1.5), (p.y - u_say.x) / (u_say.z * 2.8)); L *= 1.0 - 0.72 * exp(-dot(y, y) * dot(y, y));
    L *= (1.0 - smoothstep(u_top - 200.0, u_top, p.y)) * (0.6 + 0.4 * smoothstep(0.0, 50.0, p.y));
    return vec4(sqrt(L), 0.0, 0.0, 0.0);
}
void main() {
    vec4 a = vec4(0.0);
    for (int n = 0; n < 16; n++) { vec2 o = vec2(fract(0.5 + float(n) * 0.7549), fract(0.5 + float(n) * 0.5698)); a += at((floor(gl_FragCoord.xy) + o - u_mid) / u_s); }
    c = a / 16.0;
}`;const LIVE_FS=COMMON+`
uniform sampler2D u_wall, u_objL, u_objR;
uniform vec2 u_mid, u_res; uniform float u_s, u_time, u_in;
// each drawing: red its ink (round it: its shadow), green its lines, blue how solid
// each side: its light, how far its arch is lit (0..1), how warm it is, its drawing's own strength
uniform vec4 u_l, u_r;
// each drawing's box in units: left, foot (under the water is minus), width, height
uniform vec4 u_bl, u_br;
out vec4 c;
float glow(vec2 p, float k) { return u_l.x * exp(-max(doorD(vec2(p.x + HALF, p.y), DR + DW), 0.0) * k) + u_r.x * exp(-max(doorD(vec2(p.x - HALF, p.y), DR + DW), 0.0) * k); }
vec4 obj(vec2 p, float bias) {                           // ink, line, how solid
    bool L = p.x < 0.0; vec4 b = L ? u_bl : u_br; if (b.z <= 0.0) return vec4(0.0);
    vec2 q = (p - b.xy) / b.zw; if (q.x < 0.0 || q.x > 1.0 || q.y < 0.0 || q.y > 1.0) return vec4(0.0);
    vec2 h = 0.25 / (b.zw * u_s); vec4 a = vec4(0.0);
    // the level is worked out here, not by the card: this runs in branches, where its own guess is undefined
    float lod = max(0.0, log2(float(L ? textureSize(u_objL, 0).x : textureSize(u_objR, 0).x) / (b.z * u_s)) + bias);
    for (int i = 0; i < 4; i++) { vec2 v = q + vec2(i % 2 == 0 ? -h.x : h.x, i < 2 ? -h.y : h.y); a += L ? textureLod(u_objL, v, lod) : textureLod(u_objR, v, lod); }
    return a * 0.25 * (L ? u_l.w : u_r.w);
}
vec3 inDoor(vec3 bg, vec4 o, vec4 l, float str) {        // the drawing: black lines on the lit stone, white in the dark
    float on = clamp(l.x, 0.0, 1.0), ink = max(o.r, o.g);
    vec3 paper = LAMP * mix(vec3(0.985, 0.965, 0.945), vec3(1.0, 0.95, 0.865), l.z) * (0.10 + 0.90 * on) * 0.97;
    vec3 lit = mix(paper, vec3(0.036, 0.033, 0.030), ink);
    vec3 dark = vec3(0.030) + vec3(0.86, 0.83, 0.77) * max(o.g * 0.88, (1.0 - o.r) * 0.33) * o.b;
    return mix(bg, mix(dark, lit, smoothstep(0.0, 1.0, on)), min(1.0, o.b) * str);
}
vec3 place(vec2 p, vec4 o) {                             // the wall over the water; o the drawing here, whose shadow lies on the floor
    vec3 air = BG + LAMP * 0.075 * glow(p, 0.013);
    if (p.y > u_top) return air;
    vec4 w = textureLod(u_wall, (p * u_s + u_mid) / u_res, 0.0); bool L = p.x < 0.0; vec4 l = L ? u_l : u_r;
    vec2 q = vec2(p.x + (L ? HALF : -HALF), p.y); float base = w.r * w.r, e = max(doorD(q, DR), 0.0);
    float wall = base * (0.10 + 1.15 * glow(p, 0.0105));
    // the arch: stone by stone from the water up both sides to the crown
    float up = q.y <= DS ? q.y : DS + atan(q.y - DS, abs(q.x)) * (DR + 15.0);
    float st = (floor(up / 26.0) + 0.5) * 26.0, fire = smoothstep(st - 10.0, st + 70.0, l.y * 520.0);
    float face = base * (0.55 + 0.75 * exp(-e * 0.09) * l.x + 1.75 * fire) + 0.75 * (1.0 - smoothstep(0.6, 2.0, e)) * step(-0.8, doorD(q, DR)) * l.x;
    vec3 col = max(inkRamp(mix(wall, face, w.a)), BG * (1.0 - w.a)) * mix(vec3(1.0), vec3(1.04, 0.97, 0.87), w.a * fire * 0.8);
    col = max(col, air * (1.0 - w.a));
    col = mix(col, inkRamp(l.x * 0.86) * mix(vec3(1.0), vec3(1.03, 0.97, 0.88), l.z), clamp(w.g / 0.84, 0.0, 1.0));
    vec2 g = (q - vec2(0.0, 120.0)) / vec2(230.0, 260.0);
    vec3 open = LAMP * mix(vec3(0.90, 0.885, 0.87), vec3(0.98, 0.915, 0.815), l.z) * l.x * (0.88 - 0.32 * dot(g, g)) + 0.018;
    open *= 1.0 - w.b * w.r * w.r;
    open *= 1.0 - 0.86 * o.r * (1.0 - o.b) * w.b * (1.0 - smoothstep(84.0, 124.0, p.y));
    return mix(air, mix(col, open, w.b), 1.0 - smoothstep(u_top - 160.0, u_top, p.y));   // the ramp's own black is lighter than the dark over the wall
}
void main() {
    vec2 p = (gl_FragCoord.xy - u_mid) / u_s; bool L = p.x < 0.0; vec4 l = L ? u_l : u_r; vec3 col;
    if (p.y >= 0.0) { vec4 o = obj(p, -1.0); col = inDoor(place(p, o), o, l, 1.0); }
    else {
        // the water: the place turned over at its line, bent by slow waves, going out with depth
        float d = -p.y, z = 330000.0 / (300.0 + d), x = p.x * z / 1100.0;
        float a = sin(z * 0.030 + x * 0.006 + u_time) + 0.6 * sin(z * 0.017 - x * 0.011 - u_time * 1.3) + 0.5 * sin(x * 0.021 + z * 0.041 + u_time * 0.7);
        vec2 m = vec2(p.x + a * 7.5 * d / (300.0 + d), d * (1.0 + 0.034 * a));
        if ((m.x < 0.0) != L) m.x = L ? -0.01 : 0.01;
        vec4 b = obj(m, 0.6); vec3 r = inDoor(place(m, b), b, l, 0.85);
        col = BG * 0.8 + (r - BG) * 0.62 * (0.78 * exp(-d / 150.0) + 0.05) + LAMP * 0.05 * glow(vec2(x, d * 0.5), 0.013) * exp(-d / 260.0);
        // what is still under the line
        vec2 u = vec2(p.x + sin(d * 0.19 + u_time * 1.3) * 5.0 + sin(d * 0.047 + u_time * 0.7) * 3.0, p.y);
        vec4 o = obj(u, 1.6); float f = 1.0 - d / 210.0;
        if (f > 0.0 && o.b > 0.0) { vec3 s = inDoor(col, o, vec4(l.x * 0.45, l.yzw), 1.0); col = mix(col, s, 0.46 * f); }
    }
#ifdef DEEP
    // the light spills a little over the arch, and dust drifts in it
    vec2 dq = vec2(p.x + (L ? HALF : -HALF), p.y);
    if (p.y > 0.0) {
        float de = doorD(dq, DR); col += LAMP * 0.085 * l.x * exp(-max(de, 0.0) * 0.045) * step(0.0, de);
        for (int i = 0; i < 9; i++) {
            float f = float(i) + (L ? 0.0 : 20.0), k = hash21(vec2(f, 3.0)), t = fract(u_time * (0.012 + 0.014 * k) + hash21(vec2(f, 9.0)));
            vec2 m = vec2((hash21(vec2(f, 5.0)) - 0.5) * 400.0 + 16.0 * sin(u_time * 0.31 + f * 2.1), 20.0 + 310.0 * t), v = dq - m;
            col += LAMP * 0.60 * l.x * sin(3.1416 * t) * (0.35 + 0.65 * k) * exp(-dot(v, v) / (0.7 + 1.6 * k)) * smoothstep(-6.0, 8.0, doorD(m, DR));
        }
    }
#endif
    vec2 e = gl_FragCoord.xy / u_res;
    col = mix(BG, col, (1.0 - 0.4 * smoothstep(0.90, 1.0, e.y)) * smoothstep(0.0, 0.10, e.y) * u_in);
    c = vec4(col + (hash21(floor(gl_FragCoord.xy)) - 0.5) / 110.0, 1.0);
}`;import{Scales}from"./scales.js";import{PLAN_FN,planSet}from"./plans.js";import{MASON_FN,MASON_ON,strokes}from"./mason.js";import{Pans}from"./pans.js";const smooth=v=>{const t=v<0?0:v>1?1:v;return t*t*(3-2*t)};export class DoorWay{static VS=VS;static sources(deep){const on=s=>deep?s.replace("#version 300 es\n","#version 300 es\n#define DEEP 1\n"):s;return{bake:on(BAKE_FS),live:on(LIVE_FS)}}cv;ok=false;scales=null;g=null;vao=null;bake=null;live=null;wall=null;fb=null;objs=[{tex:null,id:""},{tex:null,id:""}];uB={};uL={};key="";s=1;top=TOP;mid=[0,0];li=[0,0];ar=[0,0];wa=[0,0];inn=0;constructor(deep=true){this.cv=document.createElement("canvas");this.cv.style.cssText="position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none";const g=this.cv.getContext("webgl2",{antialias:false,alpha:false});if(!g)return;try{const link=fs=>{const p=g.createProgram();for(const[ty,src2]of[[g.VERTEX_SHADER,VS],[g.FRAGMENT_SHADER,fs]]){const o=g.createShader(ty);g.shaderSource(o,src2);g.compileShader(o);g.attachShader(p,o)}g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))throw new Error(String(g.getProgramInfoLog(p)));return p};const src=DoorWay.sources(deep);this.bake=link(src.bake);this.live=link(src.live);this.vao=g.createVertexArray();g.bindVertexArray(this.vao);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);for(const n of["u_mid","u_s","u_say","u_top"])this.uB[n]=g.getUniformLocation(this.bake,n);for(const n of["u_wall","u_objL","u_objR","u_mid","u_res","u_s","u_time","u_in","u_top","u_l","u_r","u_bl","u_br"])this.uL[n]=g.getUniformLocation(this.live,n);this.fb=g.createFramebuffer();this.g=g;this.ok=true;this.cv.addEventListener("webglcontextlost",()=>{this.ok=false})}catch(e){console.warn("the doorway falls back to the water alone:",e)}}weigh(faces,face,first=false){if(!this.g||!this.ok)return false;try{this.scales=first?new Scales(this.g,faces,face):new Pans(this.g,faces,face);this.key=""}catch(e){console.warn("the scales fall back to the three plates:",e);this.scales=null}return!!this.scales}at=[1,0,0];gates(){const[u,wl,mid]=this.at;return wl>0?[-1,1].map(s=>({x:mid+s*HALF*u,top:wl-(DS+DR)*u,r:DR*u,foot:wl})):[]}where(){return this.at[1]>0?{apart:this.at[0]*2*HALF,line:this.at[1]}:null}course(y){const[u,wl,mid]=this.at,r=Math.floor((wl-y)/u/49);return{top:wl-(r+1)*49*u,h:49*u,mid,first:(Math.abs(r%2)?49:98)*u,step:98*u}}size(W,H,dpr,wl,xL,xR,say){const g=this.g;if(!g||!this.ok)return;const u=(xR-xL)/(2*HALF);this.at=[u,wl,(xL+xR)/2];const key=[W,H,dpr,wl,xL,xR,say.y,say.hw].map(v=>v.toFixed(1)).join();if(key===this.key)return;this.key=key;const w=Math.max(1,Math.round(W*dpr)),h=Math.max(1,Math.round(H*dpr));this.cv.width=w;this.cv.height=h;if(this.scales)this.scales.size(W,H,dpr,wl,xL,xR,say.y-say.hh);g.bindVertexArray(this.vao);this.s=u*dpr;this.top=Math.max(TOP,Math.min(TOP_MAX,wl/u-24));this.mid=[(xL+xR)/2*dpr,h-Math.round(wl*dpr)];if(this.wall)g.deleteTexture(this.wall);this.wall=g.createTexture();g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,this.wall);g.texStorage2D(g.TEXTURE_2D,1,g.RGBA8,w,h);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);g.bindFramebuffer(g.FRAMEBUFFER,this.fb);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,this.wall,0);g.viewport(0,0,w,h);g.useProgram(this.bake);g.bindTexture(g.TEXTURE_2D,null);g.uniform2f(this.uB.u_mid,this.mid[0],this.mid[1]);g.uniform1f(this.uB.u_s,this.s);g.uniform1f(this.uB.u_top,this.top);g.uniform3f(this.uB.u_say,(wl-say.y)/u,say.hw/u,say.hh/u);g.drawArrays(g.TRIANGLE_STRIP,0,4);g.bindFramebuffer(g.FRAMEBUFFER,null)}seat(i,sd){const g=this.g,o=this.objs[i];if(!sd.img||o.id===sd.id)return;if(!o.tex)o.tex=g.createTexture();o.id=sd.id;g.activeTexture(g.TEXTURE1+i);g.bindTexture(g.TEXTURE_2D,o.tex);g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,true);g.pixelStorei(g.UNPACK_COLORSPACE_CONVERSION_WEBGL,g.NONE);g.texImage2D(g.TEXTURE_2D,0,g.RGBA8,g.RGBA,g.UNSIGNED_BYTE,sd.img);g.generateMipmap(g.TEXTURE_2D);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE)}frame(t,dt,still,wl,sides,pick,hover,go){const g=this.g;if(!g||!this.ok||!this.wall)return;const there=sides.length===2;const ease=(v,to,up,down)=>still?to:v+(to-v)*(1-Math.exp(-dt/(to>v?up:down)));for(let i=0;i<2;i++){const mine=pick?pick.v===0||(pick.v>0?i===0:i===1):false;this.li[i]=ease(this.li[i],!there?this.li[i]:pick?mine?1.09:0:1+.06*hover[i],330,170);this.wa[i]=ease(this.wa[i],mine?1:0,150,260);const run=mine&&pick?(still?1:smooth(pick.ms/560))*(still?1:1-smooth((pick.ms-1060)/420)):0;this.ar[i]=mine?run:ease(this.ar[i],.2*hover[i]*(pick?0:1),120,120)}this.inn=still?1:Math.min(1,this.inn+dt/900);if(there)sides.forEach((sd,i)=>this.seat(i,sd));g.viewport(0,0,this.cv.width,this.cv.height);g.bindVertexArray(this.vao);g.useProgram(this.live);g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,this.wall);for(let i=0;i<2;i++){g.activeTexture(g.TEXTURE1+i);g.bindTexture(g.TEXTURE_2D,this.objs[i].tex)}g.uniform1i(this.uL.u_wall,0);g.uniform1i(this.uL.u_objL,1);g.uniform1i(this.uL.u_objR,2);g.uniform2f(this.uL.u_mid,this.mid[0],this.mid[1]);g.uniform2f(this.uL.u_res,this.cv.width,this.cv.height);g.uniform1f(this.uL.u_s,this.s);g.uniform1f(this.uL.u_top,this.top);g.uniform1f(this.uL.u_time,still?2.3:t/1e3%6283.1853);g.uniform1f(this.uL.u_in,smooth(this.inn)*go);const k=this.s/(this.cv.width/Math.max(1,this.cv.clientWidth||this.cv.width)),mx=this.mid[0]/(this.s/k);for(let i=0;i<2;i++){const sd=sides[i],has=there&&!!sd.img&&!!this.objs[i].tex;g.uniform4f(i?this.uL.u_r:this.uL.u_l,this.li[i],this.ar[i],this.wa[i],1);if(has)g.uniform4f(i?this.uL.u_br:this.uL.u_bl,(sd.x-mx)/k,(wl-sd.foot)/k,sd.w/k,sd.h/k);else g.uniform4f(i?this.uL.u_br:this.uL.u_bl,0,0,0,0)}g.drawArrays(g.TRIANGLE_STRIP,0,4);if(this.scales)this.scales.frame(t,still,[0,1].map(i=>.45+.5*this.li[i]+.55*this.wa[i]),hover,smooth(this.inn)*go)}dark(){this.li=[0,0];this.ar=[0,0];this.wa=[0,0];this.inn=0}}
