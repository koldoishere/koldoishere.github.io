import test from 'node:test';
import assert from 'node:assert/strict';
import {casteljau,cubic,derivative,weights,unit,approxLength,pathD,partialPath,presets,lerp,clamp} from '../geometry.mjs';
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,`${a} vs ${b}`);
const pointClose=(p,q)=>{close(p.x,q.x);close(p.y,q.y)};
for(const [name,p] of Object.entries(presets)){
  test(`${name}: endpoints and De Casteljau agree with Bernstein`,()=>{
    pointClose(cubic(p,0),p[0]);pointClose(cubic(p,1),p[3]);
    for(let i=0;i<=100;i++){const t=i/100;pointClose(casteljau(p,t)[3][0],cubic(p,t));close(weights(t).reduce((a,b)=>a+b,0),1)}
  });
  test(`${name}: derivative matches finite differences`,()=>{
    for(const t of [.15,.45,.8]){const a=cubic(p,t-1e-6),b=cubic(p,t+1e-6),v=derivative(p,t);assert.ok(Math.abs(v.x-(b.x-a.x)/2e-6)<.0001);assert.ok(Math.abs(v.y-(b.y-a.y)/2e-6)<.0001)}
  });
  test(`${name}: partial curve exactly represents first segment`,()=>{
    for(const t of [.08,.45,.95]){const left=casteljau(p,t).map(level=>level[0]);for(const u of [0,.2,.55,1])pointClose(cubic(left,u),cubic(p,t*u));assert.equal(partialPath(p,t),pathD(left))}
  })
}
test('line length and zero vector edge cases',()=>{const p=[{x:0,y:0},{x:1,y:0},{x:2,y:0},{x:3,y:0}];close(approxLength(p),3);assert.equal(unit({x:0,y:0}),null);pointClose(unit({x:3,y:4}),{x:.6,y:.8});assert.equal(clamp(400,0,300),300);pointClose(lerp(p[0],p[3],.5),{x:1.5,y:0})})
