const MASON=1;const asked=typeof location==="undefined"?null:new URLSearchParams(location.search).get("mason");export const MASON_ON=MASON===1?asked!=="0":asked==="1";const ONEHAND=1;const askedHand=typeof location==="undefined"?null:new URLSearchParams(location.search).get("onehand");export const ONEHAND_ON=ONEHAND===1?askedHand!=="0":askedHand==="1";export const MASON_FN=!MASON_ON?"":`
float mh(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float dent(vec2 q, float w) {
  q = vec2(q.x * 0.82 + q.y * 0.57, q.y * 0.82 - q.x * 0.57) * vec2(1.0, 2.7);      // (they slant, all by one hand)
  float r = floor(q.y); q.x += mh(vec2(r, 7.0)) * 9.0; vec2 id = vec2(floor(q.x), r); float a = mh(id + 3.1), b = mh(id + 17.7), c = mh(id + 41.3);
  vec2 f = vec2(fract(q.x) - 0.5 - 0.20 * (a - 0.5), fract(q.y) - 0.5 - 0.30 * (b - 0.5)); f.y += f.x * (c - 0.5) * 0.7;      // (each a little out of line)
  float l = smoothstep(0.42, 0.16, abs(f.x) / (0.55 + 0.75 * c)), d = f.y / 0.17;
  return step(0.22, a) * l * (0.45 + 0.75 * b) * (0.62 * exp(-(d + 1.15) * (d + 1.15) * 1.6) - exp(-(d - 0.25) * (d - 0.25) * 1.9)) * w;
}
float chisel(float x, float y, float u, float P) {
  float l = max(log2(P / (max(u, 1e-6) * 15.0)), 0.0), i = floor(l), s = exp2(i) / P; vec2 p = vec2(x, y) * s;
  return mix(dent(p, 1.0), dent(p * 2.0 + 5.3, 1.0), smoothstep(0.25, 0.85, l - i)) * (1.0 - smoothstep(0.05, 0.14, u / P));
}
`;export const strokes=(x,y,u,P,k=.3,own="")=>!MASON_ON?"1.0":own?"(1.0 + "+k.toFixed(3)+" * (0.45 + 0.95 * mh(vec2("+own+", 2.7))) * (0.12 + chisel((mh(vec2("+own+", 8.3)) < 0.5 ? -1.0 : 1.0) * ("+x+") + 31.0 * ("+own+"), "+y+", "+u+", "+P+")))":"(1.0 + "+k.toFixed(3)+" * (0.12 + chisel("+x+", "+y+", "+u+", "+P+")))";
