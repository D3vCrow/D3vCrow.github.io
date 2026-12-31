import{begin}from"./linkahead.js";import{lens,shotOf}from"./turn.js";const VS="#version 300 es\nlayout(location=0) in vec2 q;void main(){gl_Position=vec4(q,0.,1.);}";const FS=`#version 300 es
precision highp float; precision highp int;
uniform vec2 u_res; uniform float u_px, u_time;
uniform vec3 u_cam;                 // the vanishing point (px, y down), the lens (px)
uniform vec3 u_eye;
uniform vec4 u_go;                  // the place the eye is in; the opening it stands in (-1 = none); the wall's thickness; how far it is from still (0..1)
uniform vec4 u_home[3];             // each place's vanishing point, lens; its kind (0 a wall or a hall, 1 a shaft)
uniform vec4 u_at[3];               // where its own eye stands; how large it is
uniform vec4 u_box[3];              // its floor under that eye (0 = none), its side walls (0 = none), its light, the shaft's axis over the eye
uniform vec4 u_end[3];              // a shaft's radius, its end's depth, its opening's radius, the place behind that (-1 = none)
uniform vec4 u_slab[3];             // a table in a shaft: half its width, near end, far end, its height
uniform vec2 u_size[3];
uniform vec4 u_hole[5];             // the first place's openings, px of its picture: middle, spring line (or head), half width, foot
uniform vec4 u_way[5];              // kind (0 none, 1 arch, 2 four-square), the place behind, how open 0..1, the water's level in it (px, y down; > 9000 = dry)
uniform vec3 u_rail;                // a rail across the openings: its height and half its thickness, px; how far it still lies there
uniform vec4 u_wheel;               // the dials: their radius (px; 0 = none), how far they have gone down (px), their middle over the spring line, their light
uniform float u_dry;                // 1 = no water lies under that light: one flies on, up there (app.ts, the coins' COINHIGH)
uniform vec3 u_mist;                // the light one flies through: how much of it still stands in the opening; how open the shaft's end is; how far what stands before a wall's openings still stands
uniform sampler2D u_p0, u_p1, u_p2;
out vec4 o_c;
const vec3 BONE = vec3(1.0, 0.975, 0.935), ACC = vec3(0.902, 0.302, 0.161);
float h2(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float n2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
vec3 pic(int i, vec2 p, float lod) {
  vec2 a = vec2(1.0), b = u_size[i] - 1.0; if (i == 1 && u_way[0].x > 1.5) { a = vec2(u_hole[0].x - u_hole[0].z, u_hole[0].y) + 3.0; b = vec2(u_hole[0].x + u_hole[0].z, u_hole[0].w) - 3.0; }     // (a print is a window onto itself: past its sheet there is nothing of the room)
  // (a shaft seen from further back goes on a little past its picture: its walls are the same all round, so they are laid on again from its edge, and
  //  end in the dark well before its light would come round a second time)
  if (i > 0 && u_home[i].w > 0.5 && (i > 1 || u_way[0].x < 1.5)) {
    vec2 z = u_size[i], q = abs(mod(p + z, 2.0 * z) - z) / z, r = max(max(-p, p - z), 0.0) / (z.y * vec2(0.46, 0.17));
    return (i == 1 ? textureLod(u_p1, q, lod) : textureLod(u_p2, q, lod)).rgb * smoothstep(1.0, 0.0, length(r));
  }
  // (a ride stands in the well: over its picture and beside it the building's wall goes on, laid on again from the edge and gone into the dark)
  if (u_home[i].w > 0.2 && u_home[i].w < 0.5) {
    vec2 z = u_size[i], q = abs(mod(p + z, 2.0 * z) - z) / z, r = max(max(-p, p - z), 0.0) / (z.y * vec2(z.x < z.y ? 0.012 : 0.15, 0.17));      // (no further: the coin, a door or the ball would come round a second time; an upright picture has words near its sides, they would come back turned over)
    return max((i == 0 ? textureLod(u_p0, q, lod) : i == 1 ? textureLod(u_p1, q, lod) : textureLod(u_p2, q, lod)).rgb * smoothstep(1.0, 0.0, length(r)), vec3(0.0196));
  }
  vec2 c = clamp(p, a, b), o = abs(p - c), uv = c / u_size[i];
  vec3 k = (i == 0 ? textureLod(u_p0, uv, lod) : i == 1 ? textureLod(u_p1, uv, lod) : textureLod(u_p2, uv, lod)).rgb;
  return mix(min(k, vec3(0.0196)), k, exp(-max(o.x, o.y) / ((u_home[i].w > 0.5 ? 0.03 : 0.07) * u_size[i].x)));                // (past the picture's edge the place goes on into its own dark)
}
// a point of a place (its own frame, its own eye the origin) in its picture; z = how deep
vec3 home(int i, vec3 p) { vec4 h = u_home[i]; float z = max(p.z, 1e-3); return vec3(h.x + h.z * p.x / z, h.y - h.z * p.y / z, z); }
vec3 seen(int i, vec3 p, float t) {                                    // t = its distance now, in the place's own size
  vec3 h = home(i, p);
  return pic(i, h.xy, log2(max(1.0, (u_home[i].z / h.z) / (u_cam.z / max(t, 1e-3))))) * u_box[i].z * step(1e-3, p.z);
}
// the wall of the first place, point for point its picture
vec2 onWall(vec2 p) { return vec2(u_home[0].x + u_home[0].z * p.x, u_home[0].y - u_home[0].z * p.y); }
float hole(int j, vec2 w) {
  vec4 h = u_hole[j]; vec2 q = w - h.xy;
  if (u_way[j].x > 1.5) return max(abs(q.x) - h.z, max(-q.y, w.y - h.w));
  return q.y < 0.0 ? length(q) - h.z : max(abs(q.x) - h.z, w.y - h.w);
}
/** through the wall's own thickness at opening j, from depth z0: true = the ray met the stone of its side (its colour in c) */
bool side(int j, vec3 ro, vec3 rd, float z0, out vec3 c) {
  float T = u_go.z; const int N = 14; float pz = z0, pd = hole(j, onWall((ro + rd * (z0 - ro.z)).xy));
  for (int k = 1; k <= N; k++) {
    float z = mix(z0, 1.0 + T, float(k) / float(N)); vec2 w = onWall((ro + rd * (z - ro.z)).xy); float d = hole(j, w);
    if (d > 0.0) {
      float f = clamp(-pd / max(d - pd, 1e-4), 0.0, 1.0), zz = mix(pz, z, f), dp = (zz - 1.0) / T; w = onWall((ro + rd * (zz - ro.z)).xy);
      vec2 e = vec2(0.7, 0.0), n = normalize(vec2(hole(j, w + e.xy) - hole(j, w - e.xy), hole(j, w + e.yx) - hole(j, w - e.yx)) + 1e-5);      // out of the opening
      vec4 h = u_hole[j]; vec2 q = w - h.xy; float R = h.z;
      // along the edge, in blocks: the head's stones are wedges, the jambs' lie in courses, two deep, joints broken
      float al = q.y < 0.0 && u_way[j].x < 1.5 ? atan(q.x, -q.y) * R : (abs(n.x) > 0.5 ? sign(q.x) * (1.5708 * R + q.y) : q.x), rows = 2.0, row = floor(dp * rows), len = R * 0.449;
      float u = al / len + 0.5 * row; vec2 g = vec2(abs(fract(u) - 0.5) * len, abs(fract(dp * rows) - 0.5) / rows * T * u_home[0].z); float px = max(0.6, (zz - ro.z) * u_px / u_cam.z * u_home[0].z);
      float joint = smoothstep(0.5 * len - 1.1 - px, 0.5 * len - 0.4, g.x) + smoothstep(0.5 / rows * T * u_home[0].z - 1.4 - px, 0.5 / rows * T * u_home[0].z - 0.4, g.y);
      float tone = 0.80 + 0.40 * h2(vec2(floor(u) + 3.0, row + 11.0 + float(j))), rough = 0.90 + 0.20 * n2(vec2(al, dp * T * u_home[0].z) * 0.35);
      int b = int(u_way[j].y + 0.5); vec3 back = b == 1 ? textureLod(u_p1, vec2(0.5, 0.5), 8.0).rgb * u_box[1].z : b == 2 ? textureLod(u_p2, vec2(0.5, 0.5), 8.0).rgb * u_box[2].z : vec3(0.0);
      vec3 rim = pic(0, w + n * 3.0, 1.5) * u_box[0].z;                 // where it starts it is as bright as the wall's own edge there
      float lift = 0.55 + 0.45 * clamp(n.y, -1.0, 1.0);                 // the sill takes more of the light than the head
      vec3 from = (back / (0.42 + 2.2 * max(back.r, max(back.g, back.b))) + BONE * 0.050) * u_way[j].z * (0.25 + 0.75 * dp) * lift;
      c = (mix(rim * 0.9, vec3(0.0), smoothstep(0.0, 0.55, dp)) + from) * tone * rough * (1.0 - 0.72 * clamp(joint, 0.0, 1.0));
      c += BONE * 0.10 * u_way[j].z * smoothstep(0.90, 1.0, dp) * u_box[0].z;     // the far edge catches the next place's light
      return true;
    }
    pz = z; pd = d;
  }
  return false;
}
// THE LIGHT ONE FLIES THROUGH is far behind its ring: it stays as large as it was while the ring goes by, and hangs over what comes; where that is
// water it lies in it too, drawn long by the swell
vec3 lamp(vec3 rd) {
  vec2 inf = u_home[0].xy + u_home[0].z * vec2(rd.x, -rd.y), mid = u_home[0].xy + u_home[0].z * vec2(0.0, -u_box[0].w / u_end[0].y); float ri = length(inf - mid) / (u_home[0].z * u_end[0].z / u_end[0].y);
  return pic(0, mid + (inf - mid) * min(1.0, 0.86 / max(ri, 1e-3)), 0.0) * exp(-3.0 * max(0.0, ri - 0.70));
}
vec3 lamps(vec3 rd) {
  if (u_mist.x <= 0.0) return vec3(0.0);
  vec3 c = lamp(rd) * smoothstep(-0.01, 0.02, rd.y);
  if (rd.y < 0.0 && u_dry < 0.5) {
    float d = 1.0 / max(-rd.y, 0.02), z = 0.30 + 0.70 * exp(-0.30 * d), w = sin(d * 5.0 + u_time * 1.6 + 1.7 * sin(rd.x * d * 1.3)) + 0.6 * sin(d * 11.0 - u_time * 2.3 + rd.x * d * 3.0);
    c += lamp(vec3(rd.x * (1.35 - 0.35 * z) + 0.020 * w * z, -rd.y * 0.86 + 0.030 * w, 1.0)) * (0.30 + 0.12 * w) * smoothstep(0.0, 0.05, -rd.y);
  }
  return c * u_mist.x;
}
// where a shaft's picture shows its table, the stone behind is not known: what stands beside the table there is laid on again from its edge (the wall, and
// the water the menu's table stands in, app.ts TITLEWATER), and goes into the table's own shade
vec3 past(int i, vec3 p, vec4 S, float t) {
  vec3 m = p; float dark = 0.0;
  if (S.x > 0.0 && p.y < 0.0) {
    vec3 q = p * (S.w / p.y); float ax = abs(q.x) / S.x, az = q.z / S.z, dx = 1.06 - ax, dz = 1.03 - az;
    if (dx > 0.0 && dz > 0.0 && q.z > S.y * 0.97) { if (dx < dz * 1.6) m.x = p.x * (1.06 + dx) / max(ax, 0.2); else m.y = p.y * az / (1.03 + dz); dark = smoothstep(0.03, 0.62, min(dx, dz * 1.6)); }
  }
  return mix(seen(i, m, t), vec3(0.016), dark);
}
vec3 look(vec3 ro, vec3 rd) {
  vec3 add = vec3(0.0), mul = vec3(1.0); int i = int(u_go.x + 0.5); int in_ = int(u_go.y);
  for (int n = 0; n < 4; n++) {
    float s = u_at[i].w; vec3 o = (ro - u_at[i].xyz) / s; int next = -1;
    if (i == 0 && in_ >= 0) {                                           // the eye stands in the opening itself
      vec3 c; if (side(in_, ro, rd, ro.z, c)) return add + mul * c;
      i = int(u_way[in_].y + 0.5); in_ = -1; continue;
    }
    if (u_home[i].w > 0.5) {                                            // a shaft, a table in it, the disc at its end
      vec2 ax = vec2(0.0, u_box[i].w), q = o.xy - ax; vec4 E = u_end[i], S = u_slab[i];
      float a = dot(rd.xy, rd.xy), b = dot(q, rd.xy), c = dot(q, q) - E.x * E.x, tc = (-b + sqrt(max(0.0, b * b - a * c))) / max(a, 1e-7), tm = (E.y - o.z) / rd.z;
      if (S.x > 0.0 && rd.y < 0.0) { float ts = (S.w - o.y) / rd.y; vec3 p = o + rd * ts; if (ts > 0.0 && ts < min(tc, tm > 0.0 ? tm : 1e9) && abs(p.x) < S.x && p.z > S.y && p.z < S.z) return add + mul * seen(i, p, ts); }
      if (tm > 0.0 && tm < tc) {
        vec3 p = o + rd * tm, k = past(i, p, S, tm); float r = length(p.xy - ax), e = tm * u_px / u_cam.z;
        if (E.w >= 0.0 && r < E.z + e) {
          float in1 = smoothstep(e, -e, r - E.z), op = in1 * u_mist.y;
          add += mul * k * (1.0 - op); mul *= op;
          if (op < 0.004) return add;
          next = int(E.w + 0.5);
        } else return add + mul * k;
      } else {
        return add + mul * past(i, o + rd * tc, S, tc);
      }
    } else {                                                            // a wall, the floor before it, a hall's sides
      vec4 B = i == 0 ? u_box[i] : vec4(0.0); float tw = (1.0 - o.z) / rd.z, t = tw > 0.0 ? tw : 1e9; bool wall = true;
      if (B.x > 0.0 && rd.y < 0.0) { float tf = (-B.x - o.y) / rd.y; if (tf > 0.0 && tf < t) { t = tf; wall = false; } }
      if (B.y > 0.0) { float tx = ((rd.x > 0.0 ? B.y : -B.y) - o.x) / (abs(rd.x) < 1e-6 ? 1e-6 : rd.x); if (tx > 0.0 && tx < t) { t = tx; wall = false; } }
      if (t > 1e8) return add;
      vec3 p = o + rd * t, k = seen(i, p, t); if (i == 1) k += lamps(rd);
      if (!wall || i != 0) return add + mul * k;
      vec2 w = onWall(p.xy); float e = t * u_px / u_cam.z * u_home[0].z;
      for (int j = 0; j < 5; j++) {
        if (u_way[j].x < 0.5) continue;
        float d = hole(j, w); if (d > e) continue;
        float edge = smoothstep(e, -e, d), op = u_way[j].z * edge; if (u_rail.z > 0.0) op *= 1.0 - u_rail.z * smoothstep(u_rail.y + e, u_rail.y - e, abs(w.y - u_rail.x)); if (u_mist.z > 0.0) op *= 1.0 - u_mist.z * smoothstep(0.035, 0.085, dot(k, vec3(0.4, 0.4, 0.2)) / max(u_box[0].z, 0.05)); if (op < 0.004) break;
        // its water, as far as it still stands
        if (u_way[j].w < 9000.0) {
          float lv = u_way[j].w + 1.6 * sin(w.x * 0.11 + u_time * 5.0) + 1.1 * sin(w.x * 0.23 - u_time * 7.0), wet = smoothstep(-e, e, w.y - lv);
          float glow = exp(-abs(w.y - lv) / 2.2) * smoothstep(0.0, 6.0, u_hole[j].w - u_way[j].w);
          add += mul * op * BONE * glow * 0.55; op *= 1.0 - wet; if (op < 0.004) break;
        }
        // its dial, a little way in: a wheel of stone that turns on its rack and goes down behind the plinth
        if (u_wheel.x > 0.0) {
          float z = 1.0 + u_go.z * 0.30; vec2 v = onWall((ro + rd * (z - ro.z)).xy); vec2 c = vec2(u_hole[j].x, u_hole[j].y - u_wheel.z + u_wheel.y), q = v - c; float r = length(q);
          if (hole(j, v) < 0.0 && r < u_wheel.x + e) {
            float a = (j < 2 ? -1.0 : 1.0) * u_wheel.y / u_wheel.x, ca = cos(a), sa = sin(a); vec2 m = mat2(ca, sa, -sa, ca) * q; float in1 = smoothstep(e, -e, r - u_wheel.x) * edge;
            vec3 face = pic(0, vec2(u_hole[j].x, u_hole[j].y - u_wheel.z) + m, 0.0) * u_box[0].z * u_wheel.w; face *= 1.0 - 0.55 * smoothstep(0.90, 1.0, r / u_wheel.x) * smoothstep(0.0, 8.0, abs(u_wheel.y));
            add += mul * face * in1; mul *= 1.0 - in1; if (in1 > 0.99) return add;
          }
        }
        if (u_wheel.x > 0.0) k *= 1.0 - smoothstep(0.0, 0.5, u_way[j].z);
        add += mul * k * (1.0 - op); mul *= op;
        vec3 c; if (side(j, ro, rd, 1.0, c)) return add + mul * c;
        next = int(u_way[j].y + 0.5); break;
      }
      if (next < 0) return add + mul * k;
    }
    i = next;
  }
  return add;
}
void main() {
  vec2 p = vec2(gl_FragCoord.x * u_px, u_res.y - gl_FragCoord.y * u_px);
  vec3 rd = vec3((p.x - u_cam.x) / u_cam.z, -(p.y - u_cam.y) / u_cam.z, 1.0);
  vec3 col = look(u_eye, rd);
  vec2 e = (p - u_res * vec2(0.5, 0.48)) / vec2(0.62 * max(u_res.x, u_res.y * 0.8), 0.80 * u_res.y);
  col *= 1.0 - 0.42 * smoothstep(0.45, 1.25, length(e)) * u_go.w;
  col += (h2(gl_FragCoord.xy + 0.37) - 0.5) / 255.0;
  o_c = vec4(max(col, 0.0), 1.0);
}`;const bare=(W,H,vp)=>({W,H,vp,f:lens(W,H),shaft:false,floor:0,side:0,axis:0,end:[1,1,0],slab:[0,0,0,0],gates:[]});export function wallRoom(W,H,eyeY,foot,gates=[],wheel){const r=bare(W,H,[W/2,eyeY]);r.floor=foot>eyeY?(foot-eyeY)/r.f:0;r.gates=gates;r.wheel=wheel;return r}export function hallRoom(W,H,eyeY,foot,half,gates=[]){const r=wallRoom(W,H,eyeY,foot,gates);r.side=half/r.f;return r}export function tableIn(r,far,near,half){const D=half*r.f/far[1],up=(far[0]-r.vp[1])/r.f*D;r.slab=[half,up*r.f/(near[0]-r.vp[1]),D,-up];return r}export function shaftRoom(W,H,vp,light,ring,deep){const r=bare(W,H,vp);r.shaft=true;r.axis=-(light[1]-vp[1])/r.f*deep;r.end=[1,deep,ring/r.f*deep];return r}export class WayIn{static sources=[{vs:VS,fs:FS}];cv;ok=false;g=null;begun=null;p=null;u={};tex=[];constructor(){this.cv=document.createElement("canvas");this.cv.setAttribute("aria-hidden","true");const g=this.cv.getContext("webgl2",{antialias:false,alpha:false,powerPreference:"high-performance"});if(!g)return;this.g=g;this.begun=begin(g,WayIn.sources);g.flush();this.ok=true}get lost(){return!this.g||this.g.isContextLost()}get ready(){return this.ok&&!this.lost&&(!!this.p||!!this.begun&&this.begun.done())}make(){if(this.p)return true;const g=this.g;if(!g||!this.begun)return false;try{this.p=this.begun.take(0,this.u);g.bindVertexArray(g.createVertexArray());g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);for(let i=0;i<3;i++){const t=g.createTexture();this.tex.push(t);g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,t);g.texImage2D(g.TEXTURE_2D,0,g.RGBA8,1,1,0,g.RGBA,g.UNSIGNED_BYTE,new Uint8Array([5,5,5,255]));for(const[k,v]of[[g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D,k,v);g.generateMipmap(g.TEXTURE_2D)}return true}catch(e){console.warn("the way in unavailable:",e);this.ok=false;return false}}picture(i,c){const g=this.g;if(!g||!this.make())return;g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,this.tex[i]);g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,false);g.texImage2D(g.TEXTURE_2D,0,g.RGBA8,g.RGBA,g.UNSIGNED_BYTE,c);g.generateMipmap(g.TEXTURE_2D)}frame(ms,W,H,q,s,rooms){const g=this.g,u=this.u;if(!g||!this.make())return;const w=Math.round(W*q),h=Math.round(H*q);if(this.cv.width!==w||this.cv.height!==h){this.cv.width=w;this.cv.height=h}g.viewport(0,0,w,h);g.useProgram(this.p);g.uniform2f(u.u_res,W,H);g.uniform1f(u.u_px,1/q);g.uniform1f(u.u_time,ms/1e3%5e3);g.uniform3f(u.u_cam,s.vp[0],s.vp[1],s.f);g.uniform3fv(u.u_eye,s.eye);g.uniform4f(u.u_go,s.in_,s.gate,s.thick,s.go);const F=n=>new Float32Array(n),home=F(12),at=F(12),box=F(12),end=F(12),slab=F(12),size=F(6),hole=F(20),way=F(20);for(let i=0;i<3;i++){const r=rooms[i];if(!r){size.set([1,1],i*2);at.set([0,0,0,1],i*4);continue}home.set([r.vp[0],r.vp[1],r.f,r.shaft?1:r.goes?.35:0],i*4);at.set(s.at[i],i*4);box.set([r.floor,r.side,s.light[i],r.axis],i*4);end.set([r.end[0],r.end[1],r.end[2],s.ends[i]??-1],i*4);slab.set(r.slab,i*4);size.set([r.W,r.H],i*2)}const A=rooms[0];if(A)A.gates.slice(0,5).forEach((o,j)=>{const y=s.ways[j];if(!y)return;hole.set([o.x,o.arch?o.top+o.r:o.top,o.r,o.foot],j*4);way.set([o.arch?1:2,y.to,y.open,y.level],j*4)});g.uniform4fv(u.u_home,home);g.uniform4fv(u.u_at,at);g.uniform4fv(u.u_box,box);g.uniform4fv(u.u_end,end);g.uniform4fv(u.u_slab,slab);g.uniform2fv(u.u_size,size);g.uniform4fv(u.u_hole,hole);g.uniform4fv(u.u_way,way);const wh=A&&A.wheel?A.wheel:[0,0];g.uniform4f(u.u_wheel,wh[0],s.wheel[0],wh[1],s.wheel[1]);g.uniform3fv(u.u_mist,s.mist);g.uniform1f(u.u_dry,wayDry.on?1:0);g.uniform3f(u.u_rail,A&&A.rail?A.rail[0]:0,A&&A.rail?A.rail[1]:0,A&&A.rail?s.rail:0);for(let i=0;i<3;i++){g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,this.tex[i]);g.uniform1i(u["u_p"+i],i)}g.drawArrays(g.TRIANGLE_STRIP,0,4)}}const clamp=x=>Math.min(1,Math.max(0,x));const S5=(a,b,t)=>{const x=clamp((t-a)/(b-a));return x*x*x*(x*(6*x-15)+10)};const S3=(a,b,t)=>{const x=clamp((t-a)/(b-a));return x*x*(3-2*x)};const mix=(a,b,k)=>a+(b-a)*k;const DEEP={past:.22,size:.4,thick:.13};function through(k,G,d,ref,A,B,low=0){const Oz=G[2]+d.past,far=Oz+ref,z=far-far*Math.pow(ref/far,k),side=S5(0,.8,k),vk=S5(.1,1,k);const vp=[mix(A.vp[0],B.vp[0],vk),mix(A.vp[1],B.vp[1],vk)],f=mix(A.f,B.f,vk);const h0=[A.vp[0]+A.f*G[0]/G[2],A.vp[1]-A.f*G[1]/G[2]],h=[mix(h0[0],B.vp[0],side),mix(h0[1],B.vp[1],side)],dz=Math.max(0,G[2]-z);return{eye:[G[0]-(h[0]-vp[0])/f*dz,G[1]+(h[1]-vp[1])/f*dz-low*S3(.8,1,k),z],vp,f,O:[G[0],G[1]-low,Oz]}}const gateMid=(A,o)=>[(o.x-A.vp[0])/A.f,-((o.top+o.foot)/2-A.vp[1])/A.f,1];export const wayDry={on:false};export function wayAt(t,a,R){const d={...DEEP,...a.deep},A=R[0],B=R[1]||A,C=R[2]||null;const shut=A.gates.map(()=>({to:1,open:0,level:1e4}));const st={vp:A.vp,f:A.f,eye:[0,0,0],in_:0,gate:-1,thick:d.thick,go:Math.sin(Math.PI*clamp(t)),at:[[0,0,0,1],[0,0,1.2,1],[0,0,1.2,1]],light:[1,1,1],ends:[-1,-1,-1],ways:shut,wheel:[0,1],mist:[0,0,0],rail:0};const depth=r=>r.shaft?r.end[1]:1;const place=(e,j)=>{st.eye=e;if(e[2]>=1+d.thick)st.in_=st.ways[j]?st.ways[j].to:1;else if(e[2]>=1){st.in_=0;st.gate=j}};if(a.kind==="gate"||a.kind==="out"){const k0=a.kind==="gate"?S5(0,1,clamp((t-.1)/.9)):1-S5(0,1,clamp(t/.92)),size=d.size/depth(B),G=gateMid(A,A.gates[a.j]);const w=through(k0,G,d,d.size,A,B);st.vp=w.vp;st.f=w.f;st.at[1]=[...w.O,size];const open=a.kind==="gate"?S3(0,.16,t):1-S3(.8,.98,t);st.ways=A.gates.map((o,j)=>({to:1,open:j===a.j||A.wheel&&a.kind==="gate"?open:0,level:1e4}));st.light=[1-.55*S3(.55,1,w.eye[2]),a.kind==="gate"?mix(1.5,1,S3(.35,1,t))*S3(0,.3,t):1-S3(.62,.94,t),1];if(a.level!==void 0&&a.kind==="gate"){const o=A.gates[a.j];st.ways[a.j].open=S3(0,.05,t);st.ways[a.j].level=t>.42?1e4:mix(a.level,o.foot+4,S3(.05,.38,t))}st.rail=1-S3(.34,.7,w.eye[2]);if(a.before)st.mist[2]=1-S3(.3,.55,t);if(A.wheel&&a.kind==="gate")st.wheel=[2.25*A.wheel[0]*S5(.12,.54,t),1];place(w.eye,a.j)}else if(a.kind==="light"){const k=S5(0,1,t),G=[0,A.axis,A.end[1]],w=through(k,G,d,d.size,A,B);st.vp=w.vp;st.f=w.f;st.at[1]=[...w.O,d.size/depth(B)];st.ends[0]=1;st.eye=w.eye;st.in_=w.eye[2]>=A.end[1]?1:0;st.mist=[1,S3(0,.05,t),0];st.light=[1,S3(.25,.8,t),1]}else if(a.kind==="cross"&&C){const G1=gateMid(A,A.gates[a.j]),G2=gateMid(A,A.gates[a.j2??a.j]),wide=d.size/depth(C);st.at[1]=[G1[0],G1[1],1+d.past,d.size/depth(B)];st.at[2]=[G2[0],G2[1],1+d.past,wide];const m=.5,u=t<m?1-S5(0,1,t/m*.94):S5(0,1,clamp((t-m)/(1-m))*.94+.06),far=1+d.past+d.size,low=.34;const z=far-(far-low)*Math.pow(d.size/(far-low),u),sx=S5(.22,.78,t),G=[mix(G1[0],G2[0],sx),mix(G1[1],G2[1],sx)];st.vp=[mix(B.vp[0],C.vp[0],sx),mix(B.vp[1],C.vp[1],sx)];st.f=mix(B.f,C.f,sx);st.ways=A.gates.map((o,j)=>({to:j===a.j?1:2,open:j===a.j?1-S3(.42,.62,t):j===a.j2?S3(.3,.44,t):0,level:1e4}));if(a.level!==void 0&&a.j2!==void 0){const o=A.gates[a.j2];st.ways[a.j2].open=S3(.1,.2,t);st.ways[a.j2].level=t>.68?1e4:mix(a.level,o.foot+4,S3(.36,.66,t))}st.light=[1-.55*S3(.55,1,z),1-S3(.3,.58,t),mix(1.3,1,S3(.5,1,t))];st.rail=1-S3(.45,.75,z);place([G[0],G[1],z],t<.5?a.j:a.j2??a.j)}else if(a.kind==="print"&&C){const o=A.gates[0],far=Math.max(...[-1,1].flatMap(x=>[o.top,o.foot].map(y=>Math.hypot(o.x+x*o.r-A.vp[0],y-A.vp[1])))),s1=1.02*far/A.f;const G=[0,0,B.end[1]*s1],dd={...d,past:.09*G[2],size:.36*G[2]},w=through(S5(0,1,t),G,dd,dd.size,A,C,C.axis*.36*G[2]/depth(C));st.vp=w.vp;st.f=w.f;st.at[1]=[0,0,0,s1];st.at[2]=[...w.O,dd.size/depth(C)];st.ends[1]=2;st.thick=.02;st.ways=A.gates.map(()=>({to:1,open:S3(.02,.14,t),level:1e4}));st.mist=[0,S3(.3,.54,t),0];st.light=[1-.5*S3(.5,1,w.eye[2]),1,1];place(w.eye,0);if(w.eye[2]>=G[2])st.in_=2}return st}export function wayPoint(s,i,r,x,y){const dep=r.shaft?r.end[1]:1,o=s.at[i],X=(x-r.vp[0])/r.f*dep*o[3]+o[0],Y=-(y-r.vp[1])/r.f*dep*o[3]+o[1],z=Math.max(.1,o[2]+dep*o[3]-s.eye[2]);return{x:s.vp[0]+s.f*(X-s.eye[0])/z,y:s.vp[1]-s.f*(Y-s.eye[1])/z,k:s.f/z*dep*o[3]/r.f,a:0}}export function runWay(st,a){const W=innerWidth,H=innerHeight,q=Math.min(devicePixelRatio||1,2),cv=st.cv,live=document.createElement("canvas"),R=a.rooms.slice();cv.style.cssText="position:fixed;left:0;top:0;width:100vw;height:100vh;z-index:43;cursor:pointer;background:#050505";let t=0,last=performance.now(),fast=1,dead=false,told=false,gone=-1,s=null;const time=now=>{t+=Math.max(0,Math.min(now-last,50))*fast;last=Math.max(last,now);if(a.hold)t=Math.min(t,a.hold*a.ms);return t};const key=e=>{if(told||e.ctrlKey||e.metaKey||e.altKey||e.key==="Tab")return;e.preventDefault();e.stopImmediatePropagation();if(!e.repeat&&t>120)fast=5};const press=e=>{if(told)return;e.preventDefault();e.stopPropagation();if(t>120)fast=5};const free=()=>{document.removeEventListener("keydown",key,true);document.removeEventListener("pointerdown",press,true)};const stop=()=>{if(dead)return;dead=true;free();cv.remove();cv.width=cv.height=1;cv.style.opacity=""};const later=fn=>{const c=new MessageChannel;c.port1.onmessage=()=>{c.port1.close();requestAnimationFrame(fn)};c.port2.postMessage(0)};const state=()=>{const u=Math.min(1,t/a.ms),all=R.map((r,i)=>r||(i===a.comes?wallRoom(W,H,H/2,0):null));return wayAt(u,a.way,all)};const draw=now=>{s=state();st.frame(now,W,H,q,s,R)};const step=now=>{if(dead)return;if(!a.here()||st.lost||innerWidth!==W||innerHeight!==H){stop();return}time(now);const u=Math.min(1,t/a.ms);if(!told){const p=a.come();if(!p&&u>.05){stop();return}if(p){R[a.comes]=p;if(!a.still){shotOf(a.live(),live,W,H,u>.55?q:Math.min(q,1));st.picture(a.comes,live)}}}draw(now);if(u>=1&&!told){told=true;gone=t;free();cv.style.pointerEvents="none";if(a.done)a.done()}if(told){const k=Math.min(1,Math.max(0,t-gone-(a.stay??0))/Math.max(1,a.out??180));cv.style.opacity=(1-k*k*(3-2*k)).toFixed(3);if(k>=1){stop();return}}later(step)};a.pics.forEach((c,i)=>{if(c)st.picture(i,c)});if(a.still)st.picture(a.comes,a.still);document.body.appendChild(cv);document.addEventListener("keydown",key,true);document.addEventListener("pointerdown",press,true);draw(last);later(step);const at=(i,x,y)=>{const r=R[i],z=state();return r?wayPoint(z,i,r,x,y):{x,y,k:1,a:0}};return{T:a.ms,time,over:()=>dead||told,stop,at:(x,y)=>at(a.left,x,y),to:(x,y)=>dead||told?{x,y,k:1,a:0}:at(a.comes,x,y),bare:pic=>{if(!dead)st.picture(a.left,pic)}}}export{shotOf};
