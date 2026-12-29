import {incidentEvent,sampleSeries,serviceHealth,eventRecords,filterEvents,linePoints} from './model.mjs';
const $=s=>document.querySelector(s), state={range:24,incident:false,requests:true,latency:true,index:23};
const format=n=>n.toLocaleString('en-US'); const svg=(name,attrs={})=>{const e=document.createElementNS('http://www.w3.org/2000/svg',name);for(const[k,v]of Object.entries(attrs))e.setAttribute(k,v);return e;};
const pointsToPath=(p)=>p.map(([x,y],i)=>(i?'L':'M')+x.toFixed(2)+','+y.toFixed(2)).join(' ');
function spark(series,color){const el=svg('svg',{viewBox:'0 0 80 30',class:'spark','aria-hidden':'true'});const points=linePoints(series,78,27,Math.max(1,Math.max(...series)*1.12)).map(([x,y])=>[x+1,y+1]);el.append(svg('path',{d:pointsToPath(points),stroke:color,'stroke-width':1.7,fill:'none','stroke-linejoin':'round','stroke-linecap':'round'}));return el;}
function metrics(){
 const samples=sampleSeries(24,state.incident), last=samples.at(-1), total=samples.reduce((a,s)=>a+s.requests,0), avg=Math.round(samples.reduce((a,s)=>a+s.latency,0)/samples.length);
 const data=[['Total requests','↗', (total/1000).toFixed(1),'k',state.incident?'↓ degraded':'↑ 12% sample',samples.map(s=>s.requests)],['Mean latency','~',String(avg),'ms',state.incident?'↑ elevated':'↓ 8% sample',samples.map(s=>s.latency)],['Service uptime','●',state.incident?'91.4':'99.9','%',state.incident?'↓ illustrative':'↑ stable sample',samples.map((_,i)=>98+(i%5)*.2-(state.incident&&i>19?((i-19)*7):0))],['Open incidents','! ',state.incident?'1':'0','',state.incident?'! active sample':'✓ clear',samples.map((_,i)=>state.incident&&i>=20?1:0)]];
 $('#metrics').replaceChildren(...data.map(([label,icon,num,unit,status,series])=>{let card=document.createElement('article');card.className='metric';const bad=state.incident;card.innerHTML='<div class="metric-label">'+label+'<span class="metric-icon">'+icon+'</span></div><strong>'+num+(unit?'<span>'+unit+'</span>':'')+'</strong><div class="metric-bottom"><span class="metric-state '+(bad?'bad':'')+'">'+status+'</span></div>';card.querySelector('.metric-bottom').append(spark(series,bad?'#fd8d8d':'#8ef1bd'));return card;}));
}
function chart(){
 const data=sampleSeries(state.range,state.incident);state.index=Math.min(Math.max(0,state.index),data.length-1);
 const w=640,h=238,left=42,top=12,gw=570,gh=174;
 const s=svg('svg',{viewBox:'0 0 '+w+' '+h,role:'img','aria-label':'Synthetic request and latency trend'});
 const defs=svg('defs'),grad=svg('linearGradient',{id:'green-fill',x1:'0',y1:'0',x2:'0',y2:'1'});grad.append(svg('stop',{offset:'0%','stop-color':'#8ef1bd','stop-opacity':'.24'}),svg('stop',{offset:'100%','stop-color':'#8ef1bd','stop-opacity':'0'}));defs.append(grad);s.append(defs);
 if(state.incident){
   const onset=left+gw*(data.findIndex(d=>d.hour===20)-.5)/(data.length-1);
   s.append(svg('rect',{x:onset,y:top,width:left+gw-onset,height:gh,fill:'#fd8d8d','fill-opacity':'.085'}));
   s.append(svg('line',{x1:onset,y1:top,x2:onset,y2:top+gh,stroke:'#fd8d8d','stroke-dasharray':'4 4'}));
 }
 for(let i=0;i<=4;i++){const y=top+gh/4*i;s.append(svg('line',{x1:left,y1:y,x2:left+gw,y2:y,stroke:'#30423e','stroke-dasharray':'4 4'}));const t=svg('text',{x:7,y:y+4});t.textContent=100-i*25+'%';s.append(t);}
 for(let i=0;i<data.length;i+=Math.max(1,Math.floor(data.length/5))){const x=left+gw*i/(data.length-1);const t=svg('text',{x:x,y:top+gh+26,'text-anchor':i===0?'start':'middle'});t.textContent=data[i].label;s.append(t);}
 const req=linePoints(data.map(d=>d.requests),gw,gh,3000).map(([x,y])=>[x+left,y+top]),lat=linePoints(data.map(d=>d.latency),gw,gh,180).map(([x,y])=>[x+left,y+top]);
 if(state.requests){s.append(svg('path',{d:pointsToPath(req)+' L'+(left+gw)+','+(top+gh)+' L'+left+','+(top+gh)+' Z',fill:'url(#green-fill)'}));s.append(svg('path',{d:pointsToPath(req),stroke:'#8ef1bd',fill:'none','stroke-width':'2.5','stroke-linejoin':'round','stroke-linecap':'round'}));}
 if(state.latency){s.append(svg('path',{d:pointsToPath(lat),stroke:'#a29df8',fill:'none','stroke-width':'2.1','stroke-linejoin':'round','stroke-linecap':'round'}));}
 const x=req[state.index][0];s.append(svg('line',{x1:x,y1:top,x2:x,y2:top+gh,stroke:'#c0dbcb','stroke-dasharray':'3 4','stroke-opacity':'.8'}));
 if(state.requests)s.append(svg('circle',{cx:x,cy:req[state.index][1],r:4,fill:'#8ef1bd',stroke:'#101a1d','stroke-width':2}));
 if(state.latency)s.append(svg('circle',{cx:x,cy:lat[state.index][1],r:4,fill:'#a29df8',stroke:'#101a1d','stroke-width':2}));
 $('#chart').replaceChildren(s);
 $('#scrub').max=String(data.length-1);$('#scrub').value=String(state.index);$('#scrub').setAttribute('aria-valuetext',data[state.index].label+' UTC, '+format(data[state.index].requests)+' requests, '+data[state.index].latency+' milliseconds');
 $('#scrub-value').textContent=data[state.index].label+' UTC';$('#sample-value').textContent=format(data[state.index].requests)+' req · '+data[state.index].latency+' ms';
}
function services(){let rows=serviceHealth(state.incident).map(s=>{let row=document.createElement('div');row.className='service-row';let bad=s.score<90;row.innerHTML='<div class="service-header"><div class="service-ident"><span class="service-mark">'+s.mark+'</span><span><strong>'+s.name+'</strong><small>'+s.sub+'</small></span></div><span class="service-percent '+(bad?'bad':'')+'">'+s.score.toFixed(1)+'%</span></div><div class="bar" role="meter" aria-label="'+s.name+' health" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+s.score+'"><span class="'+(bad?'bad':'')+'" style="width:'+s.score+'%"></span></div>';return row;});$('#service-list').replaceChildren(...rows);}
function detail(record){const dialog=$('#detail'), body=$('#detail-body');body.replaceChildren();const heading=document.createElement('h2');heading.className='detail-title';heading.id='detail-title';heading.textContent=record.title;const list=document.createElement('dl');list.className='detail-grid';for (const [k,v] of [['Event ID',record.id],['Time (UTC)',record.time],['Service',record.service],['Level',record.level]]){const dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=k;dd.textContent=v;list.append(dt,dd);}const p=document.createElement('p');p.className='detail-message';p.textContent=record.message;body.append(heading,list,p);dialog.showModal();}
function events(){const records=eventRecords(state.incident), filtered=filterEvents(records,$('#search').value,$('#severity').value);const rows=filtered.map(e=>{let tr=document.createElement('tr');tr.innerHTML='<td class="table-time">'+e.time+'</td><td class="event-title">'+e.title+'</td><td class="service-code">'+e.service+'</td><td><span class="level '+e.level+'">'+e.level.toUpperCase()+'</span></td><td></td>';const b=document.createElement('button');b.className='inspect';b.textContent='Inspect';b.setAttribute('aria-label','Inspect '+e.title);b.addEventListener('click',()=>detail(e));tr.lastElementChild.append(b);return tr;});if(!rows.length){const tr=document.createElement('tr');tr.innerHTML='<td class="empty" colspan="5">No matching events. Change the filter or clear your search.</td>';rows.push(tr);}$('#event-list').replaceChildren(...rows);$('#event-count').textContent='Showing '+filtered.length+' of '+records.length+' events';$('#nav-count').textContent=String(records.length);}
function render(){const n=$('#notice');n.classList.toggle('bad',state.incident);n.querySelector('strong').textContent=state.incident?'Simulated gateway incident':'All systems operational';n.querySelector('span:last-child').textContent=state.incident?'Degraded since 20:00 UTC':'Baseline sample · no live connections';$('#simulate').disabled=state.incident;$('#incident-detail').hidden=!state.incident;metrics();chart();services();events();}
document.querySelectorAll('[data-range]').forEach(b=>b.addEventListener('click',()=>{state.range=Number(b.dataset.range);state.index=state.range-1;document.querySelectorAll('[data-range]').forEach(e=>e.setAttribute('aria-pressed',String(e===b)));chart();}));
$('#scrub').addEventListener('input',e=>{state.index=Number(e.target.value);chart();});
for(let key of ['requests','latency'])$('#toggle-'+key).addEventListener('click',e=>{const other=key==='latency'?'requests':'latency';
 if(state[key]&&!state[other]){state[other]=true;$('#toggle-'+other).setAttribute('aria-pressed','true');}
 state[key]=!state[key];e.currentTarget.setAttribute('aria-pressed',String(state[key]));chart();});
$('#simulate').addEventListener('click',()=>{
 state.incident=true;state.index=state.range-1;render();$('#incident-detail').focus({preventScroll:true});
});
$('#incident-detail').addEventListener('click',()=>detail(incidentEvent));
const plot=$('#chart');
function inspectHour(event){
 const matrix=plot.querySelector('svg').getScreenCTM();
 if(!matrix)return;
 const {x}=new DOMPoint(event.clientX,event.clientY).matrixTransform(matrix.inverse());
 const hour=Math.round(Math.max(0,Math.min(1,(x-42)/570))*(state.range-1));
 if(hour!==state.index){state.index=hour;chart();}
}
plot.addEventListener('pointerdown',event=>{
 if(event.button!==0||!event.isPrimary)return;
 plot.setPointerCapture(event.pointerId);inspectHour(event);
});
plot.addEventListener('pointermove',event=>{
 if(plot.hasPointerCapture(event.pointerId))inspectHour(event);
});
$('#reset').addEventListener('click',()=>{state.incident=false;state.range=24;state.index=23;state.requests=true;state.latency=true;$('#search').value='';$('#severity').value='all';document.querySelectorAll('[data-range]').forEach(e=>e.setAttribute('aria-pressed',String(e.dataset.range==='24')));for(let key of ['requests','latency'])$('#toggle-'+key).setAttribute('aria-pressed','true');render();});
$('#search').addEventListener('input',events);$('#severity').addEventListener('change',events);$('#close-detail').addEventListener('click',()=>$('#detail').close());
document.querySelectorAll('.nav-link').forEach(n=>n.addEventListener('click',()=>{document.querySelectorAll('.nav-link').forEach(el=>el.classList.remove('active'));n.classList.add('active');}));
render();
