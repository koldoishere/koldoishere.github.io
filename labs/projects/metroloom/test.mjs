import assert from 'node:assert/strict';import {STATIONS,LINES,findRoute,TRANSFER_MINUTES,mapViewBox} from './metro.mjs';
let count=0;for(const a of Object.keys(STATIONS))for(const b of Object.keys(STATIONS)){const f=findRoute(a,b);const r=findRoute(b,a);const few=findRoute(a,b,'fewest');assert.ok(f);assert.equal(f.minutes,r.minutes);assert.equal(f.path[0],a);assert.equal(f.path.at(-1),b);assert.equal(f.transfers,Math.max(0,f.legs.length-1));assert.equal(f.minutes,f.legs.reduce((s,l)=>s+l.minutes,0)+f.transfers*TRANSFER_MINUTES);assert.equal(f.stops,f.path.length-1);assert.ok(f.minutes<=few.minutes);assert.ok(few.transfers<=f.transfers);for(const l of f.legs){const line=LINES.find(x=>x.id===l.line);for(let i=1;i<l.stops.length;i++)assert.equal(Math.abs(line.stops.indexOf(l.stops[i])-line.stops.indexOf(l.stops[i-1])),1)}count++;}assert.equal(findRoute('northgate','museum').minutes,3);assert.equal(findRoute('westend','terminal').minutes,15);assert.throws(()=>findRoute('invalid','museum'));console.log(`${count} station-pair invariants + known paths + invalid station passed`);
// Independent exhaustive Bellman-Ford over (station,line) states verifies optimal cost.
function oracle(start,end,fewest){const states=Object.keys(STATIONS).flatMap(id=>LINES.filter(l=>l.stops.includes(id)).map(l=>[id,l.id]));const d=Object.fromEntries(states.map(([s,l])=>[s+'|'+l,Infinity]));for(const [s,l]of states)if(s===start)d[s+'|'+l]=0;for(let i=0;i<states.length;i++){let changed=false;for(const [s,l]of states){const old=d[s+'|'+l];if(!Number.isFinite(old))continue;for(const line of LINES.filter(x=>x.stops.includes(s))){const j=line.stops.indexOf(s);for(const k of [j-1,j+1]){if(k<0||k>=line.stops.length)continue;const to=line.stops[k]+'|'+line.id;const c=old+line.times[Math.min(j,k)]+(l===line.id?0:TRANSFER_MINUTES+(fewest?10000:0));if(c<d[to]){d[to]=c;changed=true;}}}}if(!changed)break;}return Math.min(...states.filter(([s])=>s===end).map(([s,l])=>d[s+'|'+l]));}
for(const a of Object.keys(STATIONS))for(const b of Object.keys(STATIONS)){const f=findRoute(a,b),few=findRoute(a,b,'fewest');assert.equal(f.minutes,oracle(a,b,false));assert.equal(few.minutes+few.transfers*10000,oracle(a,b,true));}console.log(`${count} independently verified fastest/fewest-transfer route pairs`);

for(const inherited of ['__proto__','constructor','toString'])assert.throws(()=>findRoute(inherited,'museum'),/Unknown station/);assert.throws(()=>findRoute('northgate','museum','other'),/Unknown route preference/);for(const id of Object.keys(STATIONS))for(let level=0;level<=4;level++){const [x,y,w,h]=mapViewBox(level,id).split(' ').map(Number),s=STATIONS[id];assert.ok(x>=0&&y>=0&&x+w<=610+1e-8&&y+h<=580+1e-8);assert.ok(s.x>=x&&s.x<=x+w&&s.y>=y&&s.y<=y+h);}assert.equal(mapViewBox(0,'pier'),'0 0 610 580');console.log('Inherited-key inputs, invalid mode, and 90 bounded zoom viewports passed');

const luminance=hex=>{const rgb=hex.match(/../g).map(x=>parseInt(x,16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);return rgb[0]*.2126+rgb[1]*.7152+rgb[2]*.0722};const ratio=(a,b)=>{const [hi,lo]=[luminance(a),luminance(b)].sort((x,y)=>y-x);return(hi+.05)/(lo+.05)};for(const [a,b]of [['262a26','f06430'],['000000','2477de'],['000000','208c77'],['ffffff','8265b9'],['000000','9f7509'],['a63815','f5f2e8'],['a63815','ebe7dc']])assert.ok(ratio(a,b)>=4.5);console.log('7 targeted small-text contrast pairs pass AA threshold');

import {buildTimeline,positionAt} from './metro.mjs';
for(const a of Object.keys(STATIONS))for(const b of Object.keys(STATIONS))for(const mode of ['fast','fewest']){
 const route=findRoute(a,b,mode),segments=buildTimeline(route);
 if(a===b){assert.equal(positionAt(segments,0),null);continue}
 assert.equal(segments.length,route.stops+route.transfers);
 assert.equal(segments.at(-1).end,route.minutes);
 assert.equal(segments.filter(edge=>edge.from===edge.to).length,route.transfers);
 assert.equal(segments.reduce((time,e)=>time+e.end-e.start,0),route.minutes);
 for(const edge of segments){
   const start=positionAt(segments,edge.start),end=positionAt(segments,edge.end);
   assert.equal(start.x,STATIONS[edge.from].x);assert.equal(start.y,STATIONS[edge.from].y);
   assert.equal(end.x,STATIONS[edge.to].x);assert.equal(end.y,STATIONS[edge.to].y);
   if(edge.from===edge.to)assert.equal(edge.end-edge.start,TRANSFER_MINUTES);
 }
}
console.log('648 journey timelines match solved routes, including transfers and zero-length trips.');
