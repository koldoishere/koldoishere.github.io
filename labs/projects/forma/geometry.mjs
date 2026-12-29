// Pure geometry helpers. All coordinates are in SVG view-space pixels.
export const clamp = (value,min,max) => Math.max(min,Math.min(max,value));
export const lerp = (a,b,t) => ({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t});
export const weights = t => {const u=1-t;return [u**3,3*u*u*t,3*u*t*t,t**3]};
export function casteljau(points,t){
  const levels=[points.map(p=>({...p}))];
  while(levels.at(-1).length>1){
    const prev=levels.at(-1);
    levels.push(prev.slice(0,-1).map((p,i)=>lerp(p,prev[i+1],t)));
  }
  return levels;
}
export function cubic(points,t){
  const w=weights(t);
  return points.reduce((out,p,i)=>({x:out.x+p.x*w[i],y:out.y+p.y*w[i]}),{x:0,y:0})
}
export function derivative(p,t){
  const u=1-t;
  return {
    x:3*(u*u*(p[1].x-p[0].x)+2*u*t*(p[2].x-p[1].x)+t*t*(p[3].x-p[2].x)),
    y:3*(u*u*(p[1].y-p[0].y)+2*u*t*(p[2].y-p[1].y)+t*t*(p[3].y-p[2].y))
  }
}
export function unit(v){
  const length=Math.hypot(v.x,v.y);
  return length>1e-9?{x:v.x/length,y:v.y/length}:null
}
export function approxLength(points,samples=180){
  let sum=0;
  let prev=cubic(points,0);
  for(let i=1;i<=samples;i++){
    const next=cubic(points,i/samples);
    sum+=Math.hypot(next.x-prev.x,next.y-prev.y);
    prev=next
  }
  return sum
}
export function pathD(p){return `M ${p[0].x} ${p[0].y} C ${p[1].x} ${p[1].y}, ${p[2].x} ${p[2].y}, ${p[3].x} ${p[3].y}`}
export function partialPath(points,t){
  const layers=casteljau(points,t);
  return pathD(layers.map(level=>level[0]));
}
export const presets={
  sweep:[{x:104,y:342},{x:106,y:78},{x:488,y:62},{x:616,y:174}],
  wave:[{x:98,y:312},{x:248,y:52},{x:482,y:390},{x:622,y:120}],
  loop:[{x:254,y:350},{x:522,y:50},{x:175,y:48},{x:480,y:350}]
};
