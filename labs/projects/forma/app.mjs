import {clamp,casteljau,cubic,derivative,unit,approxLength,pathD,partialPath,presets,weights} from './geometry.mjs';
const $=id=>document.getElementById(id);
const svg=$('canvas');
const ns='http://www.w3.org/2000/svg';
function el(tag,attrs={}){const node=document.createElementNS(ns,tag);for(const [key,value] of Object.entries(attrs))node.setAttribute(key,String(value));return node}
function set(node,attrs){for(const [key,value] of Object.entries(attrs))node.setAttribute(key,String(value))}
const pointsCopy=p=>p.map(x=>({...x}));
let points=pointsCopy(presets.sweep),t=.45,preset='sweep',selected=1,sampleCount=24;
let speed=1;
const previous=[],next=[];
const snapshot=()=>({points:pointsCopy(points),preset,selected});
function updateHistory(){
  $('undo').disabled=!previous.length;
  $('redo').disabled=!next.length;
}
function remember(before=snapshot()){
  previous.push(before);
  if(previous.length>50)previous.shift();
  next.length=0;
  updateHistory();
}
function restore(source,target,action){
  if(!source.length||drag)return;
  stop();
  target.push(snapshot());
  ({points,preset,selected}=source.pop());
  render();updateHistory();announce(action+' curve edit.');
}
$('undo').addEventListener('click',()=>restore(previous,next,'Undid'));
$('redo').addEventListener('click',()=>restore(next,previous,'Redid'));
svg.addEventListener('keydown',event=>{
  if(!(event.ctrlKey||event.metaKey)||event.key.toLowerCase()!=='z')return;
  event.preventDefault();
  if(event.shiftKey)restore(next,previous,'Redid');
  else restore(previous,next,'Undid');
});
let playing=false,frame=0,lastStart=0,startT=0,drag=null;
const construction=$('construction'),sampleLayer=$('samples');
const handles=[],pointFields=[],pointButtons=[];
const announce=message=>{$('announce').textContent=message};
const pointName=i=>'P'+i;
function updatePoint(i,key,value,{announceMove=false}={}){
  if(!Number.isFinite(value))return;
  const valueInBounds=Math.round(clamp(value,24,key==='x'?696:416));
  if(points[i][key]===valueInBounds)return;
  remember();points[i][key]=valueInBounds;
  preset=null;
  selectPoint(i,{focus:false});
  render();
  if(announceMove)announce(`${pointName(i)}: x ${points[i].x}, y ${points[i].y}.`);
}
function selectPoint(i,{focus=false}={}){
  selected=i;
  $('canvas-coords').textContent=pointName(i)+' · '+points[i].x+', '+points[i].y+' px';
  handles.forEach((h,k)=>{h.classList.toggle('selected',k===i);h.setAttribute('aria-pressed',String(k===i))});
  pointButtons.forEach((b,k)=>{b.classList.toggle('active',k===i);b.setAttribute('aria-pressed',k===i?'true':'false')});
  if(focus)handles[i].focus();
}
const axes=$('axes');
for(let x=100;x<720;x+=100){const tx=el('text',{x:x+5,y:430,fill:'#62666e','font-size':10,'font-family':'monospace'});tx.textContent=x;axes.append(tx)}
for(let y=100;y<440;y+=100){const tx=el('text',{x:5,y:y-6,fill:'#62666e','font-size':10,'font-family':'monospace'});tx.textContent=y;axes.append(tx)}
for(let i=0;i<4;i++){
  const anchor=el('g',{class:'handle',tabindex:0,role:'button','aria-label':`${pointName(i)} control point. Arrow keys move x or y.`,'aria-pressed':'false','data-point':i});
  const outer=el('circle',{r:24,class:'hit'});
  const halo=el('circle',{r:15,class:'halo'});
  const body=el('circle',{r:i===0||i===3?9:8,fill:i===0||i===3?'#2447e8':'white',stroke:'#2447e8','stroke-width':2.6,filter:'url(#point-shadow)'});
  const inner=el('circle',{r:2.5,fill:i===0||i===3?'white':'#2447e8'});
  const label=el('g',{class:'label-offset',transform:'translate(15 -25)'});
  label.append(el('rect',{x:0,y:0,width:26,height:19,rx:4,class:'handle-label'}));
  const text=el('text',{x:13,y:13,'text-anchor':'middle',class:'handle-label-text'});text.textContent=pointName(i);label.append(text);
  anchor.append(outer,halo,body,inner,label);
  $('handles').append(anchor);handles.push(anchor);
  const row=document.createElement('div');row.className='point-row';
  const b=document.createElement('button');b.type='button';b.className='point-code';b.dataset.i=i;b.textContent=pointName(i);b.prepend(document.createElement('span'));b.setAttribute('aria-label',`Select ${pointName(i)}`);b.addEventListener('click',()=>selectPoint(i,{focus:true}));row.append(b);pointButtons.push(b);
  const inputs={};
  for(const key of ['x','y']){
    const input=document.createElement('input');input.type='number';input.min=24;input.max=key==='x'?696:416;input.step=1;input.setAttribute('aria-label',`${pointName(i)} ${key} coordinate`);input.inputMode='numeric';
    input.addEventListener('focus',()=>selectPoint(i));input.addEventListener('change',()=>{updatePoint(i,key,input.valueAsNumber,{announceMove:true});input.value=points[i][key];render()});
    inputs[key]=input;row.append(input);
  }
  pointFields.push(inputs);$('point-inputs').append(row);
  anchor.addEventListener('pointerdown',e=>{
    if(drag||(e.button!==0&&e.pointerType==='mouse'))return;
    e.preventDefault();stop();selectPoint(i,{focus:true});anchor.setPointerCapture(e.pointerId);drag={i,pointerId:e.pointerId,before:snapshot()};anchor.classList.add('dragging')
  });
  anchor.addEventListener('pointermove',e=>{
    if(!drag||drag.pointerId!==e.pointerId||drag.i!==i)return;
    const matrix=svg.getScreenCTM();
    if(!matrix)return;
    const point=new DOMPoint(e.clientX,e.clientY).matrixTransform(matrix.inverse());
    points[i]={x:Math.round(clamp(point.x,24,696)),y:Math.round(clamp(point.y,24,416))};preset=null;render();
  });
  function endDrag(e){if(drag?.pointerId===e.pointerId&&drag.i===i){if(pathD(points)!==pathD(drag.before.points))remember(drag.before);
    else preset=drag.before.preset;
    drag=null;render();announce(`${pointName(i)} moved to x ${points[i].x}, y ${points[i].y}.`);anchor.classList.remove('dragging')}}
  anchor.addEventListener('pointerup',endDrag);anchor.addEventListener('pointercancel',endDrag);anchor.addEventListener('lostpointercapture',endDrag);
  anchor.addEventListener('focus',()=>selectPoint(i));
  anchor.addEventListener('keydown',e=>{
    const delta=e.shiftKey?10:1;
    const arrows={ArrowLeft:['x',-delta],ArrowRight:['x',delta],ArrowUp:['y',-delta],ArrowDown:['y',delta]};
    if(e.key==='Enter'||e.key===' '){e.preventDefault();selectPoint(i);announce(`${pointName(i)} selected.`);return}
    if(arrows[e.key]){e.preventDefault();stop();const [key,move]=arrows[e.key];updatePoint(i,key,points[i][key]+move,{announceMove:true})}
  });
}
function setParameter(value){
  t=clamp(value,0,1);
  $('t').value=t;
  render()
}
function updateRange(input){
  const percent=(Number(input.value)-Number(input.min))/(Number(input.max)-Number(input.min))*100;
  input.style.setProperty('--fill',`${percent}%`);
}
function line(a,b,attrs={}){return el('line',{x1:a.x,y1:a.y,x2:b.x,y2:b.y,...attrs})}
function render(){
  const lv=casteljau(points,t),point=lv[3][0],u=unit(derivative(points,t));
  $('curve-guide').setAttribute('d',pathD(points));
  $('curve-trace').setAttribute('d',partialPath(points,t));
  construction.replaceChildren();
  if($('toggle-construction').checked){
    lv.slice(0,3).forEach((layer,j)=>{
      const color=j===0?'#81899f':j===1?'#b37d58':'#bd562f';
      layer.slice(0,-1).forEach((p,i)=>construction.append(line(p,layer[i+1],{stroke:color,'stroke-width':j===2?2:1.6,'stroke-dasharray':j===0?'7 6':j===1?'4 4':'none',opacity:j===0?.8:1})));
      if(j)layer.forEach(p=>construction.append(el('circle',{cx:p.x,cy:p.y,r:j===2?4:3.5,fill:'#fff',stroke:color,'stroke-width':1.8})));
    })
  }
  sampleLayer.replaceChildren();
  if($('toggle-samples').checked){
    for(let i=1;i<sampleCount;i++){const q=cubic(points,i/sampleCount);sampleLayer.append(el('circle',{cx:q.x,cy:q.y,r:2.3,fill:i/sampleCount<=t?'#2447e8':'#fff',stroke:'#8f9ee5','stroke-width':1.2}))}
  }
  $('point-at-t').setAttribute('transform',`translate(${point.x} ${point.y})`);
  if(u&&$('toggle-tangent').checked){set($('tangent'),{x1:point.x-40*u.x,y1:point.y-40*u.y,x2:point.x+40*u.x,y2:point.y+40*u.y,visibility:'visible'})}
  else $('tangent').setAttribute('visibility','hidden');
  handles.forEach((h,i)=>{
    const p=points[i];set(h,{transform:`translate(${p.x} ${p.y})`,'aria-label':`${pointName(i)} control point, x ${p.x}, y ${p.y}. Arrow keys move x or y.`});
    // Keep labels inside canvas boundaries.
    h.querySelector('.label-offset').setAttribute('transform',`translate(${p.x>665?-41:15} ${p.y<45?14:-25})`);
    for(const key of ['x','y'])if(document.activeElement!==pointFields[i][key])pointFields[i][key].value=p[key]
  });
  for(const button of document.querySelectorAll('.preset')){const on=button.dataset.preset===preset;button.classList.toggle('selected',on);button.setAttribute('aria-pressed',String(on))}
  $('metric-point').textContent=`(${point.x.toFixed(1)}, ${point.y.toFixed(1)})`;
  $('metric-length').textContent=`${approxLength(points).toFixed(1)} px`;
  $('metric-tangent').textContent=u?`(${u.x.toFixed(2)}, ${u.y.toFixed(2)})`:'Undefined';
  $('t-value').value=t.toFixed(2);
  $('density-value').value=String(sampleCount);
  updateRange($('t'));updateRange($('density'));
  const w=weights(t);
  $('weights').replaceChildren(...w.map((n,i)=>{
    const wrap=document.createElement('div');wrap.className='weight';const label=document.createElement('span');label.textContent=`P${i}`;const val=document.createElement('strong');val.textContent=`${(n*100).toFixed(1)}%`;const bar=document.createElement('div');bar.className='weight-bar';const inside=document.createElement('i');inside.style.width=`${n*100}%`;bar.append(inside);wrap.append(label,val,bar);return wrap
  }));
  selectPoint(selected);
}
$('t').addEventListener('input',()=>{stop();setParameter(Number($('t').value))});
$('t').addEventListener('change',()=>announce(`Interpolation t ${t.toFixed(2)}; curve point ${$('metric-point').textContent}.`));
$('density').addEventListener('input',()=>{sampleCount=Number($('density').value);render()});
for(const id of ['toggle-construction','toggle-samples','toggle-tangent'])$(id).addEventListener('change',render);
for(const button of document.querySelectorAll('.preset'))button.addEventListener('click',()=>{stop();if(preset!==button.dataset.preset)remember();preset=button.dataset.preset;points=pointsCopy(presets[preset]);render();announce(`${button.textContent.trim()} preset loaded.`)})
$('reset').addEventListener('click',()=>{
  stop();if(preset!=='sweep')remember();speed=1;updateSpeed();preset='sweep';points=pointsCopy(presets.sweep);selected=1;sampleCount=24;
  $('density').value='24';for(const id of ['toggle-construction','toggle-samples','toggle-tangent'])$(id).checked=true;
  setParameter(.45);announce('Curve reset to Sweep with default controls.')
});
function step(direction){stop();setParameter(Math.round(clamp(t+direction*.05,0,1)*100)/100);announce(`Interpolation t ${t.toFixed(2)}.`)}
$('step-back').addEventListener('click',()=>step(-1));
$('step-forward').addEventListener('click',()=>step(1));
function updatePlay(){const button=$('play');button.setAttribute('aria-label',playing?'Pause animation':'Play animation');button.title=playing?'Pause animation':'Play animation';button.setAttribute('aria-pressed',String(playing));button.innerHTML=playing?'<svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M5 4h4v12H5zm6 0h4v12h-4z"/></svg>':'<svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M7 4v12l10-6L7 4Z"/></svg>'}
function stop(){playing=false;cancelAnimationFrame(frame);updatePlay()}
function updateSpeed(){
  $('speed').textContent=speed+'×';
  $('speed').setAttribute('aria-label','Change playback speed, currently '+speed+' times');
}
$('speed').addEventListener('click',()=>{
  speed=speed===1?2:speed===2 ? .5 : 1;
  if(playing){startT=t;lastStart=0;}
  updateSpeed();announce('Playback speed '+speed+' times.');
});
updateSpeed();
function animate(now){
  if(!playing)return;
  if(!lastStart)lastStart=now;
  setParameter(startT+(now-lastStart)*speed/4800);
  if(t>=1){stop();announce('Animation complete. t equals 1.');return}
  frame=requestAnimationFrame(animate)
}
$('play').addEventListener('click',()=>{if(playing){stop();announce('Animation paused.');return}if(t>=1)setParameter(0);playing=true;startT=t;lastStart=0;updatePlay();frame=requestAnimationFrame(animate);announce('Playing interpolation.')});
$('download').addEventListener('click',()=>{
  const out='<?xml version="1.0" encoding="UTF-8"?>\n'+`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 440"><title>Forma Bézier curve</title><desc>Cubic Bézier path exported from Forma</desc><path d="${pathD(points)}" stroke="#2447e8" stroke-width="4.5" stroke-linecap="round" fill="none"/></svg>`;
  const url=URL.createObjectURL(new Blob([out],{type:'image/svg+xml'}));const a=document.createElement('a');a.href=url;a.download='forma-curve.svg';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);announce('Curve SVG exported.')
});
render();updatePlay();
