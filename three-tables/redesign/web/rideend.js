import{pickSeat,PickStage}from"./pick.js";import{SINK_ON,SINK_BEAM,STILL_ON}from"./ridehall.js";const BASE=34,RISE=8.5,RUN=18;export const END_TREAD=[6,24,48],END_X=[126,486,961];const SPANS=[[252,343],[355,446],[621,722],[732,833]];const treadAt=x=>x<0?0:x<108?Math.floor(x/RUN)+1:x<144?6:x<468?Math.floor((x-144)/RUN)+7:x<504?24:Math.min(48,Math.floor((x-504)/RUN)+25);const xOf=n=>n<6?n*RUN-9:n===6?END_X[0]:n<24?144+(n-7)*RUN+9:n===24?END_X[1]:n<48?504+(n-25)*RUN+9:END_X[2];export function endSeat(W,H,phone){return pickSeat(W,H,phone,true)}export function endPlan(seat,r,foot){const L2=v=>Math.log2(Math.max(1,v)),s=seat.s;const low=Math.max(30,(seat.floor-foot)/s),top=Math.max(low+90,(seat.floor-(seat.kind==="cut"?r.left>=0?92:72:8))/s-62*seat.doorK);const vals=[];for(let n=0;n<=48;n++)vals.push(r.walk[Math.min(5*n,r.walk.length-1)]);END_TREAD.forEach((n,i)=>{vals[n]=r.doors[i]});const ball=r.left>=0?END_TREAD.includes(r.left)?r.left-1:Math.max(1,r.left):END_TREAD[r.own];if(r.left>=0)vals[ball]=r.fin;const ls=vals.map(L2),lb=L2(r.bar),lo=Math.min(lb,...ls),hi=Math.max(lb,...ls);const per=Math.min(seat.kind==="under"?150:76,(top-low)/Math.max(.2,hi-lo));const base=low+(top-low-per*(hi-lo))*.36,bar=base+(lb-lo)*per;const h=ls.map(l=>base+(l-lo)*per);const clear=(n,over)=>{const d=9;if(over)h[n]=Math.max(h[n],bar+d);else h[n]=Math.min(h[n],bar-d)};END_TREAD.forEach((n,i)=>clear(n,r.ups[i]));if(r.left>=0)clear(ball,true);return{h,bar,ball,per,from:h.map((_,n)=>BASE+RISE*n),up:r.ups,strike:r.strike>0?Math.round(r.strike/5):0,reach:xOf(ball)+(ball===48?80:26)}}const ENDPULL=1;export const ENDPULL_ON=ENDPULL===1&&!(typeof location!=="undefined"&&new URLSearchParams(location.search).get("endpull")==="0");export const pullAt=(p,r)=>r.left>=0?END_TREAD[r.own]:p.ball;export function pullHeights(p,at,u,V,deep){const hb=p.h[at],rest=Math.max(1,48-at);return p.h.map((h,n)=>{const y=hb+(h-hb)*V;if(n<=at||u>=1)return y;const c=Math.max(0,Math.min(1,(u-.38-.34*(n-at)/rest)/.27));return y-deep*Math.pow(1-c,3)})}export function endHeights(p,t){if(t>=1)return p.h;return p.h.map((h,n)=>{const u=Math.max(0,Math.min(1,t*1.62-n/48*.62));const e=u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2;return p.from[n]+(h-p.from[n])*e})}const VS="#version 300 es\nlayout(location=0) in vec2 q;void main(){gl_Position=vec4(q,0.,1.);}";export const endStone=pick=>pick.replace(/^#version 300 es\r?\n/,m=>m+"#define RIDEEND 1\n");const WATER_FS=`#version 300 es
precision highp float;
uniform sampler2D u_dry; uniform vec2 u_res; uniform float u_s, u_x0, u_floor, u_time, u_wl, u_move; uniform vec3 u_ring[3]; uniform float u_deep, u_hush;`+(SINK_ON?" uniform vec4 u_sink; uniform float u_sunk;":"")+`
out vec4 o_c;
#ifdef RIDEROOM
const vec3 BG = vec3(0.0); const float AIR = 0.55;      // (the building stands behind it: what is no stone is left open)
#else
const vec3 BG = vec3(0.0196); const float AIR = 1.0;
#endif
const vec3 MIST = vec3(0.90, 0.885, 0.85), LAMP = vec3(1.0, 0.955, 0.885);
float h2(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
float sq(float x) { return x * x; }
vec4 dry(vec2 p) { return texture(u_dry, clamp((p * u_s + vec2(u_x0, u_floor)) / u_res, vec2(0.001), vec2(0.999))); }
/** the dark behind the stair: mist over the water, thinner the higher */
vec3 sky(vec2 p, float ed) {
    float h = max(p.y - u_wl, 0.0), w = exp(-sq((p.x - 470.0) / 500.0));
    float drift = 0.72 + 0.56 * vn(vec2(p.x * 0.0062 + u_time * 0.020, h * 0.016 - u_time * 0.006));
    return BG + ed * w * AIR * MIST * (0.120 * drift * exp(-h / 40.0) + 0.046 * exp(-h / 190.0));
}
/** what the water mirrors: a lamp shines on it stronger than stone does */
vec3 over(vec2 p, float ed) { vec4 k = dry(p); k.rgb *= u_hush; return k.rgb + (1.0 - k.a) * sky(p, ed) + 5.0 * max(k.rgb - 0.83, 0.0); }
void main() {
    vec2 px = gl_FragCoord.xy, g = px / u_res, p = (px - vec2(u_x0, u_floor)) / u_s;
    float ed = smoothstep(0.0, 0.10, g.x) * (1.0 - smoothstep(0.90, 1.0, g.x)) * (1.0 - smoothstep(0.94, 1.0, g.y));
    // the face is never quite still, and heaves a little while it climbs
    float wl = u_wl + (0.35 + 0.9 * u_move) * (sin(p.x * 0.031 + u_time * 1.1) * 0.6 + sin(p.x * 0.077 - u_time * 1.7) * 0.4), d = wl - p.y;
    vec3 c; float al;
    if (d <= 0.0) {
        vec4 k = dry(p); al = k.a;
        c = k.rgb * u_hush * (1.0 - 0.34 * exp(d * 0.16) * k.a) + (1.0 - k.a) * sky(p, ed);          // stone is wet just over it
`+(STILL_ON?"        c += vec3(1.0, 0.30, 0.14) * 1.2 * max(k.r - 1.30 * k.g, 0.0) * (1.0 - u_hush * (1.0 - 0.34 * exp(d * 0.16)));      // (the ball is the player: it burns on, whatever becomes of the bet)\n":"")+`    } else {
        // the ripples: far ones close together, near ones wide
        float far = 12.0 + d, v = 21.0 * log(far / 12.0), cx = (p.x - 480.0) / (0.55 + 0.45 * far / 60.0);
        vec2 q1 = vec2(cx * 0.040 + u_time * 0.10, v * 0.92 + u_time * 0.85), q2 = vec2(cx * 0.085 - u_time * 0.13, v * 1.9 + u_time * 1.25);
        float a = 1.0 + 0.8 * u_move, n = (vn(q1) - 0.5) * 1.25 + (vn(q2) - 0.5) * 0.62, m = (vn(q1 * 1.3 + 31.7) - 0.5) * 1.2 + (vn(q2 + 11.3) - 0.5) * 0.6;
        for (int i = 0; i < 3; i++) {
            vec3 R = u_ring[i]; if (R.z <= 0.0) continue;
            float r = length(vec2(p.x - R.x, d * 3.4)), f = R.y * 92.0;
            n += R.z * 0.95 * sin((r - f) * 0.30) * exp(-sq((r - f) / (16.0 + 26.0 * R.y))) * exp(-R.y * 1.1);
        }
        n *= a;
        // what it mirrors: a few heights at once, so a lamp draws a long broken streak
        vec3 up = vec3(0.0); float ua = 0.0;
        for (int i = 0; i < 5; i++) {
            float f = float(i) - 2.0;
            vec2 at = vec2(p.x + m * (0.8 + d * 0.055), wl + 0.6 + max(d * (1.0 + f * 0.06) + n * (5.0 + d * 0.42), 0.0));
            up += over(at, ed); ua += dry(at).a;
        }
        up *= 0.2; ua *= 0.2;
        // what lies under it, bent a little by the same ripples
        float still = min(1.0, d * 0.05)`+(STILL_ON?" * mix(0.16, 1.0, min(1.0, 1.7 * u_move))":"")+`;
        vec4 k = dry(vec2(p.x + (m * 3.0 + n * 1.3) * still, min(p.y + n * 2.0 * still, wl - 0.4)));
        float net = sq(1.0 - abs(2.0 * vn(vec2(p.x * 0.050 + n * 0.5 + u_time * 0.10, p.y * 0.034 - u_time * 0.17)) - 1.0));
        vec3 under = `+(STILL_ON?"pow(max(k.rgb, 0.0), vec3(0.80)) * (0.40 + 0.50 * exp(-d * 0.0042)) * (0.92 + 0.45 * net * exp(-d * 0.014))":"k.rgb * (0.33 + 0.42 * exp(-d * 0.0060)) * (0.86 + 0.80 * net * exp(-d * 0.014))")+` * vec3(0.975, 0.995, 1.0);
        under += vec3(1.0, 0.30, 0.14) * 1.15 * max(k.r - 1.30 * k.g, 0.0);                    // (the ball burns on under water: it is the player)
        float mir = mix(0.30, 0.82, exp(-d * 0.030)) * (1.0 - 0.42 * k.a);
        c = mix(BG, up, mir * exp(-d * 0.0046)) + under * (1.0 - 0.45 * exp(-d * 0.050));
        al = max(max(k.a * 0.93, ua * mir * exp(-d * 0.0046)), 0.22 * (1.0 - exp(-d * 0.02)) * smoothstep(0.0, 0.12, g.x) * (1.0 - smoothstep(0.88, 1.0, g.x)));      // (the water itself is a little darker than the wall it shows)
`+(SINK_ON?`        if (u_sunk > 0.002) {       // (the shaft: the water before the stone has it too, and the treads it meets are lit)
            float t = d / max(u_wl - u_sink.z, 5.0), e = (p.x - mix(u_sink.x, u_sink.y, t)) / (u_sink.w * mix(0.55, 1.25, clamp(t, 0.0, 1.0)));
            vec2 o = (p - u_sink.yz) / (u_sink.w * vec2(1.35, 1.10)); float beam = `+(SINK_BEAM?"exp(-e * e * 1.6) * smoothstep(0.0, 4.0, d) * (1.0 - smoothstep(1.0, 1.9, t))":"exp(-dot(o, o)) * smoothstep(0.0, 4.0, d)")+`, up_ = clamp((k.g - 0.10) * 3.0, 0.0, 1.0), own = 1.0 - clamp(9.0 * max(k.r - 1.30 * k.g, 0.0), 0.0, 1.0);      // (the ball keeps its own colour)
            c *= 1.0 - 0.22 * u_sunk * (1.0 - beam);
            vec3 li = k.g * LAMP * (0.62 + 0.30 * up_) * own; c += u_sunk * beam * (li / (1.0 + 1.6 * li) + 0.040 * LAMP * k.a)`+(STILL_ON?" * mix(0.45, 1.0, smoothstep(0.0, 70.0, u_wl - u_sink.z))":"")+`;
        }
`:"")+`        // the backs of the ripples catch the mist: fine lines far off, wide soft ones near
        float back = smoothstep(0.10, 0.62, n) * (1.0 - smoothstep(0.62, 1.10, n));
        c += ed * LAMP * back * (1.0 - exp(-d * 0.10)) * (0.120 * exp(-d * 0.030) + 0.022 * exp(-d * 0.0075)) * exp(-sq((p.x - 470.0) / 640.0));
        // the mist lies on the water too, so its far edge is no line
        c = mix(c, sky(vec2(p.x, u_wl), ed), (1.0 - k.a * 0.88) * exp(-d * 0.060));
        // where stone breaks the face: a bright edge, and the dark it stands in
        float st = dry(vec2(p.x, wl + 1.1)).a;
        c *= 1.0 - 0.45 * st * exp(-sq((d - 3.2) / 2.0));
`+(STILL_ON?"        c += vec3(1.0, 0.30, 0.14) * 0.9 * max(k.r - 1.30 * k.g, 0.0) * exp(-d * 0.10);\n":"")+`        c += LAMP * st * (0.40 + 0.35 * u_move) * exp(-sq((d - 0.5) / 0.85)) * (0.55 + 0.45 * vn(vec2(p.x * 0.22 + u_time * 0.7, u_time * 0.9)));
        c = mix(BG, c, smoothstep(0.0, 0.13, g.y)); al *= smoothstep(0.0, 0.13, g.y);
        c = mix(c, BG, smoothstep(0.35, 1.0, -p.y / u_deep)); al *= 1.0 - smoothstep(0.35, 1.0, -p.y / u_deep);             // (on a phone the words stand under it)
    }
#ifndef RIDEROOM
    al = 1.0;
#endif
    o_c = vec4(c + (h2(px + fract(u_time)) - 0.5) / 150.0, al);
}`;const waterFs=()=>PickStage.ROOM?WATER_FS.replace(/^#version 300 es\n/,m=>m+"#define RIDEROOM 1\n"):WATER_FS;const N_DRY=["u_res","u_s","u_x0","u_floor","u_fam","u_on","u_reach","u_doors","u_doork","u_stone","u_arch","u_h","u_low","u_at","u_ball","u_strike"];const N_WET=["u_dry","u_res","u_s","u_x0","u_floor","u_time","u_wl","u_move","u_ring","u_deep","u_hush","u_sink","u_sunk"];export class EndStage{static sources(pick){return[{vs:VS,fs:endStone(pick)},{vs:VS,fs:waterFs()}]}cv;ok=false;g=null;dry=null;wet=null;tex=null;fb=null;u={};w={};key="";size="";constructor(pick){this.cv=document.createElement("canvas");this.cv.style.cssText="position:absolute;inset:0;width:100%;height:100%;pointer-events:none";const g=this.cv.getContext("webgl2",{antialias:false,alpha:PickStage.ROOM});if(!g)return;try{const link=fs=>{const p=g.createProgram();for(const[ty,src]of[[g.VERTEX_SHADER,VS],[g.FRAGMENT_SHADER,fs]]){const o=g.createShader(ty);g.shaderSource(o,src);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS))throw new Error(String(g.getShaderInfoLog(o)));g.attachShader(p,o)}g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))throw new Error(String(g.getProgramInfoLog(p)));return p};this.dry=link(endStone(pick));this.wet=link(waterFs());g.bindVertexArray(g.createVertexArray());g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);for(const n of N_DRY)this.u[n]=g.getUniformLocation(this.dry,n);for(const n of N_WET)this.w[n]=g.getUniformLocation(this.wet,n);this.tex=g.createTexture();this.fb=g.createFramebuffer();this.g=g;this.ok=true}catch(e){console.warn("the ride's end unavailable:",e)}}get lost(){return!this.g||this.g.isContextLost()}frame(ms,seat,L){const g=this.g;if(!g||!this.dry||!this.wet||seat.W<8||seat.H<8)return;const q=Math.min(devicePixelRatio||1,2),w=Math.round(seat.W*q),h=Math.round(seat.H*q);if(this.cv.width!==w||this.cv.height!==h){this.cv.width=w;this.cv.height=h}const s=seat.s*q,fl=h-seat.floor*q,x0=seat.x0*q,size=w+" "+h;const key=[size,s,fl,x0,L.fam,L.arch,L.ball,L.reach.toFixed(1),L.strike,L.doors.map(d=>d.toFixed(2)),L.h.map(y=>y.toFixed(1))].join(" ");g.viewport(0,0,w,h);g.bindTexture(g.TEXTURE_2D,this.tex);if(key!==this.key){this.key=key;if(size!==this.size){this.size=size;g.texImage2D(g.TEXTURE_2D,0,g.RGBA8,w,h,0,g.RGBA,g.UNSIGNED_BYTE,null);for(const[p,v2]of[[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D,p,v2)}g.bindFramebuffer(g.FRAMEBUFFER,this.fb);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,this.tex,0);g.useProgram(this.dry);const u=this.u;g.uniform2f(u.u_res,w,h);g.uniform1f(u.u_s,s);g.uniform1f(u.u_x0,x0);g.uniform1f(u.u_floor,fl);g.uniform1f(u.u_fam,L.fam);g.uniform1f(u.u_on,1);g.uniform1f(u.u_reach,L.reach);g.uniform3f(u.u_doors,L.doors[0],L.doors[1],L.doors[2]);g.uniform1f(u.u_doork,seat.doorK);g.uniform1f(u.u_stone,1);g.uniform1f(u.u_arch,L.arch);g.uniform1f(u.u_strike,L.strike);g.uniform1fv(u.u_h,new Float32Array(L.h));g.uniform1fv(u.u_low,new Float32Array(SPANS.map(([a,b])=>Math.min(...L.h.slice(treadAt(a),treadAt(b)+1)))));g.uniform2fv(u.u_at,new Float32Array(END_TREAD.flatMap((n,i)=>[END_X[i],L.h[n]])));g.uniform2f(u.u_ball,xOf(L.ball)-(END_TREAD.includes(L.ball)?7:2),L.h[L.ball]);g.drawArrays(g.TRIANGLE_STRIP,0,4);g.bindFramebuffer(g.FRAMEBUFFER,null)}g.useProgram(this.wet);const v=this.w;g.uniform1i(v.u_dry,0);g.uniform2f(v.u_res,w,h);g.uniform1f(v.u_s,s);g.uniform1f(v.u_x0,x0);g.uniform1f(v.u_floor,fl);g.uniform1f(v.u_time,ms/1e3%1e3);g.uniform1f(v.u_wl,L.water);g.uniform1f(v.u_move,L.move);g.uniform1f(v.u_deep,seat.deep);g.uniform1f(v.u_hush,L.hush);if(SINK_ON){const z=L.sink;if(z)g.uniform4f(v.u_sink,(z[0]-seat.x0)/seat.s,(z[1]-seat.x0)/seat.s,(seat.floor-z[2])/seat.s,z[3]/seat.s);g.uniform1f(v.u_sunk,z?z[4]:0)}const R=new Float32Array(9);L.rings.slice(0,3).forEach((r,i)=>R.set(r,i*3));g.uniform3fv(v.u_ring,R);g.drawArrays(g.TRIANGLE_STRIP,0,4)}static at(seat,n,h){return{x:seat.x0+xOf(n)*seat.s,y:seat.floor-h*seat.s}}static low(h,u,half){let y=1e9;for(let n=0;n<=48;n++)if(Math.abs(xOf(n)-u)<=half)y=Math.min(y,h[n]);return y<1e8?y:h[u<400?0:48]}static over(seat,h,x,half){const u=(x-seat.x0)/seat.s,k=half/seat.s;let y=-1e9;for(let n=0;n<=48;n++){const at=xOf(n),w=END_TREAD.includes(n)?18:9;if(n&&at+w>u-k&&at-w-18<u+k)y=Math.max(y,h[n]+10)}return seat.floor-y*seat.s}rest(){this.cv.remove();this.cv.width=this.cv.height=1;this.key="";this.size=""}}
