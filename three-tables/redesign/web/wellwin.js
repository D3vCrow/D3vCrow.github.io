import{Well3D}from"./well.js";import{Gallery}from"./gallery.js";import{PLAN_FN,planSay}from"./plans.js";import{PHONEFIX_ON}from"./players.js";export const FILM={full:13.2,short:6.4,hold:.7,fly:2.6,swell:3,figure:2.55,white:.45};export const filmRing=(w,h)=>Math.min(215,h*.27,w*.4);const TAU=Math.PI*2,MOUTH=14,NB=18;const THREADS=2,PIV=.75,LEAN=-.55,FIRST=.72,SEAM=2.95-LEAN*Math.log(1.4)-FIRST*Math.PI*2;const turnTo=d=>d-Math.PI*2*Math.round(d/(Math.PI*2));const clamp01=x=>Math.max(0,Math.min(1,x)),smooth=x=>{const t=clamp01(x);return t*t*(3-2*t)};const FL=11;const CUT=.065,CUT_FAR=.25;let built=null;function build(){if(built)return built;const V=[],I=[],from=[];let band=0,y0=0,bh=1;const at=(x,y,h,nx,ny,nh,part,m,d,k)=>{const l=Math.hypot(nx,ny,nh)||1;V.push(x,y0+y,1-h,nx/l,ny/l,nh/l,part,m,y/bh,d,k);return V.length/FL-1};const quad=(a,b,c,d)=>{I.push(a,b,c,a,c,d)};const sweep=(x0,x1,prof,part,m,ks)=>{const n=Math.max(1,Math.ceil((x1-x0)/.045));for(let j=0;j+1<prof.length;j++){const[ya,ha]=prof[j],[yb,hb]=prof[j+1],ny=-(hb-ha),nh=yb-ya,ka=ks?ks[j]:1,kb=ks?ks[j+1]:1;let p=-1,q=-1;for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n,s=at(x,ya,ha,0,ny,nh,part,m,1,ka),t=at(x,yb,hb,0,ny,nh,part,m,1,kb);if(i)quad(p,s,t,q);p=s;q=t}}};const box=(x0,x1,ya,yb,ha,hb,part,m,k)=>{quad(at(x0,ya,hb,0,0,1,part,m,1,1),at(x1,ya,hb,0,0,1,part,m,1,1),at(x1,yb,hb,0,0,1,part,m,1,k),at(x0,yb,hb,0,0,1,part,m,1,k));quad(at(x0,ya,ha,0,-1,0,part,m,1,k),at(x1,ya,ha,0,-1,0,part,m,1,k),at(x1,ya,hb,0,-1,0,part,m,1,1),at(x0,ya,hb,0,-1,0,part,m,1,1));for(const[x,s]of[[x0,-1],[x1,1]])quad(at(x,ya,ha,s,0,0,part,m,1,k),at(x,ya,hb,s,0,0,part,m,1,1),at(x,yb,hb,s,0,0,part,m,1,1),at(x,yb,ha,s,0,0,part,m,1,k))};for(band=0;band<NB;band++){const g=Well3D.bandBase(band,3),n=Well3D.cellsOf(band),arc=TAU/n;y0=g.y0;bh=g.h;const z=band>=9?bh:1,great=arc>.6,tier=Math.max(0,Math.min(4,Math.floor((band-1)/2)));const heavy=(n===2?.085:n===4?.028:0)*z,pw=(great?.076:.042)*z+heavy,ph=(great?.044:.03)*z,rs=(great?.05:.03)*z,fw=.044*z;const W2=arc/2-(great?.126*z:.09)-heavy,s0=.17*bh,s1=(great?.752:.7)*bh,rc=Math.min(W2,great?.2*bh:W2);const deep=(great?.115:.09)*z,splay=(great?.034:.026)*z,top=bh,cor=.15*z;const edge=[];edge.push([-W2,s0,-1,0],[-W2,s1-rc,-1,0]);const na=great?9:12;for(let i=1;i<na;i++){const t=i/na*Math.PI/2;edge.push([-W2+rc-rc*Math.cos(t),s1-rc+rc*Math.sin(t),-Math.cos(t),Math.sin(t)])}const flat=W2-rc,nf=flat>.004?Math.ceil(2*flat/.045):0;for(let i=0;i<=nf;i++)edge.push([-flat+(nf?2*flat*i/nf:0),s1,0,1]);const half=edge.length;for(let i=na-1;i>=1;i--){const t=i/na*Math.PI/2;edge.push([W2-rc+rc*Math.cos(t),s1-rc+rc*Math.sin(t),Math.cos(t),Math.sin(t)])}edge.push([W2,s1-rc,1,0],[W2,s0,1,0]);const i0=I.length;{const ex=arc/2+8e-4;{const Yt=top-cor+.004;let p=-1,q=-1;edge.forEach(([x,y,ox,oy],i)=>{const fx=x+ox*fw,fy=y+oy*fw,up=oy>.7072||i>0&&i<edge.length-1&&ox===0;const bx=up?Math.max(-ex,Math.min(ex,oy>0?fx+ox/Math.max(oy,.001)*(Yt-fy):fx)):ox<0?-ex:ex;const by=up?Yt:Math.min(Yt,Math.abs(ox)>.001?fy+oy/Math.abs(ox)*(ex-Math.abs(fx)):fy);const s=at(fx,fy,0,0,0,1,0,tier,fw,1),t=at(bx,by,0,0,0,1,0,tier,Math.hypot(bx-x,by-y),1);if(i)quad(p,s,t,q);p=s;q=t});sweep(-ex,ex,[[.03*z,0],[s0,0]],0,tier)}{const P=[[0,.008],[0,.026],[.24,.028],[.27,.044],[.46,.052],[.66,.05],[.86,.036],[1,0]];for(let j=0;j+1<P.length;j++){const[oa,ha]=P[j],[ob,hb]=P[j+1],dn=-(hb-ha)*z,dh=(ob-oa)*fw;let p=-1,q=-1;edge.forEach(([x,y,ox,oy],i)=>{const s=at(x+ox*oa*fw,y+oy*oa*fw,ha*z,ox*dn,oy*dn,dh,1,oa,oa*fw,1),t=at(x+ox*ob*fw,y+oy*ob*fw,hb*z,ox*dn,oy*dn,dh,1,ob,ob*fw,1);if(i)quad(p,s,t,q);p=s;q=t})}}{let p=-1,q=-1;edge.forEach(([x,y,ox,oy],i)=>{const s=at(x,y,.008*z,-ox,-oy,splay/deep,2,tier,0,1),t=at(x-ox*splay,y-oy*splay,-deep,-ox,-oy,splay/deep,2,tier,1,.55);if(i)quad(p,s,t,q);p=s;q=t})}{const m=Math.max(3,Math.ceil(2*W2/.045));let p=-1,q=-1;for(let i=0;i<=m;i++){const x=-W2+2*W2*i/m;const s=at(x,s0-.02,-deep,0,0,1,3,great?1+tier:0,0,1),t=at(x,s1,-deep,0,0,1,3,great?1+tier:0,0,1);if(i)quad(p,s,t,q);p=s;q=t}}sweep(-W2-fw-.01*z,W2+fw+.01*z,[[s0-.05*z,0],[s0-.034*z,.058*z],[s0-.028*z,.068*z],[s0+.004*z,.068*z]],5,tier,[.55,.8,1,1]);{const c=arc/2,yb=.03*z,yt=top-.055*z;box(c-pw,c+pw,yb,yt,0,ph,4,0,.75);const st=[[.05,1.24,.7],[.078,1.28,1],[.096,1.14,.8],[.11,1,.8],[.4,.98,1],[.7,.9,1],[.712,1.12,.8],[.728,1.12,1],[.742,.92,.7],[.778,1.02,1],[.808,1.24,1],[.834,1.5,.8]];const nt=great?12:8;for(const cx of n===2?[c-.07*z,c+.07*z]:[c]){let row=[];st.forEach(([v,k,ao],i)=>{const now=[],R=rs*k,dv=i?(st[i][1]-st[i-1][1])*rs/Math.max(1e-4,(st[i][0]-st[i-1][0])*bh):0,dn=i+1<st.length?(st[i+1][1]-st[i][1])*rs/((st[i+1][0]-st[i][0])*bh):dv,sl=Math.max(-1.6,Math.min(1.6,(dv+dn)/2));for(let j=0;j<=nt;j++){const t=j/nt*Math.PI;now.push(at(cx-R*Math.cos(t),v*bh,ph*.8+R*1.15*Math.sin(t),-Math.cos(t),-sl,Math.sin(t)+.02,4,1+j/nt,1,ao*(.55+.45*Math.sin(t))))}if(i)for(let j=0;j<nt;j++)quad(row[j],row[j+1],now[j+1],now[j]);row=now});const bw=rs*1.74;const ha=ph*.8+rs*1.15*1.5;box(cx-bw,cx+bw,.833*bh,top-cor+.012*z,0,ha,4,.5,.85);box(cx-bw*.88,cx+bw*.88,top-cor+.012*z,yt,0,ha*.92,4,.5,.8)}}sweep(-ex,ex,[[top-cor,0],[top-cor,.026*z],[top-.1*z,.026*z]],6,tier,[.6,1,.75]);sweep(-ex,ex,[[top-.1*z,.026*z],[top-.096*z,.04*z],[top-.056*z,.044*z],[top-.056*z,.09*z],[top-.046*z,.098*z],[top-.036*z,.112*z],[top-.026*z,.12*z],[top-.012*z,.124*z],[top,.124*z]],5,tier,[.7,.9,.8,.85,1,1,1,1,1]);sweep(-ex,ex,[[0,.078*z],[.03*z,.078*z],[.05*z,.052*z],[.058*z,0]],5,tier,[.5,.9,.9,.6]);if(tier>=1){const m=Math.max(1,Math.round(64/n)),w=arc/m;for(let j=0;j<m;j++){const x=-arc/2+(j+.5)*w;box(x-w*.34,x+w*.34,top-.09*z,top-.056*z,.04*z,.064*z,5,tier,.9)}}}from.push([i0,I.length-i0])}bh=1;y0=0;{const i0=I.length,g=Well3D.bandBase(NB-1,3);sweep(0,TAU,[[g.y0+g.h,.016],[MOUTH-.12,.016],[MOUTH-.12,.05],[MOUTH,.05]],7,0);from.push([i0,I.length-i0])}const fine=[];if(WellWin.BEND){const J=[],j1=I.length,mid=new Map;const half=(a,b)=>{const k=a<b?a*4194304+b:b*4194304+a,was=mid.get(k);if(was!==void 0)return was;const n=V.length/FL;for(let i=0;i<FL;i++)V.push((V[a*FL+i]+V[b*FL+i])/2);mid.set(k,n);return n};from.forEach((f,bd)=>{const j0=J.length,st=[],lim=bd<9?CUT:CUT_FAR*Well3D.bandBase(Math.min(bd,NB-1),3).h;if(bd>=NB)return;for(let i=f[0];i<f[0]+f[1];i++)st.push(I[i]);while(st.length){const c=st.pop(),b=st.pop(),a=st.pop(),ya=V[a*FL+1],yb=V[b*FL+1],yc=V[c*FL+1];const e=[Math.abs(ya-yb),Math.abs(yb-yc),Math.abs(yc-ya)],k=e.indexOf(Math.max(...e));if(e[k]<=lim){J.push(a,b,c);continue}const[p,q,r]=k===0?[a,b,c]:k===1?[b,c,a]:[c,a,b],m=half(p,q);st.push(p,m,r,m,q,r)}fine[bd]=[j1+j0,J.length-j0]});for(const x of J)I.push(x)}built={v:new Float32Array(V),i:new Uint32Array(I),at:from,fine};return built}const COMMON=`
uniform vec2 u_res; uniform vec3 u_pp, u_mc, u_lid; uniform float u_time, u_eye, u_boost, u_gloom, u_rim, u_wide, u_say, u_bent, u_won; uniform vec3 u_rest;
/* u_mc: where the bend has put the mouth - its middle, its distance; u_lid: the ring of the near wall that reaches farthest over it - its
   middle, its size; u_won: the orange has come into the light, 0 .. 1; u_bent: 0 a straight shaft .. 1; u_say: 1 while words stand over the well */
const float PI = 3.14159265, TAU = 6.28318531, MY = 14.0;
const vec3 ACC = vec3(0.902, 0.302, 0.161), BONE = vec3(1.0, 0.975, 0.935);
float sq(float x) { return x * x; }
float h1(float n) { return fract(sin(n * 12.9898 + 4.1) * 43758.5453); }
float h2(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1.0, 0.0)), f.x), mix(h2(i + vec2(0.0, 1.0)), h2(i + 1.0), f.x), f.y); }
#ifdef WELLSTONE
float law(float y) { float t = clamp(y / 13.0, 0.0, 1.0); return 0.19 + 0.25 * t + 1.23 * pow(t, 3.4); }
#else
float law(float y) { float t = clamp(y / 13.0, 0.0, 1.0); return 0.10 + 0.32 * t + 1.25 * pow(t, 3.4); }
#endif
float shaftOf(float ang) { float s = 0.0; for (int i = 0; i < 9; i++) { float f = float(i), c = f / 9.0 * TAU + u_time * 0.03 + h1(f) * 0.8, d = abs(mod(ang - c + PI, TAU) - PI); s = max(s, (1.0 - smoothstep(0.02, 0.10 + 0.09 * h1(f * 3.0), d)) * (0.45 + 0.55 * h1(f * 7.0))); } return s; }
vec2 at_() { return vec2(gl_FragCoord.x, u_res.y - gl_FragCoord.y); }
vec2 fromEye() { return at_() - u_mc.xy; }
/* where the words stand, 1 under them: the head of the window; upright, all that is over and under the shaft's own box */
float words() {
  float H = u_pp.z, yy = (u_res.y - gl_FragCoord.y) / H, xx = gl_FragCoord.x / H, t = (u_pp.y - 0.42 * H) / H;
  if (u_res.x < u_res.y) return u_say * (1.0 - smoothstep(t - 0.02, t + 0.09, yy) * (1.0 - smoothstep(t + 0.95, t + 1.04, yy)));
  float foot = smoothstep(t + 0.88, t + 0.96, yy) * (1.0 - smoothstep(0.16, 0.44, abs(gl_FragCoord.x - u_pp.x) / H));
  return u_say * max(exp(-sq(yy / 0.165)) * (1.0 - smoothstep(0.90, 1.15, xx) * (1.0 - smoothstep(1.4, 1.6, xx))), 0.88 * foot);
}
/* the light falls down the shaft and is thickest under the mouth; the mouth is a white sun with the accent for its ring */
vec3 air(vec3 col, float sh, bool sky) {
  float H = u_pp.z, rho = length(fromEye()) / H, mr = 0.55 / max(0.02, u_mc.z), r1 = rho / mr, rn = sky ? r1 : mix(r1, max(1.0, r1), u_bent), near = rho / 0.42, out_ = sky ? step(1.0, r1) : mix(step(1.0, r1), 1.0, u_bent), far_ = max(0.0, rn - 1.0), lift = law(u_eye + 1.0), up = clamp((u_boost - 1.0) / 2.05, 0.0, 1.0), top = smoothstep(0.90, 1.0, up);
  col += BONE * (0.07 + 0.13 * lift + 0.10 * up * up) * exp(-far_ * (0.60 - 0.28 * up)) * out_ * (0.45 + 1.1 * sh);
  col += BONE * sh * (0.030 + 0.085 * lift + 0.10 * up * up) * exp(-near * (1.6 - 0.7 * up)) * out_;
  col += BONE * top * (0.10 + 0.22 * sh) * exp(-far_ * 0.42) * out_;   // (the summit's course: the light is out of its mouth)
  if (sky && rn < 1.0) col = BONE * (0.80 + 1.5 * exp(-sq(rn / 0.80)));
  // (the ring goes round the light as it is SEEN: along the mouth where the eye has it free, and along the edge of the near wall where the
  //  bend has slid that before it - so the light is whole at every height. od: how far outside the light's own shape, in mouths)
  float rw = max(1.5 / (mr * H), 0.045), oa = r1 - 1.0, ob = (length(at_() - u_lid.xy) - u_lid.z) / (mr * H), od = 0.5 * (oa + ob + sqrt(sq(oa - ob) + 0.012 * u_bent)), rd = abs(od);
  col = mix(col, mix(ACC, vec3(1.0, 0.62, 0.40), 0.35 * (1.0 - smoothstep(0.0, rw, od + rw))), (1.0 - smoothstep(rw * 0.7, rw * 1.3, rd)) * u_rim);
  col += ACC * u_rim * (0.26 * exp(-rd / 0.10) + 0.10 * (1.0 - 0.85 * u_rest.y) * exp(-sq((od - 0.5) / 0.7)) * step(0.0, od) * (0.4 + sh));   // (on the pale ledge the haze of the ring would be pink smudges)
  col += (ACC * 0.95 + vec3(0.10, 0.05, 0.0)) * u_won * step(0.0, od) * (0.62 * exp(-od / 0.55) * (0.55 + 0.45 * sh) + 0.30 * exp(-od / 2.6) * (0.25 + 1.3 * sh));
  if (u_wide > 0.5) {
#ifdef WELLSTONE
    const float EDGE = 0.50;
#else
    const float EDGE = 0.72;
#endif
    vec2 px = (at_() - u_pp.xy) / H; col *= 1.0 - EDGE * smoothstep(0.66, 1.45, length(px / vec2(0.92, 0.74)));
    col *= 1.0 - mix(0.84, 0.94, up) * words();
  }
  col = mix(col, 0.55 + 0.45 * (1.0 - exp(-(col - 0.55) / 0.45)), step(0.55, col));
  return max(col, vec3(0.0)) + (h2(gl_FragCoord.xy + 0.37) - 0.5) / 255.0;
}
`;const SKY_VS="#version 300 es\nvoid main(){gl_Position=vec4(float(gl_VertexID & 1) * 4.0 - 1.0, float(gl_VertexID >> 1) * 4.0 - 1.0, 0.0, 1.0);}";const SOFTSTART=1;const SO_=typeof location==="undefined"?null:new URLSearchParams(location.search).get("softstart");export const SOFTSTART_ON=SOFTSTART===1?SO_!=="0":SO_==="1";const SKY_FS="#version 300 es\nprecision highp float;\nout vec4 o_;"+COMMON+"void main() { vec2 p = fromEye(); o_ = vec4(air(vec3(0.0), shaftOf(atan(p.y, p.x)), true), 1.0); }";const VS=`#version 300 es
precision highp float;
layout(location=0) in vec3 a_p; layout(location=1) in vec3 a_n; layout(location=2) in vec2 a_id; layout(location=3) in vec3 a_q;
uniform vec2 u_res; uniform vec3 u_pp, u_co; uniform vec4 u_bd; uniform vec4 u_ph; uniform float u_eye, u_time; uniform highp sampler2D u_st; uniform float u_screw, u_cut;
/* u_bd: how far over the eye the shaft begins to curl, how tightly, how deep the wall breathes, how far the courses whirl;
   u_ph: which way it curls, how that way turns with height, the pressed course's middle over the eye */
float whirl(float e) { float x = max(0.0, abs(e) - 0.42); return sign(e) * (sqrt(x * x + 0.0225) - 0.15); }
out vec3 v_p; out vec3 v_n; out vec4 v_q; out float v_m; flat out vec2 f_id; flat out vec4 f_s; out float v_s;
/* u_co: the course, its cells, the angle its first window's middle stands at */
void main() {
  float k = float(gl_InstanceID) / u_co.y * 6.28318531, a = a_p.x + u_co.z + k, d = a_p.y - u_eye;
  // THE TWO ROADS: the courses are the threads of a screw, cut open at one side (u_cut: the cell that begins there), so a ledge runs on into a
  // higher one; the columns lean the other way, the more the higher. rise: how far up its thread a stone comes to stand, in courses
  // (the collar under the mouth, one ring: its foot goes with the last course's head, its lip stays at the mouth)
  float neck = step(6.5, a_id.x), rise = ${THREADS.toFixed(1)} * ((a_p.x + 3.14159265 / u_co.y * (1.0 - neck)) / 6.28318531 + mod(float(gl_InstanceID) - u_cut + u_co.y, u_co.y) / u_co.y - ${PIV}); v_s = u_co.x + rise;
  if (u_screw > 0.0005) {
    float s = u_co.x + mix(a_q.x, 1.0, neck) + u_screw * rise;
    if (neck < 0.5 || a_p.y < 13.6) d = (s < 9.0 ? s : 9.0 + (1.0 - pow(0.8, s - 9.0)) / 0.2) - u_eye;
    a += ${LEAN} * u_screw * log(max(d, 0.42));
  }
  v_p = vec3(a_p.x + k, a_p.y, a_p.z); v_n = a_n; v_q = vec4(a_p.x, a_q); v_m = a_id.y; f_id = vec2(a_id.x, u_co.x); f_s = texelFetch(u_st, ivec2(gl_InstanceID, int(u_co.x + 0.5)), 0);
  // (along an arc of the shaft's own length: up = how much of it lies over the row, h half the angle it has turned by there; straight, h is 0 and nothing moves)
  float up = max(0.0, d - u_bd.x), h = 0.5 * u_bd.y * up, sc = abs(h) < 1e-3 ? 1.0 : sin(h) / h, ph = u_ph.x + u_ph.y * up;
  a += u_bd.w * whirl(log(max(d, 0.06) / u_ph.z));
  float rr = a_p.z * (1.0 + u_bd.z * sin(up * 2.0 - u_time * 1.1) * smoothstep(0.0, 1.2, up)), pe = rr * cos(a - ph), pn = rr * sin(a - ph), oe = up * sc * sin(h) + pe * cos(2.0 * h);
  d = min(d, u_bd.x) + up * sc * cos(h) - pe * sin(2.0 * h);
  vec2 q = 0.55 * u_pp.z * (oe * vec2(cos(ph), sin(ph)) + pn * vec2(-sin(ph), cos(ph)));
  gl_Position = vec4((2.0 * u_pp.x / u_res.x - 1.0) * d + 2.0 * q.x / u_res.x, (1.0 - 2.0 * u_pp.y / u_res.y) * d - 2.0 * q.y / u_res.y, (20.02 * d - 0.8) / 19.98, d);
}`;const FS=`#version 300 es
precision highp float;
in vec3 v_p; in vec3 v_n; in vec4 v_q; in float v_m; flat in vec2 f_id; flat in vec4 f_s; in float v_s;
uniform float u_rowY, u_rowE, u_rowB, u_fam, u_map; uniform vec4 u_road, u_side; uniform float u_screw, u_sign; uniform vec3 u_co; out vec4 o_;`+COMMON+PLAN_FN+`
float mot(vec2 q, float o, float f) {
`+planSay("q","o","f")+`  if (f < 1.5 && o > 0.5) q.x = 1.0 - q.x;
  if (f < 0.5) { float a = length(q), b = length(1.0 - q); return min(min(abs(a - 0.333), abs(a - 0.667)), min(abs(b - 0.333), abs(b - 0.667))); }
  if (f < 1.5) { float a = q.x + q.y; return min(min(abs(a - 0.333), abs(a - 0.667)), min(abs(a - 1.333), abs(a - 1.667))) * 0.707; }
  if (f < 2.5) { if (o > 0.5) q = q.yx; float w = 0.055 * sin(6.283 * q.y); return min(abs(q.x - 0.333 - w), abs(q.x - 0.667 - w)); }
  float l = length(min(q, 1.0 - q)); return abs(l - 0.333);
}
float line(float d, float w, float aa) { return 1.0 - smoothstep(w, w + aa, d); }
/* how much light the windows of this side give (one all round, but on the plan) */
float side_(vec2 e) { vec2 w = smoothstep(-0.60, 0.60, e / max(length(e), 1.0)); return mix(mix(u_side.x, u_side.y, w.x), mix(u_side.z, u_side.w, w.x), w.y); }
void main() {
  float part = f_id.x, b = f_id.y, a = v_p.x, y = v_p.y, r = v_p.z, h = 1.0 - r, x = v_q.x, v = v_q.y, d = v_q.z, ao = v_q.w, m = v_m;
  float bh = b < 9.0 ? 1.0 : pow(0.8, b - 9.0), z = bh, E = f_s.x * 4.0, path = f_s.y, dead = f_s.z, deny = f_s.w;
  vec3 N = normalize(v_n); vec2 e0 = fromEye(); float sh = shaftOf(atan(e0.y, e0.x)), px = fwidth(y) + fwidth(x), fz = 1.0 / (1.0 + 26.0 * px);
  float own = path; if (u_road.w > 0.0) path = 0.0;
  E *= 1.0 - 0.62 * u_screw * smoothstep(0.42, 0.80, length(e0) / u_pp.z);   // (the outermost windows of a screwed tower are huge: their light stands low)
  // ---- the stone
  vec2 gp = vec2(a, y + r * 2.3); float al = 0.66 + (0.12 * (vn(gp * vec2(46.0, 40.0)) - 0.5) + 0.11 * (vn(gp * vec2(11.0, 9.0) + 3.0) - 0.5)) * fz;
  al = mix(al, 0.68, 0.6 * smoothstep(12.4, 13.4, y));   // (the last stones, seen close as the eye goes out: plain, washed by the light)
  float dt = (1.0 - v) * bh, up = clamp((u_eye - 3.0) / 5.0, 0.0, 1.0); if (part > 1.5 && part < 2.5) al = mix(al, 0.68, 0.7);
  if (part < 0.5) {
    float yy = y * 8.0 / z, j = min(fract(yy), 1.0 - fract(yy)) * z / 8.0; al *= 1.0 - 0.30 * line(j, 0.0025, px) * fz;
    al *= 0.93 + 0.10 * h1(floor(yy) * 7.0 + b * 3.0);
#ifdef WELLSTONE
    // (every course in its own stones, one joint over the middle of the stone under it)
    { float co = floor(yy), fb = fract(a / TAU * 46.0 + 0.5 * mod(co, 2.0)), e = min(fb, 1.0 - fb) * TAU / 46.0; al *= (1.0 - 0.34 * line(e, 0.0024, px) * fz) * (0.90 + 0.20 * h1(floor(a / TAU * 46.0 + 0.5 * mod(co, 2.0)) * 3.7 + co * 11.0 + b * 5.0)); }
#endif
    ao = smoothstep(-0.02, 0.05, d - 0.044 * z + 0.02) * 0.45 + 0.55; ao *= 0.5 + 0.5 * smoothstep(0.0, 0.10 * z, dt - 0.15 * z);
  }
  if (part > 3.5 && part < 4.5) {
    al *= m < 0.4 ? 0.92 : m < 0.6 ? 1.16 : 1.06;
    if (m > 0.99 && b > 4.5 && v > 0.125 && v < 0.69) { float t = (m - 1.0) * 7.0, f = abs(fract(t) - 0.5) * 2.0; al *= 1.0 - 0.45 * smoothstep(0.35, 0.9, f) * fz; N = normalize(N + vec3(0.45 * (fract(t) - 0.5) * fz, 0.0, 0.0)); }
    float yy = y * 4.0 / z, j = min(fract(yy), 1.0 - fract(yy)) * z / 4.0; if (m < 0.4) al *= 1.0 - 0.35 * line(j, 0.003, px) * fz;
  }
#ifdef WELLSTONE
  // THE MASON'S STROKES: fine lines round the shaft, on every stone that faces it, as the night's print and the title have them; gone where they would crowd
  if (part < 0.5 || (part > 3.5 && part < 6.5)) {
    // (near stones have them finer: a line stays about as wide on the glass at every height, one set going over into the next)
    float P = 0.0170 * z, py = max(fwidth(y), 1e-6), l = max(log2(P / (py * 4.6)), 0.0), i = floor(l), q = y / P + 0.13 * vn(vec2(a * 9.0, y * 3.0));
    float k0 = abs(fract(q * exp2(i)) - 0.5) * 2.0, k1 = abs(fract(q * exp2(i + 1.0)) - 0.5) * 2.0, k = mix(smoothstep(0.30, 0.90, k0), smoothstep(0.30, 0.90, k1), l - i);
    al *= 1.0 + (part < 0.5 ? 0.27 : part < 4.5 ? 0.06 : 0.20) * (0.42 - k) * (1.0 - smoothstep(0.24, 0.56, py / P)) * smoothstep(0.30, 0.70, abs(N.z));
  }
#endif
  // (every ring is laid in blocks; over a window the stones are wedges)
  if (part > 4.5 && part < 6.5 && (v > 0.6 || v < 0.1)) { float w = TAU / 32.0, j = abs(fract(x / w + 0.5) - 0.5) * w; al *= (1.0 - 0.42 * line(j, 0.0022, px) * fz) * (0.94 + 0.12 * h1(floor(x / w + 0.5) * 3.0 + b * 7.0)); }
  if (part < 0.5 && dt < 0.26 * z && d < 0.13 * z) { float w = TAU / 64.0, j = abs(fract(x / w) - 0.5) * w; al *= 1.0 - 0.38 * line(j, 0.0020, px) * fz; }
  if (part > 5.5 && part < 6.5 && m > 1.5) {
    // the cut band: the well's own pillar's pattern, a quiet groove round the tower
    float s = 0.050 * z, u = (x + 10.0) / s; vec2 q = vec2(fract(u), clamp((v * bh - (bh - 0.150 * z)) / s, 0.0, 1.0)); float k = line(mot(q, mod(floor(u), 2.0), u_fam), 0.07, px / s) * fz * step(0.02, q.y) * step(q.y, 0.98) * step(0.5, N.z);
    al *= 1.0 - 0.62 * k;
  }
  // ---- the light: the mouth, grazing at the foot; the lit course, from across the shaft; the window's own
  vec2 Lm = normalize(vec2(r, max(0.05, MY - y))); float over = 0.124 * z - h, reach = max(0.0, over) * (MY - y) / r, dm = max(0.0, N.z * Lm.x + N.y * Lm.y);
  float s = part > 4.5 && dt < 0.057 * z ? 1.0 : 1.0 - 0.92 * smoothstep(-0.035, 0.035, reach - dt + 0.05 * z), L = law(y);
  float I = (dm * s * 3.6 * (0.80 + 0.45 * sh) + 0.030 + (0.075 + 0.16 * up * up) * (0.5 + 0.5 * N.z - 0.3 * N.y)) * L * mix(1.0, 0.62, smoothstep(0.2, 0.9, u_rowY - y));
#ifdef WELLSTONE
  const float FALL = 1.75, RING = 0.66;      // (the lit course reaches the stones you stand among)
#else
  const float FALL = 1.10, RING = 0.50;
#endif
  float dy = u_rowY - y; vec2 Lr = normalize(vec2(1.15, dy)); float rowE = u_rowE * side_(e0), ring = rowE * max(0.0, N.z * Lr.x + N.y * Lr.y) / (1.0 + sq(dy / FALL)) * RING;
  I += ring + 0.020 + rowE * 0.085 * max(0.0, -N.y) / (1.0 + sq(dy / 1.3));
  // (in the light the stone goes pale: what parts the offered windows stays dark, so they are counted at once)
  if (abs(b - u_rowB) < 0.5 && (part < 0.5 || (part > 3.5 && part < 4.5))) I *= 1.0 - 0.66 * smoothstep(8.5, 11.0, b);
  if (part > 3.5 && part < 4.5) I *= mix(0.40, 1.0, fz) * (1.0 - 0.60 * up * (1.0 - smoothstep(0.35, 0.75, abs(dy)))); if (part > 6.5) I *= mix(1.6, 0.30, u_rim);
  vec3 col = BONE * al * ao * I;
  vec3 warm = mix(vec3(1.0, 0.90, 0.77), BONE, clamp(E * 0.7, 0.0, 1.0) * (1.0 - 0.75 * step(1.5, u_map)));
  if (part < 0.5) col += (warm * E * 0.26 + ACC * path * (1.0 - 0.85 * words()) * 0.20) * al * exp(-max(0.0, d - 0.044 * z) / (0.055 * z));
  if (part > 0.5 && part < 1.5) {
    float in_ = 1.0 - smoothstep(0.0, 0.8, m); col += warm * al * E * (0.08 + 0.62 * in_ * in_);
    float t = abs(m - 0.55), w = 0.125, aa = max(0.03, fwidth(m)), on = path * (1.0 - 0.85 * words());
    col = mix(col, vec3(0.0), 0.70 * on * (1.0 - smoothstep(w + 0.07, w + 0.07 + aa, t))); col = mix(col, ACC * (1.12 - 1.1 * t), on * (1.0 - smoothstep(w, w + aa, t)));
    col += ACC * al * 0.16 * on * smoothstep(w, w + 0.10, t);
  }
  if (part > 1.5 && part < 2.5) { float t = d; col += ACC * path * (1.0 - 0.85 * words()) * al * 0.22 * exp(-t * 3.5); col = col * (1.0 - 0.7 * t) + warm * al * E * (0.52 + 0.55 * t) * (0.80 + 0.35 * max(0.0, -N.y)); }
  if (part > 2.5 && part < 3.5) {
    float bn = b < 9.0 ? 1.0 : bh, wS = TAU / 16.0 * bn, hw = 0.5 * wS, Y = v * bh, g = 0.86 + 0.24 * smoothstep(0.15 * bh, 0.62 * bh, Y);
#ifdef WELLSTONE
    col = warm * E * g + BONE * (0.030 + 0.035 * smoothstep(0.62 * bh, 0.15 * bh, Y)) * (0.4 + 2.2 * L);
    float lead = m < 0.5 && b < 9.0 ? 0.85 * max(line(abs(x), 0.0030 * bn, px), line(abs(Y - 0.47 * bh), 0.0030 * bn, px)) : 0.0;
#else
    col = warm * E * g + BONE * 0.010;
    float lead = 0.0;
#endif
    if (m > 0.5 && b < 9.5) {
      // the lead between the panes, thin and pale on the light: it gives the window its scale and never cuts it
      float ys = 0.71 * bh - hw, fq = abs(fract(x / wS + 0.5) - 0.5) * wS, rq = length(vec2(fract(x / wS) - 0.5, (Y - ys) / wS)) * wS, tr = Y > ys ? abs(rq - hw) : fq; lead = line(tr, 0.0040 * bn, px);
      // (richer by the order: a round light between the heads, then a second arch in each)
      if (m > 2.5 && u_sign < -0.5) lead = max(lead, line(abs(length(vec2(fq, Y - ys - 0.88 * hw)) - 0.24 * hw), 0.0030 * bn, px));
      if (m > 3.5 && u_sign < -0.5) lead = max(lead, 0.7 * line(Y > ys ? abs(rq - 0.70 * hw) : abs(abs(fract(x / wS) - 0.5) * wS - 0.70 * hw), 0.0024 * bn, px));
    }
    // (on the plan a lit window is one climb: it carries its pillar's pattern, as the tile does that pays for it)
    float lot = step(1.5, u_map) * step(0.1, f_s.w); if (lot > 0.5) { vec2 q = vec2(x / 0.19 + 0.5, 0.5 - (Y - 0.567 * bh) / 0.225); float s_ = 0.19, k = step(abs(q.y - 0.5), 0.5) * line(mot(clamp(q, 0.0, 1.0), step(0.65, fract(f_s.w * 4.0 - 0.1)), floor(f_s.w * 4.0 - 0.1)), 0.034, px / s_); lead = k * smoothstep(0.40, 0.72, E); }
    // (WELLSIGN: in the climb the glass carries the cut of the pillar whose well this is. Lit it is thin lead with the lamp behind it, out it is a pale lattice
    //  of stone, low. A window of the lower courses has one sheet of it: the cut you see from below, and on down the glass as you rise past it; a wide one has
    //  a whole cut in each of its lights while it is lit, and a large sheet when it is out. u_sign: how far the cut stands, 0 .. 1; under 0 = none)
    if (u_sign > -0.5 && u_map < 1.5 && b < 9.5) {
      bool wide = m > 0.5, each = wide && E > 0.12; float n_ = 16.0 / u_co.y, W_ = 0.5 * TAU / u_co.y - (0.126 + 0.020) * z - (u_co.y < 2.5 ? 0.085 : u_co.y < 4.5 ? 0.028 : 0.0) * z, p_ = 2.0 * W_ / n_;
      float s_ = each ? 0.86 * p_ : wide ? 0.30 * bn : 0.165, xl = (x + W_) / p_, fx = (fract(xl) - 0.5) * p_, k_ = each ? floor(xl) : floor(v_p.x / (TAU / 16.0) + 0.5), mid_ = wide ? 0.545 * bh : 0.567 * bh;
      vec2 r = each ? vec2(fx / s_ + 0.5, 0.5 - (Y - mid_) / s_) : vec2(x / s_ + 0.5, wide ? (0.71 * bh - Y) / s_ : 0.5 - (Y - mid_) / 0.225), c_ = floor(r);
      float t = line(mot(fract(r), mod(each ? k_ : c_.y + (wide ? c_.x : k_), 2.0), u_fam), each ? 0.026 : 0.030, px / s_) * step(0.0, r.y) * (each ? step(abs(r.x - 0.5), 0.5) * step(r.y, 1.0) : 1.0);
      float on_ = u_sign * (wide ? smoothstep(0.12, 0.26, E) : smoothstep(0.14, 0.32, E)) * (1.0 - 0.55 * smoothstep(1.2, 2.6, E)), hot = exp(-(sq((each ? fx : x) / (wide ? 0.30 * p_ : 0.060)) + sq((Y - mid_) / (wide ? 0.42 * p_ : 0.090)))) * step(b, 8.5);
      if (wide) { float ya = 0.71 * bh - 0.5 * p_, tr = Y > ya ? abs(length(vec2(fx, Y - ya)) - 0.5 * p_) : 0.5 * p_ - abs(fx); if (each) t = max(t * (Y > ya ? step(length(vec2(fx, Y - ya)), 0.5 * p_) : 1.0), 0.8 * line(tr, 0.0035 * bn, px)); }
      lead = 0.0; col *= 1.0 + (0.34 * hot - 0.10) * on_; col *= 1.0 - (0.40 + 0.20 * smoothstep(0.30, 0.62, E)) * (1.0 - 0.28 * hot) * on_ * t * (1.0 - smoothstep(0.034, 0.060, px / bn));
      col += BONE * t * u_sign * (1.0 - smoothstep(0.05, 0.12, E)) * (1.0 - dead) * (wide ? 0.36 : 0.80) * (0.030 + 0.075 * smoothstep(0.10, 0.60, Y / bh)) * (0.55 + 1.6 * L) * (1.0 - smoothstep(0.030, 0.055, px));
    }
    col *= 1.0 - max(0.74 * lot, mix(0.72, 0.20, smoothstep(0.35, 0.85, E))) * lead * (1.0 - (lot > 0.5 ? smoothstep(0.034, 0.060, px / bn) : smoothstep(0.014, 0.026, px / bn)));
    // a closed road: the glass out, an iron grille in it, which answers a press
    float s2 = 0.11 * z, cx = (0.5 - max(abs(fract((x + Y) / s2) - 0.5), abs(fract((x - Y) / s2) - 0.5))) * s2;
    col = mix(col, BONE * (0.050 + 0.70 * deny), dead * line(cx, 0.0045 * z, px) * 0.9);
  }
  if (part > 3.5 && part < 4.5) { float s2 = abs(N.x); col += warm * al * ao * E * mix(0.24, 0.13, up) * s2 * smoothstep(0.10, 0.25, v) * (1.0 - smoothstep(0.70, 0.88, v)); }
  if (part > 4.5 && part < 6.5 && v > 0.5) col += warm * al * ao * E * (0.05 + 0.34 * max(0.0, -N.y)) * exp(-h / (0.10 * z));
  if (part > 4.5 && part < 5.5 && v < 0.2 && v > 0.08) col += warm * al * E * 0.20;
  // (far up a course is thinner than a dot or two: it goes to its own even tone, a calm ring of stone)
  float ring_ = 0.5 + 0.5 * cos(TAU * v), calm = smoothstep(0.022, 0.075, px / z) * step(0.5, b);
  col = mix(col, BONE * (0.10 + 0.34 * L) * (0.72 + 0.28 * ring_) * (0.85 + 0.30 * sh) + mix(vec3(0.96, 0.97, 0.98) * E * 0.90, ACC * 1.12, 0.86 * path) * step(0.5, part) * step(part, 3.5) * min(u_map, 1.0), 0.94 * calm);   // (u_map: a finished well shows its map)
  if (u_road.w > 0.0) {
    // THE ROAD UP: the orange runs in the ledge of one thread, past every window of the best climb, and fills them. u_road: where it begins and
    // where its head is (in courses along the thread), which of the two threads, how full it stands. on the thread's own courses the windows
    // hang under the ledge, on the other thread's they stand on it: q_ is the same place on the road for both
    float other = step(0.5, abs(mod(b - u_road.z + 0.5, ${THREADS.toFixed(1)}) - 0.5)), q_ = v_s - other, C = 1.0 - calm, Y = v * bh;
    float bed = step(4.5, part) * step(part, 5.5) * step(0.80, v) * (1.0 - other), ac = clamp((h - 0.040 * z) / (0.084 * z), 0.0, 1.0), cap = 0.10 * (1.0 - sqrt(max(0.0, 1.0 - sq(2.0 * ac - 1.0)))) * bed;
    // (it begins at the lower edge of what pours over the sill, turns the corner in a curve, narrow at the ledge's edge, and fills the ledge as it goes)
    float far_ = smoothstep(2.4, 3.6, b), new_ = smoothstep(0.0, 0.62, q_ - u_road.x), thin = mix(1.0, smoothstep(0.62 - 0.90 * new_, 0.70 - 0.90 * new_, ac), bed), up_ = mix(0.55 + 0.45 * new_, 1.0, bed);
    float on = `+(SOFTSTART_ON?"mix(smoothstep(-0.004, 0.004, q_ - u_road.x - 0.010), smoothstep(-0.060, 0.045, q_ - u_road.x - 0.020 - 0.070 * sq(1.0 - ac)), bed)":"smoothstep(-0.004, 0.004, q_ - u_road.x - 0.010 - 0.110 * sq(1.0 - ac) * bed)")+` * thin * up_ * (1.0 - smoothstep(u_road.y - cap - 0.02, u_road.y - cap, q_)) * u_road.w, head = exp(-max(0.0, u_road.y - q_) / 0.10);
    // (one skin for all of it: along the ledge, up a window, over a sill)
    vec2 n_ = bed > 0.5 ? vec2(q_ * 11.0 - u_time * 0.9, h * 110.0 / z) : vec2(x * 34.0, Y * 22.0 / z - u_time * 0.8); float flow = vn(n_) * 0.65 + vn(n_ * 2.3 + 7.0) * 0.35, white_ = smoothstep(0.35, 0.75, E);
    float side = other > 0.5 ? Y : max(0.0, dt - 0.05 * z);   // (how far from the lit ledge: over it, or under it)
    // (turned stones show their sides: no side is a black splinter)
    col = max(col, BONE * al * ao * (0.036 + 0.34 * L * (0.4 + 0.6 * abs(N.x))) * (1.0 - step(2.5, part) * step(part, 3.5)) * u_screw);
    // THE REST OF THE WAY (WELLREST): the same ledge from where the orange stopped up to the light, and what lies on it is the light's own, come down to
    // meet it. u_rest: where its foot is on the thread, how strong it is, over how many courses it dies out there. it comes from above: the farther down,
    // the weaker. (as bright at its foot as under the mouth, a well that let nobody through read as a win)
    if (u_rest.y > 0.0) {
      float mo = (1.0 - other) * u_rest.y * smoothstep(u_rest.x, u_rest.x + u_rest.z, q_) * smoothstep(u_road.y - cap - 0.02, u_road.y - cap, q_), glow = 0.57 + 0.35 * smoothstep(0.0, 6.0, q_);
      float jn = abs(fract(q_ * 16.0) - 0.5) / 16.0, grain = (0.74 + 0.52 * vn(vec2(q_ * 26.0, h * 90.0 / z))) * (1.0 - 0.34 * (1.0 - smoothstep(0.0012, 0.0050, jn))), lip = 0.50 + 0.70 * exp(-sq((ac - 0.38) / 0.34));
      col = mix(col, BONE * glow * grain * lip * (0.75 + 0.45 * al), 0.90 * mo * bed * C);
      col += BONE * al * ao * mo * (1.0 - bed) * 0.62 * exp(-max(0.0, dt - 0.05 * z) / (0.24 * z)) * (1.0 - step(2.5, part) * step(part, 3.5)) * step(part, 6.6) * C;
      col *= 1.0 + 0.45 * u_rest.y * (1.0 - step(2.5, part) * step(part, 3.5)) * smoothstep(0.6, 2.4, b);   // (the shaft over the orange stands in it)
      if (part > 2.5 && part < 3.5) col += BONE * mo * 0.10 * exp(-sq((Y - 0.86 * bh) / (0.20 * bh))) * (1.0 - 0.8 * dead) * C;   // (low: a white window says it was open)
      col = mix(col, BONE * glow * (0.45 + 0.65 * smoothstep(0.55, 0.92, v)), mo * calm * 0.85 * smoothstep(0.35, 0.80, v));
    }
    // the shut windows beside it: its light comes through them, low
    float by = on * (1.0 - other) * (1.0 - own) * (1.0 - 0.92 * white_);
    float grille = dead * line((0.5 - max(abs(fract((x + Y) / (0.11 * z)) - 0.5), abs(fract((x - Y) / (0.11 * z)) - 0.5))) * 0.11 * z, 0.0060 * z, px), W2 = 0.075 * (b < 4.5 ? 1.0 : b < 6.5 ? 1.7 : 2.4);
    vec3 lamp = (ACC * (0.38 + 0.58 * exp(-sq((Y - 0.70 * bh) / (0.30 * bh)))) + vec3(1.0, 0.54, 0.25) * 0.28 * exp(-sq((Y - 0.74 * bh) / (0.10 * bh)))) * (1.0 - 0.85 * grille);
    // the climb's own windows: full, hot in their middle
    vec3 full = ACC * 1.02 + vec3(1.0, 0.66, 0.36) * ((0.34 + 0.72 * exp(-(sq(x / (1.3 * W2)) + sq((Y - 0.52 * bh) / (0.24 * bh))))) * (0.78 + 0.40 * flow));
    if (part > 2.5 && part < 3.5) { col = mix(col, lamp, by * C); col = mix(col, full, own * C); }
    if (part > 1.5 && part < 2.5) col = mix(col, ACC * al * (0.30 + 0.75 * d + 0.35 * own), max(0.85 * by, 0.92 * own) * C);
    if (part > 0.5 && part < 1.5) col += ACC * al * (0.55 * by + 0.85 * own) * sq(1.0 - smoothstep(0.0, 0.9, m)) * C;
    // the ledge is a channel, and it is full
    vec3 liq = ACC * (0.55 + 0.75 * flow) + vec3(1.0, 0.62, 0.32) * (0.75 * exp(-sq((ac - 0.55) / 0.22)) * (0.45 + 0.75 * flow) + 0.6 * head);
    // (farther up it covers the heads of the piers and the small blocks too, or the ring would fall to crumbs)
    float head_ = step(3.5, part) * step(part, 4.5) * step(0.80, v) * (1.0 - other) * far_;
    col = mix(col, liq * mix(0.55 + 0.45 * smoothstep(0.0, 0.25, ac), 0.92, far_), 0.95 * on * max(bed, head_) * C);
    col += ACC * al * ao * on * (1.0 - bed) * 0.75 * exp(-side / (0.16 * z)) * step(part, 6.6) * C;
    // (and it goes in and out of each: over the sill where the window stands on the ledge, down from the ledge where it hangs under it)
    float pour = own * C * (part < 0.5 || (part > 4.5 && part < 6.5) ? 1.0 : 0.0) * (other > 0.5 ? 1.0 - smoothstep(0.170, 0.185, v) : smoothstep(0.735, 0.76, v) * (1.0 - bed)) * (1.0 - smoothstep(`+(SOFTSTART_ON?"0.72 * W2, 1.38 * W2":"1.02 * W2, 1.02 * W2 + max(px, 0.07 * W2)")+`, abs(x + 0.16 * W2 * (vn(vec2(Y * 34.0 / z - u_time * 0.5, 3.0)) - 0.5))));
    col = mix(col, (ACC * (0.62 + 0.60 * flow) + vec3(1.0, 0.62, 0.32) * 0.34 * (1.0 - smoothstep(0.0, W2, abs(x)))) * (0.55 + 0.75 * al * ao), (other > 0.5 ? `+(SOFTSTART_ON?"0.98":"0.92")+` : 0.62) * pour);
    col = mix(col, ACC * (0.55 + 0.75 * smoothstep(0.62, 0.95, v)) + vec3(1.0, 0.6, 0.3) * 0.25 * smoothstep(0.8, 0.98, v), on * (1.0 - other) * calm * (0.35 + 0.65 * smoothstep(0.5, 0.9, v)));
    col = mix(col, ACC * 1.15 + vec3(0.10, 0.06, 0.03), own * calm * step(0.5, part) * step(part, 3.5));
  }
  // (the last of a bent shaft stands in the light itself: the near side of the bend is a lit wall, never a dark lid)
  col += BONE * al * ao * (0.62 * exp(-(MY - y) / 0.55) + 0.20 * exp(-(MY - y) / 1.6)) * u_bent;
  o_ = vec4(air(col * u_gloom, sh, false), 1.0);
}`;const WELLSIGN=1;const asked_=typeof location==="undefined"?null:new URLSearchParams(location.search);export const WELLSIGN_ON=WELLSIGN===1?!asked_||asked_.get("wellsign")!=="0":!!asked_&&asked_.get("wellsign")==="1";export class WellWin extends Well3D{static ahead(){build();if(WellWin.GALLERY)Gallery.ahead()}static sources=[{vs:SKY_VS,fs:SKY_FS},{vs:VS,fs:FS}];static stone(){const on=s=>s.replace(/^#version 300 es\r?\n/,m=>m+"#define WELLSTONE 1\n");WellWin.sources=[{vs:SKY_VS,fs:on(SKY_FS)},{vs:VS,fs:on(FS)}]}static BEND=false;static GALLERY=false;hold=null;wide=false;pr=[];un=[];va=[];at=[];fine=[];lamp=new Float32Array(NB*16);hov=new Float32Array(NB*16);st=new Uint8Array(NB*16*4);was=0;gone=-1;rowEn=0;sw=0;mid=1.8;gal=null;noGal=false;constructor(cv){super(cv,null);const g=this.g;if(!g)return;for(const{vs,fs}of WellWin.sources){const p=g.createProgram();for(const[type,src]of[[g.VERTEX_SHADER,vs],[g.FRAGMENT_SHADER,fs]]){const s=g.createShader(type);g.shaderSource(s,src);g.compileShader(s);g.attachShader(p,s)}g.linkProgram(p);this.pr.push(p)}for(const p of this.pr){if(!g.getProgramParameter(p,g.LINK_STATUS))throw new Error((g.getAttachedShaders(p)||[]).map(o3=>g.getShaderInfoLog(o3)).join(" ")+g.getProgramInfoLog(p));const o2={},n=g.getProgramParameter(p,g.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=g.getActiveUniform(p,i);if(a)o2[a.name.replace("[0]","")]=g.getUniformLocation(p,a.name)}this.un.push(o2)}const m=build();const va=g.createVertexArray();this.va=[g.createVertexArray(),va];g.bindVertexArray(va);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,m.v,g.STATIC_DRAW);g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ELEMENT_ARRAY_BUFFER,m.i,g.STATIC_DRAW);let o=0;[3,3,2,3].forEach((n,k)=>{g.enableVertexAttribArray(k);g.vertexAttribPointer(k,n,g.FLOAT,false,FL*4,o*4);o+=n});this.at=m.at;this.fine=m.fine;g.bindTexture(g.TEXTURE_2D,g.createTexture());for(const[k,w]of[[g.TEXTURE_MIN_FILTER,g.NEAREST],[g.TEXTURE_MAG_FILTER,g.NEAREST],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D,k,w)}context(cv){return cv.getContext("webgl2",{antialias:true,alpha:false,depth:true})}box(){if(this.hold)return this.hold;const c=this.wide?document.getElementById("a3cv"):null;return c?WellWin.fit(c.getBoundingClientRect()):this.cv.getBoundingClientRect()}static fit(r){const h=Math.min(r.height,r.width*1.42);return new DOMRect(r.left,r.top+Well3D.K.PP*(r.height-h),r.width,h)}static bent(camY,time){const u=clamp01((camY-.7)/6.8);return{curl:.012*smooth((camY-.5)/1.5)+.1*Math.pow(u,1.2),whirl:.72*Math.pow(u,.75)+.06*u*Math.sin(time*.45),breath:.05*u,way:-.75+.9*Math.sin(time*.13),turn:.08*u}}whirl(d){const e=Math.log(Math.max(d,.06)/this.mid),x=Math.max(0,Math.abs(e)-.42);return this.sw*Math.sign(e)*(Math.sqrt(x*x+.0225)-.15)}drop(){const c=this.hold||!this.wide?null:document.getElementById("a3cv");return c?this.box().top-c.getBoundingClientRect().top:0}cellAt(x,y,camY){const r=this.box(),px=x-r.width/2,py=y-this.drop()-Well3D.K.PP*r.height,l=Math.hypot(px,py)/Math.max(1,r.height),a=-this.whirl(Well3D.K.F/Math.max(.001,l)),c=Math.cos(a),s=Math.sin(a);return super.cellAt(r.width/2+px*c-py*s,Well3D.K.PP*r.height+px*s+py*c,camY)}project(band,angle,camY){const b=Well3D.bandBase(Math.max(0,Math.floor(band)),3),p=super.project(band,angle+this.whirl(b.y0+.5*b.h-this.eyeAt(Well3D.worldY(camY,3))),camY);if(p)p.y+=this.drop();return p}get canFilm(){try{return!!this.gal&&!!this.g&&!this.g.isContextLost()&&this.gal.finish()}catch(e){console.error(e);this.gal=null;this.noGal=true;return false}}lotKey="";lotSet=new Uint8Array(NB*16);cutNow=-1;sign=0;signAt=0;cutOf(s){if(!WELLSIGN_ON)return s.fam;const now=performance.now(),dt=(now-this.signAt)/1e3;this.signAt=now;if(s.lots){this.cutNow=s.fam;this.sign=0;return s.fam}if(this.cutNow<0||dt>.6){this.cutNow=s.fam;this.sign=1}if(this.cutNow!==s.fam){this.sign-=dt/.24;if(this.sign<=0){this.sign=0;this.cutNow=s.fam}}else this.sign=Math.min(1,this.sign+dt/.6);return this.cutNow}lotAt=new Uint8Array(NB*16);lotsOf(n){const key=n.join(" ");if(key===this.lotKey)return this.lotSet;this.lotKey=key;this.lotSet=new Uint8Array(NB*16);for(let q=0;q<4;q++){const mid=[-.75,-.25,.75,.25][q]*Math.PI;let left=n[q],at=0;for(let b=1;b<5&&left>0;b++){const w=Array.from({length:Well3D.cellsOf(b)},(_,c)=>({c,d:Math.abs(turnTo(Well3D.cellAngle(b,c)+this.lastRots[b]-mid))})).filter(x=>x.d<Math.PI/4).sort((x,y)=>x.d-y.d);for(const x of w)if(left-- >0)this.lotAt[b*16+x.c]=q*16+at++,this.lotSet[b*16+x.c]=Math.round(255*(q+1)/4-(left%2?0:32))}}return this.lotSet}lamps(s){const now=performance.now(),dt=(now-this.was)/1e3,k=dt>.25?1:1-Math.exp(-dt*7),kh=dt>.25?1:1-Math.exp(-dt*16);this.was=now;const clamp=u=>Math.max(0,Math.min(1,u)),row=s.row,glow=clamp(s.glow||0);const lots=s.lots?this.lotsOf(s.lots):null;const came=i=>!!lots&&lots[i]>0&&this.lotAt[i]%16<(s.lotsIn||s.lots||[])[this.lotAt[i]>>4];let sum=0,cnt=0,found=0;if(s.press)this.gone=s.press.white?-1:s.press.band*16+s.press.cell;else if(row&&row.await)this.gone=-1;for(let b=0;b<NB;b++){const n=Well3D.cellsOf(b),off=(.02+.42*Math.pow(clamp((b-3)/9),1.6))*(row&&b<row.band?.5:1);for(let c=0;c<n;c++){const i=b*16+c;let used=-1,alpha=0,lit=-1;for(const q of s.records)if(q.band===b&&q.cell===c){used=q.kind||0;alpha=q.alpha;lit=q.lit??-1}if(lit>0)found+=lit;const inRow=!!row&&row.band===b,mine=!!s.press&&s.press.band===b&&s.press.cell===c;let to=!row&&s.timeOn?Math.max(off,.4+.55*glow):off;if(used===0||used===2)to=Math.max(off,inRow?.2:PHONEFIX_ON&&row&&b<row.band?.2+.1*glow:.34+.61*glow);else if(used===1||i===this.gone)to=0;else if(inRow)to=row.await?.96+.07*Math.sin(s.time*1.4-Well3D.cellAngle(b,c)*3):s.low??.7;if(lit>=0)to=lit;else if(s.rose&&s.rose[b]){to=Math.max(to,s.rose[b]);found+=.12*Math.min(1,s.rose[b])}if(lots)to=came(i)?.86:.03;this.lamp[i]+=(to-this.lamp[i])*k;const aim=!!s.hover&&!!row&&row.await&&s.hover.band===b&&s.hover.cell===c?1:0;this.hov[i]+=(aim-this.hov[i])*kh;let E=this.lamp[i]*(1+.65*this.hov[i]);if(s.press&&s.press.band===b){const t=s.press.t,white=s.press.white;if(mine&&!white)this.lamp[i]=0;if(mine)E=white?1+2.4*Math.pow(1-t,1.6):t<.1?1.5:t<.42?(.9-2*t)*(Math.sin(t*95)>-.2?1:.25):0;else{const dc=Math.abs((c-s.press.cell+n*1.5)%n-n/2)/(n/2);E+=(white?.9:-.35*E)*Math.exp(-Math.pow((dc-t*1.3)*5,2))*(1-t)}}if(s.key&&s.key.band===b){const dc=Math.abs((c-s.key.cell+n*1.5)%n-n/2)/(n/2),t=s.key.t;E+=2.2*Math.exp(-Math.pow((dc-t*1.25)*4,2))*(1-.5*t)+.5*(1-t)*clamp((t*1.25-dc)*3)}E=Math.max(0,E);if(inRow){sum+=E;cnt++}const j=i*4;let path=0;if(this.wet>0){for(const q of this.road)if(q.band===b&&q.cell===c)path=this.wet*smooth((this.ends[1]-q.q+.42)/.42)}else if(s.path&&!(s.rose&&s.lock!==void 0)){for(const q of s.path)if(q.band===b&&q.cell===c)path=q.a??1}this.st[j]=Math.round(Math.min(1,E/4)*255);this.st[j+1]=Math.round(path*255);this.st[j+2]=used===1?Math.round(255*clamp(alpha/.85)):0;if(lots)this.st[j+3]=came(i)?lots[i]:0;else this.st[j+3]=s.deny&&s.deny.band===b&&s.deny.cell===c?Math.round(255*Math.pow(1-s.deny.t,1.5)):0}}const e=lots?.62:cnt?sum/cnt:s.timeOn?.55+.45*glow:s.rose&&s.lock!==void 0?.5+.14*this.screw+Math.min(.24,.04*found):.3+Math.min(.45,.05*found);this.rowEn+=(e-this.rowEn)*k}lock=0;screw=0;seam=SEAM;wet=0;back=[0,0];was_=[0,0];cutAt=new Float32Array(NB);turned=[];road=[];side=0;won=0;ends=[0,0];rest=[0,0,.4];left=0;static places(bands){const out=[],q=(b,f)=>b-((b-bands[0])%2?0:1)+THREADS*f;bands.forEach((b,i)=>{const own=(b-bands[0])%2!==0,safe=own?FIRST-.5:FIRST;if(!i){out.push(FIRST);return}const other=out[i-1]>.5?FIRST-.5:FIRST,next=bands[i+1];const after=q(b,other)-q(bands[i-1],out[i-1])>.6,before=next===void 0||q(next,(next-bands[0])%2?FIRST-.5:FIRST)-q(b,other)>.6;out.push(after&&before?other:safe)});return out}static roadOf(p){const f=WellWin.places(p.map(w=>w.band));return p.map((w,i)=>{const n=Well3D.cellsOf(w.band),k=Math.round(f[i]*n-.5);return{cut:(w.cell-k+2*n)%n,q:w.band-((w.band-p[0].band)%THREADS?0:1)+THREADS*((k+.5)/n-PIV)}})}roads(s){const now=performance.now(),dt=Math.min(.05,(now-this.left)/1e3);this.left=now;if(!s.rose||s.lock===void 0){const fast=s.press?3:1;if(this.wet>0){this.wet=Math.max(0,this.wet-dt*4*fast);this.won=Math.min(this.won,this.wet);this.rest[1]=Math.min(this.rest[1],this.wet)}if(this.wet<.5){const[a,b]=this.back;if(a>0)this.back=[Math.max(0,a-dt*1.5*fast),b];else if(b>0)this.back=[0,Math.max(0,b-dt*2.4*fast)];this.screw=this.was_[0]*smooth(this.back[0]);this.lock=this.was_[1]*smooth(this.back[1])}return}const fresh=this.lock===0&&this.screw===0;this.seam=SEAM-(this.cv.height>this.cv.width?.62:0);this.lock=s.lock;this.screw=smooth(s.screw??0);this.wet=(s.road??0)>0?1:0;this.back=[this.screw>0?1:0,this.lock>0?1:0];this.was_=[this.screw,this.lock];const p=[...s.path||[]].sort((x,y)=>x.band-y.band),b1=p.length?p[0].band:1,top=s.top??(p.length?p[p.length-1].band:0);this.side=(b1+1)%THREADS;const way=WellWin.roadOf(p);if(fresh){this.turned=[];this.road=[]}for(let b=0;b<NB;b++){const n=Well3D.cellsOf(b),w=way[p.findIndex(q=>q.band===b)],a0=Well3D.cellAngle(b,0)+this.lastRots[b];if(this.turned[b]===void 0)this.cutAt[b]=w?w.cut:(Math.round((this.seam-a0+Math.PI/n)*n/TAU)%n+n)%n;const d=this.seam+Math.PI/n-this.cutAt[b]*TAU/n-a0,was=this.turned[b]??0;this.turned[b]=this.turned[b]===void 0?turnTo(d):d-TAU*Math.round((d-was)/TAU)}const at=b=>b-1+THREADS*(FIRST-PIV);this.road=p.map((w,i)=>({band:w.band,cell:w.cell,q:way[i].q}));const from=this.road.length?this.road[0].q:at(1),high=at(Math.max(1,top)),to=this.road.length?Math.max(this.road[this.road.length-1].q,high):high;const goal=Math.max(to+.14,from+.52);const u=s.road??0,sum=top>=8,u0=sum?.78:1,r=clamp01(u/u0),e=.55*r+.45*r*r,lead=.45;this.won=sum?smooth((u-u0)/(1-u0))*(1+.12*Math.sin(s.time*1.3)):0;this.ends=[from-.05,from-.05-lead+(goal-from+lead)*e+(sum?Math.pow(clamp01((u-u0)/(1-u0)),1.4)*12:0)];if(top<1)this.ends=[from,from-.3];{const v=s.rest??0,w=1-Math.pow(1-v,1.45);const foot=top<1?.9:this.ends[1]-.5;this.rest=[12.5+(foot-12.5)*w,sum?0:clamp01(v*5),top<1?2.2:.4]}}ringTurn(b){if(this.lock<=0)return 0;const u=clamp01(this.lock*1.55-.55*Math.min(b,9)/9),v=1-u;return(this.turned[b]??0)*(1-v*v*v*(1-0*u))}draw(s){const g=this.g;if(!g||g.isContextLost())return;const dpr=Math.min(devicePixelRatio||1,1.5),c0=this.cv.getBoundingClientRect(),q=this.box();const W=Math.max(2,Math.round(c0.width*dpr)),H=Math.max(2,Math.round(c0.height*dpr));if(this.cv.width!==W||this.cv.height!==H){this.cv.width=W;this.cv.height=H}this.lastLook=3;this.lastTime=s.time;this.lastWait=s.wait||0;this.lastRots=Well3D.rotsAt(s.time,this.lastWait,3);this.roads(s);this.lamps(s);const lit=!s.rose&&this.lock>0?Math.max(s.gloom,.94):s.gloom;if(this.wide&&WellWin.GALLERY&&!this.gal&&!this.noGal)this.gal=new Gallery(g);if(this.gal&&(s.camY>1.2||!this.gal.aside))void this.canFilm;const ft=s.film?s.film.t:-1,fly=Math.pow(clamp01((ft-FILM.hold)/FILM.fly),2),eye0=this.eyeAt(s.camY),eye=eye0+(MOUTH+.2-eye0)*fly;if(fly>=1){this.gallery(s,W,H,dpr,0,0,1e9);return}const row=s.row?Well3D.bandBase(s.row.band,3):null,bx=q.height*dpr,cx=(q.left-c0.left+q.width/2)*dpr,cy=(q.top-c0.top+q.height*Well3D.K.PP)*dpr;const bo=Well3D.bandOf(s.camY,3),hc=bo.b+bo.v,B=WellWin.bent(s.camY,s.time),on=WellWin.BEND&&this.wide?(s.bend??1)*(1-smooth(ft/1.3)):0,curl=B.curl*on,breath=B.breath*on;this.sw=B.whirl*on;this.mid=Math.max(.2,Well3D.worldY(hc+1,3)-eye0);const top=Math.max(.05,Well3D.worldY(hc+1.5,3)-eye);const axis=along=>{const u=Math.max(0,along-top),h=.5*curl*u,sc=Math.abs(h)<.001?1:Math.sin(h)/h,w=B.way+B.turn*on*u,o=u*sc*Math.sin(h),d=Math.min(along,top)+u*sc*Math.cos(h);return[cx+Well3D.K.F*bx*o*Math.cos(w)/d,cy+Well3D.K.F*bx*o*Math.sin(w)/d,d]};const mc=axis(Math.max(.02,MOUTH-eye)),bent=smooth(curl/.03),away=Math.hypot(mc[0]-cx,mc[1]-cy);let lid=[mc[0],mc[1],64*Well3D.K.F*bx/mc[2]];if(away>1){let least=1e9;for(let y=Math.max(top+eye+.3,0);y<MOUTH-.3;y+=.2){const c=axis(y-eye),r=Well3D.K.F*bx*(1-.124*Well3D.bandOf(y,3).h)/c[2],e=((c[0]-mc[0])*(mc[0]-cx)+(c[1]-mc[1])*(mc[1]-cy))/away+r;if(e<least){least=e;lid=[c[0],c[1],r]}}}g.viewport(0,0,W,H);g.texImage2D(g.TEXTURE_2D,0,g.RGBA8,16,NB,0,g.RGBA,g.UNSIGNED_BYTE,this.st);for(let k=0;k<2;k++){const u=this.un[k];g.useProgram(this.pr[k]);g.bindVertexArray(this.va[k]);g.uniform2f(u.u_res,W,H);g.uniform3f(u.u_pp,cx,cy,bx);g.uniform3f(u.u_mc,mc[0],mc[1],mc[2]);g.uniform3f(u.u_lid,lid[0],lid[1],lid[2]);g.uniform1f(u.u_bent,bent);g.uniform1f(u.u_won,this.won);g.uniform3f(u.u_rest,this.rest[0],this.rest[1],this.rest[2]);g.uniform1f(u.u_time,s.time);g.uniform1f(u.u_eye,eye);g.uniform1f(u.u_boost,s.boost);g.uniform1f(u.u_gloom,lit*(1-.25*clamp01((fly-.25)/.4)-.4*clamp01((fly-.45)/.3)));g.uniform1f(u.u_rim,(s.rim??1)*(1-clamp01((fly-.86)/.1)));g.uniform1f(u.u_wide,this.wide?1:0);g.uniform1f(u.u_say,this.wide?(s.say??1)*(1-smooth((ft-.3)/.7)):0);if(!k){g.disable(g.DEPTH_TEST);g.drawArrays(g.TRIANGLES,0,3);g.enable(g.DEPTH_TEST);g.clear(g.DEPTH_BUFFER_BIT);continue}g.uniform1i(u.u_st,0);g.uniform1f(u.u_fam,this.cutOf(s)%4);g.uniform1f(u.u_sign,WELLSIGN_ON?this.sign:-1);g.uniform1f(u.u_map,s.lots?2:s.rose?1:0);{const l=s.lots?s.lotsIn||s.lots:null,w=s.calm??1,f=q2=>l?1-w+w*(.12+1.5*Math.pow(l[q2]/16,.6)):1;g.uniform4f(u.u_side,f(0),f(1),f(2),f(3))}g.uniform1f(u.u_screw,this.screw);g.uniform4f(u.u_road,this.ends[0],this.ends[1],this.side,this.wet);g.uniform4f(u.u_bd,top,curl,breath,this.sw);g.uniform4f(u.u_ph,B.way,B.turn*on,this.mid,0);g.uniform1f(u.u_rowB,s.row?s.row.band:-9);g.uniform1f(u.u_rowY,row?row.y0+.45*row.h:eye+1.7);g.uniform1f(u.u_rowE,this.rowEn);this.at.forEach((whole,b)=>{const c=b<NB?b:NB-1,bb=Well3D.bandBase(c,3),[i0,n]=(this.screw>0?bb.y0-eye<7:this.sw>.02&&bb.y0-eye<3.2)&&this.fine[b]?this.fine[b]:whole;if(b<NB&&bb.y0+bb.h+this.screw*THREADS*(1-PIV)<eye+.05)return;g.uniform3f(u.u_co,c,b<NB?Well3D.cellsOf(c):1,b<NB?Well3D.cellAngle(c,0)+this.lastRots[c]+this.ringTurn(b):this.seam);g.uniform1f(u.u_cut,b<NB?this.cutAt[b]:0);g.drawElementsInstanced(g.TRIANGLES,n,g.UNSIGNED_INT,i0*4,b<NB?Well3D.cellsOf(c):1)})}if(ft>.4)this.gallery(s,W,H,dpr,mc[0],mc[1],MOUTH-eye>.02?Well3D.K.F*bx/(MOUTH-eye):1e9)}gallery(s,W,H,dpr,mx,my,mr){const f=s.film,g=this.g;if(!f||!this.gal||!g)return;if(mr>1e8){g.clearColor(1,1,.99,1);g.viewport(0,0,W,H);g.clear(g.COLOR_BUFFER_BIT);mx=this.from[0];my=this.from[1]}else this.from=[mx,my];const t=f.t,R=.72*H,open=clamp01((t-1.5)/2.3),me=smooth((t-3)/1.6),swell=smooth((t-(f.len-FILM.swell))/1),core=.032+.99*Math.pow(1-open,2.2);this.gal.draw({w:W,h:H,cx:mx+(W/2-mx)*me,cy:my+(H/2-my)*me,r:Math.min(R,mr*1.02),zoom:.35+.17*(Math.max(0,t-.9)-6),turn:-1.2,time:s.time,core:core+Math.max(0,1.02*filmRing(W/dpr,H/dpr)*dpr/R-core)*swell,road:clamp01((t-2.6)/1.4),clip:mr,white:Math.pow(1-clamp01((t-1.5)/1.3),2)})}from=[0,0]}
