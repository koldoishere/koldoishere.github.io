import {STATIONS,LINES,linesAt,findRoute,TRANSFER_MINUTES,mapViewBox,buildTimeline,positionAt} from './metro.mjs';
const $=id=>document.getElementById(id),ns='http://www.w3.org/2000/svg',svg=$('map'), start=$('start'),end=$('end');
const el=(tag,attributes={})=>{const n=document.createElementNS(ns,tag);for(const [k,v]of Object.entries(attributes))n.setAttribute(k,v);return n};
const code=line=>`<span class="lineCode" style="background:${line.color}">${line.id}</span>`;
const labelOffsets={northgate:[13,-8],museum:[12,-12],garden:[12,-9],central:[12,-10],southbank:[12,-10],harbor:[-12,20],westend:[0,-13],market:[-10,-13],eastworks:[12,-12],terminal:[0,-12],hillside:[0,-13],library:[-12,-12],riverside:[12,-12],pier:[0,22],sunset:[0,-13],studio:[12,-12],orchard:[-12,-11],depot:[0,22]};
let timeline=[],minute=0,rideFrame=null,marker=null;
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
function paintRide(){
  const position=positionAt(timeline,minute);
  $('ride').hidden=!position;
  if(!position)return;
  const {edge}=position;
  const {x,y}=reducedMotion.matches&&minute<current.minutes?STATIONS[edge.from]:position;
  const arrived=minute>=current.minutes;
  const from=STATIONS[edge.from].name,to=STATIONS[edge.to].name;
  const label=arrived?'Arrived at '+to:edge.from===edge.to?
    'Change to '+edge.line.id+' at '+from:edge.line.id+' · '+from+' → '+to;
  if($('rideStation').textContent!==label)$('rideStation').textContent=label;
  const time=Math.floor(minute)+' / '+current.minutes+' min';
  if($('rideTime').textContent!==time)$('rideTime').textContent=time;
  const action=rideFrame!==null?'Pause':arrived?'Replay':minute>0?'Resume':'Ride route';
  if($('runRide').textContent!==action)$('runRide').textContent=action;
  $('playhead').value=String(Math.floor(minute));
  $('playhead').setAttribute('aria-valuetext',label+', minute '+Math.floor(minute)+' of '+current.minutes);
  marker.setAttribute('transform','translate('+x+' '+y+')');
  marker.setAttribute('fill',edge.line.color);
}
function pauseRide(){
  if(rideFrame!==null)cancelAnimationFrame(rideFrame);
  rideFrame=null;
}
function fitRoute(){
  if(zoomLevel){zoomLevel=0;applyZoom();}
}
$('runRide').onclick=()=>{
  if(rideFrame!==null){pauseRide();paintRide();return}
  fitRoute();
  if(minute===current.minutes)minute=0;
  const started=performance.now(),offset=minute;
  function tick(now){
    const elapsed=offset+Math.max(0,now-started)/360;
    minute=Math.min(current.minutes,elapsed);
    rideFrame=elapsed>=current.minutes?null:requestAnimationFrame(tick);
    paintRide();
  }
  rideFrame=requestAnimationFrame(tick);
  paintRide();
};
$('playhead').addEventListener('input',event=>{
  pauseRide();fitRoute();minute=Number(event.target.value);paintRide();
});
let choice='central',current=null,zoomLevel=0;const sorted=Object.entries(STATIONS).sort((a,b)=>a[1].name.localeCompare(b[1].name));for(const [id,s] of sorted){start.add(new Option(s.name,id));end.add(new Option(s.name,id));}start.value='westend';end.value='pier';
$('legend').innerHTML=LINES.map(l=>`<div class="legendItem">${code(l)}${l.name}</div>`).join('');
function renderMap(){svg.replaceChildren();const zones=el('g',{'aria-hidden':'true'});const river=el('path',{d:'M -25 445 C 120 390 170 470 305 455 S 490 390 650 435',fill:'none',stroke:'#88c6dc','stroke-width':'25',opacity:'.25','stroke-linecap':'round'});zones.append(river);for(const [x,y,t] of [[30,45,'WEST'],[490,45,'EAST'],[450,560,'LOOM RIVER']]){const txt=el('text',{x,y,fill:'#aaa597','font-size':'11','font-family':'monospace','letter-spacing':'2'});txt.textContent=t;zones.append(txt)}svg.append(zones);
 const routeKeys=new Set();current?.legs.forEach(leg=>{for(let i=1;i<leg.stops.length;i++)routeKeys.add(`${leg.line}:${[leg.stops[i-1],leg.stops[i]].sort().join('|')}`)});
 for(const line of LINES){for(let i=1;i<line.stops.length;i++){const a=STATIONS[line.stops[i-1]],b=STATIONS[line.stops[i]],key=`${line.id}:${[line.stops[i-1],line.stops[i]].sort().join('|')}`;let x1=a.x,y1=a.y,x2=b.x,y2=b.y;const shared=LINES.filter(l=>{const p=l.stops.indexOf(line.stops[i-1]),q=l.stops.indexOf(line.stops[i]);return p>=0&&q>=0&&Math.abs(p-q)===1});if(shared.length>1){const off=(shared.indexOf(line)-(shared.length-1)/2)*10,xDiff=x2-x1,yDiff=y2-y1,len=Math.hypot(xDiff,yDiff);x1+=-yDiff/len*off;x2+=-yDiff/len*off;y1+=xDiff/len*off;y2+=xDiff/len*off}const path=el('path',{d:`M ${x1} ${y1} L ${x2} ${y2}`,stroke:line.color,class:`routeEdge ${current&&!routeKeys.has(key)?'dim':''}`});svg.append(path)}}
 for(const [id,s]of Object.entries(STATIONS)){const group=el('g',{class:`station ${choice===id?'selected':''} ${id===start.value||id===end.value?'endpoint':''}`,role:'button',tabindex:'0','aria-label':`${s.name}, lines ${linesAt(id).map(l=>l.id).join(', ')}`,'aria-pressed':String(choice===id),'data-station':id});group.append(el('circle',{cx:s.x,cy:s.y,r:linesAt(id).length>1?8:6}),el('circle',{cx:s.x,cy:s.y,r:26,fill:'transparent',stroke:'none',style:'fill:transparent;stroke:none'}));const [dx,dy]=labelOffsets[id];const text=el('text',{x:s.x+dx,y:s.y+dy,'text-anchor':dx<0?'end':dx===0?'middle':'start'});text.textContent=s.name;group.append(text);group.addEventListener('click',()=>inspect(id,true));group.addEventListener('focus',()=>{if(zoomLevel>0)applyZoom(id)});group.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();inspect(id,true)}});svg.append(group)}
 marker=el('g',{'aria-hidden':'true',class:'train'});
 marker.append(el('circle',{r:13,stroke:'#262a26','stroke-width':2,fill:'#f5f2e8'}),el('circle',{r:9}),el('circle',{r:3.5,fill:'#fff'}));
 svg.append(marker);marker.style.display=timeline.length?'':'none';paintRide();
}
function inspect(id,focus=false){pauseRide();choice=id;renderMap();applyZoom(id);if(focus)svg.querySelector(`[data-station="${id}"]`)?.focus();const s=STATIONS[id];$('stationDetail').innerHTML=`<div><div class="eyebrow">SELECTED STATION</div><h3>${s.name}</h3><p>${s.area} · ${linesAt(id).map(l=>`${l.id} ${l.name}`).join(' / ')}</p></div><div class="buttons"><button type="button" id="useStart">Set as start</button><button type="button" id="useEnd">Set as destination</button></div>`;$('useStart').onclick=()=>{start.value=id;plan();start.focus()};$('useEnd').onclick=()=>{end.value=id;plan();end.focus()};}
function plan(){
 pauseRide();minute=0;fitRoute();
 const mode=document.querySelector('input[name=mode]:checked').value;const routes={fast:findRoute(start.value,end.value,'fast'),fewest:findRoute(start.value,end.value,'fewest')};
 for(const [key,journey] of Object.entries(routes)){
  $(key+'Cost').textContent=journey.minutes+' min · '+journey.transfers+' change'+(journey.transfers===1?'':'s');
 }
 current=routes[mode];
 timeline=buildTimeline(current);
 $('playhead').max=String(current.minutes);
 let html=`<div class="routecap"><p class="eyebrow">YOUR JOURNEY</p><span class="label">${mode==='fast'?'Fastest':'Fewest transfers'}</span></div><div class="summary"><strong>${current.minutes}<small> min</small></strong><div class="detail">${current.transfers} transfer${current.transfers===1?'':'s'}<br>${current.stops} stop${current.stops===1?'':'s'}</div></div>`;if(!current.legs.length)html+='<p>You are already at your destination.</p>';else html+=`<ol class="legs">${current.legs.map((leg,i)=>{const line=LINES.find(l=>l.id===leg.line);return `${i?`<li class="transfer">↪ Change trains · ${TRANSFER_MINUTES} min</li>`:''}<li class="leg">${code(line)}<div><b>${STATIONS[leg.stops[0]].name} → ${STATIONS[leg.stops.at(-1)].name}</b><small>${line.name} line · ${leg.stops.length-1} stop${leg.stops.length===2?'':'s'} · ${leg.minutes} min</small></div></li>`}).join('')}</ol>`; $('route').innerHTML=html;renderMap();}
$('planner').addEventListener('change',plan);
$('planner').addEventListener('submit',e=>{
  e.preventDefault();plan();$('route').focus({preventScroll:true});
  $('route').scrollIntoView({block:'nearest'});
});$('swap').onclick=()=>{[start.value,end.value]=[end.value,start.value];plan()};function applyZoom(id=choice){svg.setAttribute('viewBox',mapViewBox(zoomLevel,id));$('zoomout').disabled=zoomLevel===0;$('zoomin').disabled=zoomLevel===4;}$('zoomin').onclick=()=>{pauseRide();paintRide();zoomLevel=Math.min(4,zoomLevel+1);applyZoom()};$('zoomout').onclick=()=>{zoomLevel=Math.max(0,zoomLevel-1);applyZoom()};$('resetMap').onclick=()=>{zoomLevel=0;applyZoom()};applyZoom();plan();inspect(choice);
