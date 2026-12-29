export const STATIONS={
 'northgate':{name:'Northgate',x:285,y:75,area:'Northern quarter'},'museum':{name:'Museum',x:285,y:153,area:'Culture district'},'garden':{name:'Glass Garden',x:285,y:235,area:'Botanical quarter'},'central':{name:'Central',x:285,y:320,area:'City centre'},'southbank':{name:'Southbank',x:285,y:413,area:'Riverfront'},'harbor':{name:'Harbor',x:285,y:506,area:'South harbour'},'westend':{name:'West End',x:65,y:320,area:'Western quarter'},'market':{name:'Old Market',x:175,y:320,area:'Market district'},'eastworks':{name:'Eastworks',x:400,y:320,area:'Arts quarter'},'terminal':{name:'Terminal',x:525,y:320,area:'Eastern quarter'},'hillside':{name:'Hillside',x:100,y:110,area:'Western heights'},'library':{name:'Library',x:175,y:235,area:'University district'},'riverside':{name:'Riverside',x:400,y:413,area:'Riverfront'},'pier':{name:'Pier 09',x:525,y:506,area:'South docks'},'sunset':{name:'Sunset',x:485,y:100,area:'Eastern heights'},'studio':{name:'Studio Park',x:400,y:153,area:'Creative district'},'orchard':{name:'Orchard',x:175,y:413,area:'Garden district'},'depot':{name:'Depot',x:65,y:506,area:'Rail district'}
};
export const LINES=[
 {id:'A',name:'Amber',color:'#f06430',stops:['northgate','museum','garden','central','southbank','harbor'],times:[3,3,4,4,3]},
 {id:'B',name:'Blue',color:'#2477de',stops:['westend','market','central','eastworks','terminal'],times:[3,4,4,4]},
 {id:'C',name:'Mint',color:'#208c77',stops:['hillside','library','garden','eastworks','riverside','pier'],times:[4,3,5,3,4]},
 {id:'D',name:'Violet',color:'#8265b9',stops:['sunset','studio','museum','library','market','orchard','southbank','riverside'],times:[4,4,3,3,5,3,4]},
 {id:'E',name:'Gold',color:'#9f7509',stops:['depot','orchard','harbor','pier'],times:[4,4,5]},
];
export const TRANSFER_MINUTES=4;
export const linesAt=id=>LINES.filter(l=>l.stops.includes(id));
export function findRoute(start,end,mode='fast'){
 if(!Object.hasOwn(STATIONS,start)||!Object.hasOwn(STATIONS,end)) throw Error('Unknown station');
 if(mode!=='fast'&&mode!=='fewest') throw Error('Unknown route preference');
 if(start===end)return {minutes:0,transfers:0,stops:0,path:[start],legs:[]};
 const queue=[{id:start,line:null,minutes:0,transfers:0,path:[start],edges:[],score:0}], best=new Map();
 while(queue.length){queue.sort((a,b)=>a.score-b.score||a.minutes-b.minutes);const n=queue.shift();const key=n.id+'|'+n.line;if(best.has(key)&&best.get(key)<=n.score)continue;best.set(key,n.score);
 if(n.id===end){const legs=[];n.edges.forEach(e=>{const last=legs.at(-1);if(last?.line===e.line){last.stops.push(e.to);last.minutes+=e.minutes;}else legs.push({line:e.line,stops:[e.from,e.to],minutes:e.minutes});});return {minutes:n.minutes,transfers:n.transfers,stops:n.edges.length,path:n.path,legs};}
 for(const line of linesAt(n.id)){const i=line.stops.indexOf(n.id);for(const j of [i-1,i+1]){if(j<0||j>=line.stops.length)continue;const to=line.stops[j],travel=line.times[Math.min(i,j)],transfer=Number(n.line!==null&&n.line!==line.id),minutes=n.minutes+travel+transfer*TRANSFER_MINUTES,transfers=n.transfers+transfer,score=mode==='fewest'?transfers*10000+minutes:minutes;queue.push({id:to,line:line.id,minutes,transfers,path:[...n.path,to],edges:[...n.edges,{from:n.id,to,line:line.id,minutes:travel}],score});}}
 }return null;
}

export function mapViewBox(level,station){const zoom=1+Math.max(0,Math.min(4,Math.trunc(Number(level)||0)))*.2,w=610/zoom,h=580/zoom,s=Object.hasOwn(STATIONS,station)?STATIONS[station]:{x:305,y:290};const clamp=(x,max)=>Math.max(0,Math.min(max,x));return [clamp(s.x-w/2,610-w),clamp(s.y-h/2,580-h),w,h].join(' ');}


// Convert a solved route to a continuous timeline, including transfer dwell time.
export function buildTimeline(route){
 const segments=[];
 let at=0;
 for(const [index,leg] of route.legs.entries()){
   const line=LINES.find(line=>line.id===leg.line);
   const [first]=leg.stops;
   if(index){
     segments.push({from:first,to:first,line,start:at,end:at+TRANSFER_MINUTES});
     at+=TRANSFER_MINUTES;
   }
   for(let i=1;i<leg.stops.length;i++){
     const from=leg.stops[i-1],to=leg.stops[i];
     const duration=line.times[Math.min(line.stops.indexOf(from),line.stops.indexOf(to))];
     segments.push({from,to,line,start:at,end:at+duration});
     at+=duration;
   }
 }
 return segments;
}
export function positionAt(segments,minute){
 if(!segments.length)return null;
 const edge=segments.find(e=>minute<e.end)??segments.at(-1);
 const progress=Math.min(1,Math.max(0,(minute-edge.start)/(edge.end-edge.start)));
 const from=STATIONS[edge.from],to=STATIONS[edge.to];
 return {x:from.x+(to.x-from.x)*progress,y:from.y+(to.y-from.y)*progress,edge};
}
