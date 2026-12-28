const HIGH=1760/2048,FOOT=.657;const VS="#version 300 es\nlayout(location=0) in vec2 q;void main(){gl_Position=vec4(q,0.,1.);}";const FS=`#version 300 es
precision highp float;
uniform sampler2D u_pic; uniform vec2 u_res; uniform float u_q, u_time, u_on;
uniform vec3 u_lay;       // the picture's width, how far it is aside, where its water begins (css px, down from the top)
uniform vec4 u_ball;      // where the ball is (css px), how strong its light is, how far that reaches
uniform vec3 u_say;       // how far down the head's words go, how high the words under the picture begin (0 = none), how the ride stands 0..1
out vec4 o_c;
const vec3 BONE = vec3(1.0, 0.975, 0.935), WARM = vec3(1.0, 0.42, 0.22);
float h2(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
void main() {
  vec2 S = u_res / u_q, p = vec2(gl_FragCoord.x, u_res.y - gl_FragCoord.y) / u_q; float d = p.y - u_lay.z, wet = smoothstep(-1.0, 3.0, d);
  // under its foot the wall stands on its head in the water, broken by slow bands
  vec2 w = wet * vec2(sin(d * 0.19 - u_time * 1.1 + p.x * 0.011) * (0.7 + d * 0.016) + sin(d * 0.071 + u_time * 0.6) * d * 0.012, sin(d * 0.12 + p.x * 0.017 - u_time * 0.8) * (0.5 + d * 0.012));
  vec2 uv = vec2(0.5 + (p.x + w.x - 0.5 * S.x - u_lay.y) / u_lay.x, ${FOOT.toFixed(4)} + (d + w.y) / (u_lay.x * ${HIGH.toFixed(6)}));
  // (there is air between it and the stair: its blacks lift a little and its lights sink, so the stair is always the sharper of the two)
  float g = texture(u_pic, uv, 0.8).r, side = abs(p.x / S.x - 0.5) * 2.0; g = 0.028 + 0.80 * g;
  g *= smoothstep(0.0, 0.05, uv.y) * (1.0 - smoothstep(0.93, 1.0, uv.y));
  // the light from over the well, more of it while the ride stands over the bar; none in the corners
  float down = 1.0 - smoothstep(0.0, 1.0, p.y / max(u_lay.z, 1.0)), L = 0.31 + 0.10 * u_say.z + 0.30 * u_say.z * down;
  L *= 1.0 - 0.45 * smoothstep(0.45, 1.05, side);
  L *= 1.0 - 0.26 * wet * smoothstep(0.0, 200.0, d) - 0.14 * wet;
  // the words keep a quiet ground
  L *= mix(0.26, 1.0, smoothstep(u_say.x * 0.80, u_say.x * 1.80, p.y));
  if (u_say.y > 0.0) L *= 1.0 - 0.80 * smoothstep(u_say.y - 30.0, u_say.y + 14.0, p.y);
  float r = length((p - u_ball.xy) * vec2(1.0, 1.15)) / u_ball.w, lamp = u_ball.z * exp(-r * r) * mix(1.0, 0.7, wet);
  vec3 c = g * (BONE * L + mix(WARM, BONE, 0.35 + 0.25 * u_say.z) * lamp);
  c += BONE * 0.010 * exp(-abs(d) / 46.0) * (1.0 - 0.6 * smoothstep(0.4, 1.0, side));      // the air over the water, so its far edge is no line
  o_c = vec4(vec3(0.0196) + c * u_on + (h2(gl_FragCoord.xy + fract(u_time)) - 0.5) / 160.0, 1.0);
}`;export class RideHall{static sources=[{vs:VS,fs:FS}];cv;ok=false;g=null;u={};s={water:0,along:0,over:0,bx:0,by:0,bk:0,on:0,head:0,foot:0,lean:0};last=0;key="";constructor(pic){this.cv=document.createElement("canvas");this.cv.id="ridehall";this.cv.style.cssText="position:fixed;left:0;top:0;width:100vw;height:100vh;pointer-events:none;z-index:-1";const g=this.cv.getContext("webgl2",{antialias:false,alpha:false});if(!g)return;try{const p=g.createProgram();for(const[ty,src]of[[g.VERTEX_SHADER,VS],[g.FRAGMENT_SHADER,FS]]){const o=g.createShader(ty);g.shaderSource(o,src);g.compileShader(o);g.attachShader(p,o)}g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))throw new Error((g.getAttachedShaders(p)||[]).map(o=>g.getShaderInfoLog(o)).join(" ")+g.getProgramInfoLog(p));g.useProgram(p);for(const n of["u_pic","u_res","u_q","u_time","u_on","u_lay","u_ball","u_say"])this.u[n]=g.getUniformLocation(p,n);g.bindVertexArray(g.createVertexArray());g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);g.bindTexture(g.TEXTURE_2D,g.createTexture());g.texImage2D(g.TEXTURE_2D,0,g.R8,g.RED,g.UNSIGNED_BYTE,pic);g.generateMipmap(g.TEXTURE_2D);for(const[k,v]of[[g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.MIRRORED_REPEAT],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D,k,v);this.g=g;this.ok=true}catch(e){console.warn("the ride's hall unavailable:",e)}}get lost(){return!this.g||this.g.isContextLost()}frame(ms,v,now=false){const g=this.g,s=this.s;if(!g||v.W<40||v.H<40)return;const dt=Math.min(60,Math.max(0,ms-this.last));this.last=ms;const to=(a,b,tau)=>now?b:a+(b-a)*(1-Math.exp(-dt/tau));s.water=to(s.water,v.water,260);s.along=to(s.along,v.along,900);s.over=to(s.over,v.over,700);s.head=to(s.head,v.head,300);s.foot=v.foot;s.lean=v.lean;if(v.ball){const far=s.bk<.02;s.bx=far?v.ball.x:to(s.bx,v.ball.x,170);s.by=far?v.ball.y:to(s.by,v.ball.y,170)}s.bk=to(s.bk,v.ball?v.ball.k:0,420);s.on=1;const q=Math.min(devicePixelRatio||1,1.25),w=Math.round(v.W*q),h=Math.round(v.H*q);const key=now?[w,h,Object.values(s).map(x=>x.toFixed(2))].join(" "):"";if(key&&key===this.key)return;this.key=key;if(this.cv.width!==w||this.cv.height!==h){this.cv.width=w;this.cv.height=h}const wide=Math.max(v.W*1.1,s.water/FOOT/HIGH*1.02,(v.H-s.water)/(1-FOOT)/HIGH*1.02)*(1+.03*s.lean);g.viewport(0,0,w,h);g.uniform1i(this.u.u_pic,0);g.uniform2f(this.u.u_res,w,h);g.uniform1f(this.u.u_q,q);g.uniform1f(this.u.u_time,now?2.3:ms/1e3%1e3);g.uniform1f(this.u.u_on,s.on);g.uniform3f(this.u.u_lay,wide,v.W*.035*(1-2*s.along),s.water);g.uniform4f(this.u.u_ball,s.bx,s.by,.62*s.bk,Math.max(150,.3*v.H));g.uniform3f(this.u.u_say,s.head,s.foot,s.over);g.drawArrays(g.TRIANGLE_STRIP,0,4)}under(x,w,h){const g=this.g;if(!g||!this.cv.isConnected||this.cv.width<8)return;g.drawArrays(g.TRIANGLE_STRIP,0,4);x.drawImage(this.cv,0,0,w,h)}rest(){if(!this.cv.isConnected)return;this.cv.remove();this.cv.width=this.cv.height=1;this.key=""}}
