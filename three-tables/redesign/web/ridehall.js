const HIGH=1760/2048,FOOT=.657;const GAP=.03;const SINKLIGHT=1;const SK_=typeof location==="undefined"?null:new URLSearchParams(location.search).get("sinklight");export const SINK_ON=SINKLIGHT===1?SK_!=="0":SK_==="1";const SINKBEAM=0;const SB_=typeof location==="undefined"?null:new URLSearchParams(location.search).get("sinkbeam");export const SINK_BEAM=SINK_ON&&(SINKBEAM===1?SB_!=="0":SB_==="1");const STILLWATER=1;const SW_=typeof location==="undefined"?null:new URLSearchParams(location.search).get("stillwater");export const STILL_ON=SINK_ON&&(STILLWATER===1?SW_!=="0":SW_==="1");const RIDESTONE=1;const RT_=typeof location==="undefined"?null:new URLSearchParams(location.search).get("ridestone");export const RIDESTONE_ON=RIDESTONE===1?RT_!=="0":RT_==="1";const VS="#version 300 es\nlayout(location=0) in vec2 q;void main(){gl_Position=vec4(q,0.,1.);}";const FS=`#version 300 es
precision highp float;
uniform sampler2D u_pic; uniform vec2 u_res; uniform float u_q, u_time, u_on;
uniform vec3 u_lay;       // the picture's width, how far it is aside, where its water begins (css px, down from the top)
uniform vec4 u_ball;      // where the ball is (css px), how strong its light is, how far that reaches
uniform sampler2D u_win; uniform vec4 u_lit, u_calm[7]; uniform float u_soft[7];   // RIDELIT: the windows (r) and the middle of the nearest one (g, b); where the light starts on the picture, how far it has got, how strong; words that stand on the wall itself (css px: left, top, right, bottom) and how much they want it dark
uniform vec3 u_down;      // DROWNED: x = 1: the light is in the house under the water, not in the one over it; y = how far that house has come up, 0..1; z = how far under the water's face it begins, of the picture's height
uniform vec4 u_eye;       // WATERBAR: how far down the eye's own height lies (css px; 0 = no such water), the ball's x, a css px of one unit at one unit off, how far the eye has gone under 0..1
uniform vec2 u_hit;       // WATERBAR: the ball went through the water's face: s since then, how strong
uniform vec3 u_say;       // how far down the head's words go, how high the words under the picture begin (0 = none), how the ride stands 0..1
`+(SINK_ON?"uniform vec4 u_sink; uniform float u_sunk;   // SINKLIGHT: where the shaft comes through the face (x), the door (x, y; css px), how wide; how strong it is\n":"")+`out vec4 o_c;
const vec3 BONE = vec3(1.0, 0.975, 0.935), WARM = vec3(1.0, 0.42, 0.22);
float h2(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
void main() {
  vec2 S = u_res / u_q, p = vec2(gl_FragCoord.x, u_res.y - gl_FragCoord.y) / u_q; float d = p.y - u_lay.z, wet = smoothstep(-1.0, 3.0, d);
  // under its foot the wall stands on its head in the water, broken by slow bands
  vec2 w = wet * vec2(sin(d * 0.19 - u_time * 1.1 + p.x * 0.011) * (0.7 + d * 0.016 * (1.0 - 0.74 * u_down.y)) + sin(d * 0.071 + u_time * 0.6) * d * 0.012 * (1.0 - 0.70 * u_down.y), sin(d * 0.12 + p.x * 0.017 - u_time * 0.8) * (0.5 + d * 0.012 * (1.0 - 0.70 * u_down.y)));`+(STILL_ON?" w *= 1.0 - 0.80 * u_sunk;      // (STILLWATER: the water comes to rest)":"")+(RIDESTONE_ON?`
  w = mix(w, wet * vec2(3.4 * sin(d * 0.0150 - u_time * 0.55 + p.x * 0.0035) + 1.1 * sin(d * 0.037 + u_time * 0.80 - p.x * 0.006), 2.2 * sin(p.x * 0.0125 + u_time * 0.47 + d * 0.004)), ${SINK_ON?"max(u_eye.w, u_sunk)":"u_eye.w"});      // (RIDESTONE: seen through the water, not in it; the same at a lost ride's end)`:"")+`
  vec2 uv = vec2(0.5 + (p.x + w.x - 0.5 * S.x - u_lay.y) / u_lay.x, ${FOOT.toFixed(4)} + (d + w.y) / (u_lay.x * ${HIGH.toFixed(6)}));
  // (there is air between it and the stair: its blacks lift a little and its lights sink, so the stair is always the sharper of the two)
  // (the house under the water begins a little under its face: dark water lies between the two, so no window of the one grows into a window of the other)
  float turned = ${(2*FOOT).toFixed(4)} + u_down.z * u_down.x - uv.y, strip = smoothstep(0.55 * u_down.z, 1.35 * u_down.z, uv.y - ${FOOT.toFixed(4)}), low = u_down.y * wet * strip;
  float g = mix(texture(u_pic, uv, 0.8).r, texture(u_pic, vec2(uv.x, turned), `+(RIDESTONE_ON?"0.9 - 0.7 * "+(SINK_ON?"max(u_eye.w, u_sunk)":"u_eye.w"):"0.9")+`).r * 1.15, low), side = abs(p.x / S.x - 0.5) * 2.0; g = 0.028 + 0.80 * g;`+(RIDESTONE_ON?" g = mix(g, 0.16, 0.30 * u_eye.w * wet * smoothstep(20.0, 420.0, d));      // (water lies between: the deeper the hazier)":"")+`
  g *= smoothstep(0.0, 0.05, uv.y) * (1.0 - smoothstep(0.93, 1.0, uv.y));
  // the light from over the well, more of it while the ride stands over the bar; none in the corners
  float down = 1.0 - smoothstep(0.0, 1.0, p.y / max(u_lay.z, 1.0)), L = 0.31 + 0.10 * u_say.z + 0.30 * u_say.z * down;
  L *= 1.0 - 0.45 * smoothstep(0.45, 1.05, side);
  L *= 1.0 - 0.26 * wet * smoothstep(0.0, 200.0, d) - 0.14 * wet;
  L *= mix(1.0, mix(0.55, 2.15 - 0.6 * smoothstep(0.6, 1.0, side), wet), u_down.y);
  // the words keep a quiet ground
  L *= mix(0.26, 1.0, smoothstep(u_say.x * 0.80, u_say.x * 1.80, p.y));
  float said = u_say.y > 0.0 ? smoothstep(u_say.y - 30.0, u_say.y + 14.0, p.y) : 0.0; L *= 1.0 - (0.80 + 0.11 * u_down.y) * said;
  float r = length((p - u_ball.xy) * vec2(1.0, 1.15)) / u_ball.w, lamp = u_ball.z * exp(-r * r) * mix(1.0, mix(0.7, 1.25, u_down.y), wet) * (1.0 - 0.72 * u_down.y * said);
  vec3 c = g * (BONE * L + mix(WARM, BONE, 0.35 + 0.25 * u_say.z) * lamp);
`+(STILL_ON?`  if (u_sunk > 0.002) { vec2 dq = (p - u_sink.yz) / (u_sink.w * 3.0); c *= 1.0 - 0.50 * u_sunk * wet * (1.0 - 0.6 * exp(-dot(dq, dq))); }      // (the wall goes quiet, less so round his door; its windows keep their light)
`:"")+`  // RIDELIT: a light behind the wall's windows, one window after the other away from the ball; the wall round them takes some of it, and the water
  if (u_lit.w > 0.002) {
    vec2 q = vec2(uv.x, uv.y > ${FOOT.toFixed(4)} ? min(turned, ${FOOT.toFixed(4)}) : uv.y); vec3 m = texture(u_win, q, wet * (1.5 - 1.1 * u_down.x)).rgb, soft = textureLod(u_win, q, 3.2).rgb; float wide = textureLod(u_win, q, 5.0).r;
    float at = length((m.gb - u_lit.xy) * vec2(1.0, ${HIGH.toFixed(6)})) + 0.05 * (h2(floor(m.gb * 255.0 + 0.5) + 3.0) - 0.5), near = length((q - u_lit.xy) * vec2(1.0, ${HIGH.toFixed(6)}));
    float on = 1.0 - smoothstep(u_lit.z - 0.08, u_lit.z, at), about = 1.0 - smoothstep(u_lit.z - 0.16, u_lit.z + 0.06, near), fall = 0.20 + 0.80 * exp(-7.5 * near * near);`+(SINK_ON?STILL_ON?" fall = mix(fall, 0.34 + 0.60 * exp(-9.0 * near * near), u_sunk);":" fall = mix(fall, 0.17 + 0.78 * exp(-15.0 * near * near), u_sunk);":"")+`
    // (the sky behind the glass: brighter to the top, a slow cloud in it, never the same in two windows; the ball keeps the dark round it)
    vec2 id_ = floor(m.gb * 255.0 + 0.5), mid = p + (m.gb - q) * vec2(u_lay.x, u_lay.x * ${HIGH.toFixed(6)} * (uv.y > ${FOOT.toFixed(4)} ? -1.0 : 1.0)), ob = p - u_ball.xy; float half_ = 0.024 * u_lay.x;
    float high = clamp((m.b - q.y) * 14.0 + 0.5, 0.0, 1.0), cloud = 0.5 + 0.5 * sin(q.x * 95.0 + h2(id_) * 40.0 + 2.2 * sin(q.y * 120.0 + h2(id_ + 7.0) * 30.0) + u_time * 0.12);
    float pane = m.r * on * (0.46 + 0.54 * high) * (0.72 + 0.28 * cloud) * (0.82 + 0.36 * h2(id_)) * (1.0 - (0.62 - 0.22 * u_down.x) * exp(-dot(ob, ob) / 5200.0));
    float quiet = mix(1.0 - wet * (0.20 + 0.62 * smoothstep(0.0, 120.0, d)) * smoothstep(0.0, 0.05, q.y), wet * strip * smoothstep(0.02, 0.14, q.y) * (1.0 - 0.45 * smoothstep(0.58, 1.0, side)), u_down.x);
    // (none near the picture's own edge: the flight out of here lays the wall on again from there, turned over)
    quiet *= smoothstep(0.035, 0.175, p.y / S.y) * smoothstep(0.0, 0.15, min(p.x, S.x - p.x) / S.y) * (1.0 - u_down.x * smoothstep(0.82, 0.985, p.y / S.y));
    float hush = 1.0 - 0.42 * u_down.x;      // (the drowned windows are dim already: the words need less of the dark)
    for (int i = 0; i < 7; i++) if (u_soft[i] > 0.0) { vec2 e = max(max(u_calm[i].xy - p, p - u_calm[i].zw), 0.0), o = max(max(u_calm[i].xy - mid, mid - u_calm[i].zw), 0.0); quiet *= 1.0 - 0.80 * hush * u_soft[i] * exp(-dot(e, e) / mix(420.0, 160.0, u_down.x)); pane *= 1.0 - 0.95 * hush * u_soft[i] * smoothstep(1.15, 0.75, length(o) / half_); }
    // (on a small upright window the stair's foot goes into the dark over the words: no light behind that)
    if (u_say.y > 0.0) quiet *= 1.0 - mix(0.80, 0.90, u_down.x) * smoothstep(u_say.y - 30.0 - 46.0 * u_down.x, u_say.y + 14.0 - 48.0 * u_down.x, p.y);
    c += BONE * u_lit.w * fall * quiet * (1.0 * pane + about * (g * (1.0 - m.r) * mix(1.7 * soft.r + 1.1 * wide, 1.0 * soft.r + 4.4 * wide, u_down.x) + 0.055 * wide));
  }
  // WATERBAR: the eye is under the water: over the far line lies its face, seen from below - what stands over it breaks up in it, the light of the well comes through where the ball is, and falls down in long soft bands
  if (u_eye.x > 0.0 && u_eye.w > 0.002) {
    float a = max(u_eye.x - u_lay.z, 1.0), up = 1.0 - wet, z = 20.0 * a / max(u_eye.x - p.y, 1.0), T = u_time;
    vec2 P = vec2((p.x - u_eye.y) * z / u_eye.z, z);
    float r1 = sin(P.y * 2.1 + P.x * 0.9 + T * 0.9) + 0.7 * sin(P.y * 4.3 - P.x * 1.7 - T * 1.2) + 0.6 * sin(P.x * 2.6 + P.y * 1.1 + T * 0.7) + 0.5 * sin(P.x * 5.1 - P.y * 3.2 + T * 1.6);
    float web = pow(1.0 - min(abs(r1) * 0.62, 1.0), 2.0), fine = exp(-max(z - 3.0, 0.0) * 0.11), high = clamp((u_lay.z - p.y) / a, 0.0, 1.0);
    vec2 su = uv + vec2(r1 * 0.006, 0.010 * r1) * (0.3 + high);
    float seen = texture(u_pic, su, 1.6).r, pool = exp(-P.x * P.x * 0.10) * exp(-max(z - 2.0, 0.0) * 0.05);
    vec3 face = BONE * (0.012 + 0.16 * seen * (0.4 + 0.6 * high) + web * (0.030 + 0.20 * pool) * mix(0.40, 1.0, fine) * smoothstep(1.2, 3.6, z) + 0.075 * pool * smoothstep(0.8, 4.0, z));
    c = mix(c, face + mix(WARM, BONE, 0.45) * lamp * 0.10 * web, up * u_eye.w);
    float band = 0.5 + 0.5 * sin((p.x - u_eye.y) * 0.013 + 1.3 * sin((p.x - u_eye.y) * 0.0051 + T * 0.11) + d * 0.0016 + T * 0.17);
    c += BONE * 0.050 * u_eye.w * wet * band * band * exp(-d / 260.0) * (1.0 - 0.7 * smoothstep(0.3, 1.0, side));
    c += BONE * 0.10 * u_eye.w * exp(-abs(d) / 5.0) * (0.35 + 0.65 * web) * (1.0 - 0.8 * smoothstep(0.3, 1.0, side));
  }
  // while the eye is close to the face it is seen from its edge: a soft line of light round the ball, never straight, gone before the sides
  if (u_eye.x > 0.0) {
    float w0 = exp(-abs(u_eye.x - u_lay.z) / 9.0), q = p.x - u_eye.y, y0 = d - 2.2 * sin(q * 0.021 + u_time * 1.3) - 1.4 * sin(q * 0.047 - u_time * 1.9);
    c += BONE * w0 * (0.30 * exp(-abs(y0) / 1.8) + 0.07 * exp(-abs(y0) / 16.0)) * exp(-q * q / 90000.0) * (0.65 + 0.35 * sin(q * 0.013 + u_time * 0.8));
  }
  // where the ball went through the face two rings run out on it, seen from over it or from under it
  if (u_eye.x > 0.0 && u_hit.y > 0.002) {
    float a = u_eye.x - u_lay.z, z = 20.0 * a / (u_eye.x - p.y);
    if (z > 0.0 && z < 30.0) {
      vec2 P = vec2((p.x - u_eye.y) * z / u_eye.z, z - 4.4); float r = length(P), L = 0.0;
      for (int i = 0; i < 2; i++) { float t = u_hit.x - 0.30 * float(i), e = (r - t * 2.4) / (0.10 + 0.07 * t); if (t > 0.0) L += exp(-e * e) * exp(-t * 1.5) * (1.0 - 0.45 * float(i)); }
      c += mix(BONE, WARM, 0.18) * 0.42 * u_hit.y * L * smoothstep(0.5, 3.0, abs(a)) * min(1.0, 7.0 / z);
    }
  }
`+(SINK_BEAM?`  if (u_sunk > 0.002) {
    float dd = max(u_sink.z - u_lay.z, 14.0), t = clamp(d / dd, -0.2, 2.0), cx = mix(u_sink.x, u_sink.y, t), wide = u_sink.w * mix(0.55, 1.25, clamp(t, 0.0, 1.0)), e = (p.x - cx) / wide;
    float rays = 0.70 + 0.30 * sin(e * 4.1 + 1.3 * sin(e * 1.7 + u_time * 0.21) + u_time * 0.13), beam = exp(-e * e * 2.0) * rays * smoothstep(-1.0, 7.0, d) * (1.0 - smoothstep(0.94, 1.22, t));
    vec2 dq = (p - u_sink.yz) / (u_sink.w * 3.4);
    c *= 1.0 - u_sunk * wet * (0.30 + 0.34 * exp(-dot(dq, dq))) * (1.0 - exp(-e * e * 0.9) * (1.0 - smoothstep(1.0, 1.4, t)));      // (the wall beside the beam goes quiet, most of all near the door: the ball had lit a pillar there as bright as the beam)
    c = mix(c, BONE * (0.44 + 0.06 * g), u_sunk * 0.90 * beam) + BONE * u_sunk * beam * 0.10;      // (a veil of lit water before the wall: windows and pillars go quiet in it, so it is one shaft)
    float fx = (p.x - u_sink.x) / (u_sink.w * 1.5); c += BONE * u_sunk * (0.27 * exp(-abs(d) / 2.2) + 0.06 * exp(-abs(d) / 13.0)) * exp(-fx * fx) * (0.75 + 0.25 * sin(p.x * 0.11 + u_time * 0.9));
  }
`:SINK_ON&&!STILL_ON?`  if (u_sunk > 0.002) { vec2 dq = (p - u_sink.yz) / (u_sink.w * 3.0); c *= 1.0 - 0.30 * u_sunk * wet * (1.0 - exp(-dot(dq, dq))); }      // (the wall goes quiet, but not round his door)
`:"")+`  c += BONE * 0.010 * exp(-abs(d) / 46.0) * (1.0 - 0.6 * smoothstep(0.4, 1.0, side));      // the air over the water, so its far edge is no line
  o_c = vec4(vec3(0.0196) + c * u_on + (h2(gl_FragCoord.xy + fract(u_time)) - 0.5) / 160.0, 1.0);
}`;export class RideHall{static sources=[{vs:VS,fs:FS}];cv;ok=false;g=null;u={};s={water:0,along:0,over:0,bx:0,by:0,bk:0,on:0,head:0,foot:0,lean:0,far:0,lk:0,low:0,eye:0,sk:0};last=0;key="";win=false;sunk=false;constructor(pic,win=null){this.cv=document.createElement("canvas");this.cv.id="ridehall";this.cv.style.cssText="position:fixed;left:0;top:0;width:100vw;height:100vh;pointer-events:none;z-index:-1";const g=this.cv.getContext("webgl2",{antialias:false,alpha:false});if(!g)return;try{const p=g.createProgram();for(const[ty,src]of[[g.VERTEX_SHADER,VS],[g.FRAGMENT_SHADER,FS]]){const o=g.createShader(ty);g.shaderSource(o,src);g.compileShader(o);g.attachShader(p,o)}g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))throw new Error((g.getAttachedShaders(p)||[]).map(o=>g.getShaderInfoLog(o)).join(" ")+g.getProgramInfoLog(p));g.useProgram(p);for(const n of["u_pic","u_res","u_q","u_time","u_on","u_lay","u_ball","u_say","u_down","u_eye","u_hit","u_win","u_lit","u_calm","u_soft","u_sink","u_sunk"])this.u[n]=g.getUniformLocation(p,n);g.bindVertexArray(g.createVertexArray());g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);g.bindTexture(g.TEXTURE_2D,g.createTexture());g.texImage2D(g.TEXTURE_2D,0,g.R8,g.RED,g.UNSIGNED_BYTE,pic);g.generateMipmap(g.TEXTURE_2D);for(const[k,v]of[[g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.MIRRORED_REPEAT],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D,k,v);g.activeTexture(g.TEXTURE1);g.bindTexture(g.TEXTURE_2D,g.createTexture());if(win)g.texImage2D(g.TEXTURE_2D,0,g.RGB8,g.RGB,g.UNSIGNED_BYTE,win);else g.texImage2D(g.TEXTURE_2D,0,g.RGB8,1,1,0,g.RGB,g.UNSIGNED_BYTE,new Uint8Array([0,0,0,0]));g.generateMipmap(g.TEXTURE_2D);for(const[k,v]of[[g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.MIRRORED_REPEAT],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D,k,v);g.activeTexture(g.TEXTURE0);this.win=!!win;this.g=g;this.ok=true}catch(e){console.warn("the ride's hall unavailable:",e)}}get lost(){return!this.g||this.g.isContextLost()}wide=0;eyed=[0,1];frame(ms,v,now=false){const g=this.g,s=this.s;if(!g||v.W<40||v.H<40)return;const dt=Math.min(60,Math.max(0,ms-this.last));this.last=ms;const to=(a,b,tau)=>now?b:a+(b-a)*(1-Math.exp(-dt/tau));s.water=v.eye?v.water:to(s.water,v.water,STILL_ON&&v.sink?260-220*Math.min(1,4*v.sink[4]):260);s.along=to(s.along,v.along,900);s.over=to(s.over,v.over,700);s.head=to(s.head,v.head,300);s.foot=v.foot;s.lean=v.lean;if(v.ball){const far=s.bk<.02;s.bx=far?v.ball.x:to(s.bx,v.ball.x,170);s.by=far?v.ball.y:to(s.by,v.ball.y,170)}s.bk=to(s.bk,v.ball?v.ball.k:0,420);const down=!!v.down;if(down!==this.sunk&&(now||s.far<.004))this.sunk=down;s.low=to(s.low,down&&this.sunk?1:0,520);const aim=down===this.sunk?v.lit.far:0;s.far=now?aim:s.far+Math.max(-dt*.0011,Math.min(dt*95e-5,aim-s.far));s.lk=to(s.lk,v.lit.k,600);s.on=1;const q=Math.min(devicePixelRatio||1,1.25),w=Math.round(v.W*q),h=Math.round(v.H*q);const key=now?[w,h,Object.values(s).map(x=>x.toFixed(2))].join(" "):"";if(key&&key===this.key)return;this.key=key;if(this.cv.width!==w||this.cv.height!==h){this.cv.width=w;this.cv.height=h}const wide_=(v.eye?Math.max(v.W*1.1,v.H*1.42):Math.max(v.W*1.1,s.water/FOOT/HIGH*1.02,(v.H-s.water)/(1-FOOT)/HIGH*1.02))*(1+.03*s.lean);const wide=v.led?this.wide=this.wide?to(this.wide,wide_,700):wide_:this.wide=wide_;if(v.eye)this.eyed=[v.eye.y,v.eye.px];s.eye=to(s.eye,v.eye?Math.max(0,Math.min(1,.5+v.eye.under/.1)):0,v.eye?60:v.led?700:400);g.uniform4f(this.u.u_eye,v.eye?v.eye.y:v.led&&s.eye>.01?this.eyed[0]:0,s.bx,v.eye?v.eye.px:v.led?this.eyed[1]:1,s.eye);g.uniform2f(this.u.u_hit,v.hit?v.hit[0]:0,v.hit?v.hit[1]:0);if(SINK_ON){const z=v.sink;s.sk=to(s.sk,z?z[4]:0,z?500:260);if(z)g.uniform4f(this.u.u_sink,z[0],z[1],z[2],z[3]);g.uniform1f(this.u.u_sunk,s.sk)}g.viewport(0,0,w,h);g.uniform1i(this.u.u_pic,0);g.uniform2f(this.u.u_res,w,h);g.uniform1f(this.u.u_q,q);g.uniform1f(this.u.u_time,now?2.3:ms/1e3%1e3);g.uniform1f(this.u.u_on,s.on);g.uniform3f(this.u.u_lay,wide,v.W*.035*(1-2*s.along),s.water);g.uniform4f(this.u.u_ball,s.bx,s.by,.62*s.bk,Math.max(150,.3*v.H));const calm=Array.from({length:7},(_,i)=>v.calm[i]);g.uniform4fv(this.u.u_calm,calm.flatMap(c=>c?[c.left,c.top,c.right,c.bottom]:[0,0,0,0]));g.uniform1fv(this.u.u_soft,calm.map(c=>c?c.k:0));g.uniform1i(this.u.u_win,1);g.uniform4f(this.u.u_lit,.5+(s.bx-.5*v.W-v.W*.035*(1-2*s.along))/wide,FOOT+(s.by-s.water)/(wide*HIGH),s.far,this.win&&s.far>.001?s.lk:0);g.uniform3f(this.u.u_say,s.head,s.foot,s.over);g.uniform3f(this.u.u_down,this.sunk?1:0,s.low,Math.max(.004,Math.min(GAP,.1*((s.foot>0?s.foot:v.H)-s.water)/(wide*HIGH))));g.drawArrays(g.TRIANGLE_STRIP,0,4)}under(x,w,h){const g=this.g;if(!g||!this.cv.isConnected||this.cv.width<8)return;g.drawArrays(g.TRIANGLE_STRIP,0,4);x.drawImage(this.cv,0,0,w,h)}rest(){if(!this.cv.isConnected)return;this.cv.remove();this.cv.width=this.cv.height=1;this.key=""}}
