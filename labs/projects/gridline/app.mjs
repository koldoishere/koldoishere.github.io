import {CATALOG,CELL,initial,restore,size,add,move,rotate,remove,resize,metrics,gridPoint} from './model.mjs';
const NS='http://www.w3.org/2000/svg', $=id=>document.getElementById(id),plan=$('plan'),STORE='gridline-room-v1';
let state;try{state=restore(localStorage.getItem(STORE));}catch{state=initial();}
let selected=null, placement=null, dragging=null;
const symbols={sofa:'▤',chair:'▣',table:'⊞',desk:'◫',bed:'▦',shelf:'▥',rug:'▧',plant:'✳'};
function svg(tag,attrs={},text){const e=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);if(text!==undefined)e.textContent=text;return e;}
// A drag commits once, on release. History never includes viewport or input state.
let committed=JSON.stringify(state);
const past=[],future=[];
function save(record=true){
 const snapshot=JSON.stringify(state);
 if(record&&snapshot!==committed){
   past.push(committed);
   if(past.length>50)past.shift();
   future.length=0;
 }
 committed=snapshot;
 $('undo').disabled=!past.length;
 $('redo').disabled=!future.length;
 try{localStorage.setItem(STORE,snapshot);}catch{$('status').textContent='Storage unavailable. Your changes stay in this session.';}}
function note(s){$('status').textContent=s;}
function recall(from,to,message){
 if(!from.length||dragging)return;
 to.push(committed);
 state=JSON.parse(from.pop());
 if(!state.items.some(i=>i.id===selected))selected=null;
 placement=null;
 note(message);
 save(false);
 render();
}
$('undo').addEventListener('click',()=>recall(past,future,'Change undone.'));
$('redo').addEventListener('click',()=>recall(future,past,'Change restored.'));
function draw(target,highlight=true){
 target.setAttribute('viewBox','0 0 '+state.width+' '+state.height);target.replaceChildren();
 const background=svg('rect',{width:state.width,height:state.height,fill:'#fdfcf7'});target.append(background);
 for(let x=1;x<state.width;x++)target.append(svg('path',{d:'M'+x+' 0V'+state.height,stroke:'#d6dacd','stroke-width':'.025','stroke-dasharray':'.08 .08'}));
 for(let y=1;y<state.height;y++)target.append(svg('path',{d:'M0 '+y+'H'+state.width,stroke:'#d6dacd','stroke-width':'.025','stroke-dasharray':'.08 .08'}));
 const sorted=[...state.items].sort((a,b)=>(a.kind==='rug'?0:1)-(b.kind==='rug'?0:1));
 for(const item of sorted){const c=CATALOG[item.kind],d=size(item.kind,item.rotation);
  const g=svg('g',{transform:'translate('+item.x+' '+item.y+')','data-id':item.id,class:'item'+(selected===item.id?' chosen':'')});
  const stroke=selected===item.id&&highlight?'#ac4d34':'#78877a';
  g.append(svg('rect',{x:.06,y:.06,width:d.w-.12,height:d.h-.12,rx:.13,fill:c.color,stroke,'stroke-width':selected===item.id&&highlight?.10:.045}));
  // Rotate the actual furnishing details with the footprint.
  const w=c.w,h=c.h,paths=[];
  const detail=svg('g',{transform:'translate('+d.w/2+' '+d.h/2+') rotate('+item.rotation+') translate('+-w/2+' '+-h/2+')'});
  g.append(detail);
  if(item.kind==='rug'){detail.append(svg('rect',{x:.2,y:.2,width:w-.4,height:h-.4,rx:.1,fill:'none',stroke:'#a08b6f','stroke-width':.05,'stroke-dasharray':'.15 .12'}));}
  else if(['sofa','chair'].includes(item.kind)){const count=w>3?3:1;
   for(let i=0;i<count;i++) detail.append(svg('rect',{x:.3+i*(w-.6)/count,y:.47,width:(w-.6)/count-.035,height:h-.7,rx:.13,fill:'#faf9eb', 'fill-opacity':.37,stroke:'#67796f','stroke-width':.032}));
   paths.push('M.32 .38H'+(w-.32));}
  else if(item.kind==='bed'){paths.push('M.3 '+h*.26+'H'+(w-.3),'M'+w/2+' .2V'+h*.26);}
  else if(item.kind==='shelf'){for(let i=.7;i<w;i+=.7)paths.push('M'+i+' .13V'+(h-.13));}
  else if(item.kind==='plant'){for(let k=0;k<7;k++)detail.append(svg('ellipse',{cx:.5,cy:.30,rx:.102,ry:.215,transform:'rotate('+k*360/7+' .5 .5)',fill:k%2?'#57745c':'#6e8554'}));}
  else{paths.push('M.35 .35H'+(w-.35)+'V'+(h-.35)+'H.35Z');}
  for(const p of paths)detail.append(svg('path',{d:p,fill:'none',stroke:'#6f7b70','stroke-width':'.035'}));
  if(Math.min(w,h)>=2){
   const font=Math.min(.3,(d.w-.28)/(c.label.length*.62));
   g.append(svg('text',{x:d.w/2,y:d.h/2+font*.35,'font-family':'monospace','font-size':font,'font-weight':600,'text-anchor':'middle',stroke:c.color,'stroke-width':.10,'paint-order':'stroke',fill:'#2c3930','pointer-events':'none'},c.label.toUpperCase()));
  }
  target.append(g);
 }
}
function select(id){selected=state.items.some(i=>i.id===id)?id:null;placement=null;render();}
function activate(kind){placement=kind;selected=null;render();note('Click the plan to place '+CATALOG[kind].label+', or press its library button again to add it in the centre.');}
function insert(kind,x,y){if(state.items.length>=150){note('Room has reached the 150-object limit.');return;}const obj=add(state,kind,x,y);if(obj){selected=obj.id;placement=null;save();render();note(CATALOG[kind].label+' added.');}}
function render(){
 draw(plan);plan.classList.toggle('place',!!placement);$('selectMode').setAttribute('aria-pressed',String(!placement));
 $('roomWidth').value=state.width*CELL;$('roomHeight').value=state.height*CELL;$('snap').checked=state.snap;
 $('widthRuler').textContent=(state.width*CELL).toFixed(1)+' m';$('heightRuler').textContent=(state.height*CELL).toFixed(1)+' m';
 const m=metrics(state);$('area').textContent=m.area.toFixed(1)+' m²';$('open').textContent=(100*m.free/m.area).toFixed(0)+'%';$('count').textContent=String(m.count);
 const item=state.items.find(i=>i.id===selected);$('selection').textContent=item?CATALOG[item.kind].label+' · '+(size(item.kind,item.rotation).w*CELL)+' × '+(size(item.kind,item.rotation).h*CELL)+' m · '+item.rotation+'°':'Select furniture to edit its position.';
 const editable=['posX','posY','move','up','down','left','right','rotate','remove'];for(const id of editable)$(id).disabled=!item;
 $('posX').value=item?item.x*CELL:'';$('posY').value=item?item.y*CELL:'';
 for(const b of $('palette').children){const active=b.dataset.kind===placement;b.classList.toggle('selected',active);b.setAttribute('aria-pressed',String(active));}
 const layers=$('layers'),focused=document.activeElement?.dataset?.layer;layers.replaceChildren();
 for(const i of state.items){const btn=document.createElement('button');btn.type='button';btn.className='layer';btn.dataset.layer=i.id;btn.setAttribute('aria-pressed',String(i.id===selected));const title=document.createElement('span');title.textContent=CATALOG[i.kind].label;const pos=document.createElement('small');pos.textContent=(i.x*CELL).toFixed(2)+', '+(i.y*CELL).toFixed(2);btn.append(title,pos);btn.addEventListener('click',()=>select(i.id));layers.append(btn);if(focused===i.id)btn.focus();}
}
for(const [kind,c] of Object.entries(CATALOG)){
 const b=document.createElement('button');b.type='button';b.className='object';b.dataset.kind=kind;b.setAttribute('aria-label','Place '+c.label);b.setAttribute('aria-pressed','false');const mini=document.createElement('span');mini.className='mini';mini.style.setProperty('--swatch',c.color);mini.textContent=symbols[kind];const label=document.createElement('span');label.className='label';label.textContent=c.label;const plus=document.createElement('span');plus.className='plus';plus.textContent='+';plus.setAttribute('aria-hidden','true');b.append(mini,label,plus);b.addEventListener('click',()=>{if(placement===kind){insert(kind,state.width/2-size(kind).w/2,state.height/2-size(kind).h/2);}else activate(kind)});$('palette').append(b);
}
function point(e){const ctm=plan.getScreenCTM();if(ctm&&typeof DOMPoint!=='undefined'){const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(ctm.inverse());return {x:p.x,y:p.y};}return gridPoint(e.clientX,e.clientY,plan.getBoundingClientRect(),state.width,state.height);}
plan.addEventListener('pointerdown',e=>{if(e.button!==0||e.isPrimary===false||dragging)return;const p=point(e);if(!p)return;if(placement){insert(placement,p.x,p.y);return;}const id=e.target.closest('[data-id]')?.dataset.id;const a=state.items.find(i=>i.id===id);if(a){selected=id;dragging={id,dx:p.x-a.x,dy:p.y-a.y,pointerId:e.pointerId};try{plan.setPointerCapture(e.pointerId)}catch{};render();note('Move by dragging or use Inspector.');}else{select(null);note('Select an object to move it.');}});
plan.addEventListener('pointermove',e=>{if(!dragging||e.pointerId!==dragging.pointerId)return;const p=point(e);if(p&&move(state,dragging.id,p.x-dragging.dx,p.y-dragging.dy)){draw(plan);const item=state.items.find(i=>i.id===dragging.id);$('posX').value=item.x*CELL;$('posY').value=item.y*CELL;}});
function end(e){if(!dragging||e.pointerId!==dragging.pointerId)return;dragging=null;
 if(e.type==='pointercancel'||e.type==='lostpointercapture'){
   state=JSON.parse(committed);render();note('Drag cancelled.');return;
 }
 note(JSON.stringify(state)===committed?'Selected. Drag to move or use the inspector.':'Position updated.');
 save();render();}
plan.addEventListener('pointerup',end);plan.addEventListener('pointercancel',end);plan.addEventListener('lostpointercapture',end);
function nudge(dx,dy){const i=state.items.find(a=>a.id===selected);if(!i)return;const step=state.snap?1:.5;if(move(state,i.id,i.x+dx*step,i.y+dy*step)){save();render();note('Position updated.');}}
for(const [id,dx,dy] of [['up',0,-1],['down',0,1],['left',-1,0],['right',1,0]])$(id).addEventListener('click',()=>nudge(dx,dy));
$('move').addEventListener('click',()=>{if(!$('posX').value||!$('posY').value){note('Enter both coordinates.');return;}if(move(state,selected,Number($('posX').value)/CELL,Number($('posY').value)/CELL)){save();render();note('Position updated.');}});
$('rotate').addEventListener('click',()=>{if(rotate(state,selected)){save();render();note('Object rotated.');}});
$('remove').addEventListener('click',()=>{if(remove(state,selected)){selected=null;save();render();$('selectMode').focus();note('Object removed.');}});
$('resize').addEventListener('click',()=>{if(resize(state,Number($('roomWidth').value)/CELL,Number($('roomHeight').value)/CELL)){save();render();note('Room dimensions updated.');}else note('Choose width and depth from 4 to 12 m in half-meter increments.');});
$('snap').addEventListener('change',()=>{state.snap=$('snap').checked;save();note(state.snap?'Grid snapping enabled.':'Quarter-meter placement enabled.');});
$('selectMode').addEventListener('click',()=>{placement=null;render();note('Select an object to move it.');});
$('reset').addEventListener('click',()=>{if(confirm('Reset this concept room?')){state=initial();selected=null;placement=null;dragging=null;save();render();note('Concept room reset.');}});
document.addEventListener('keydown',e=>{
 if((e.metaKey||e.ctrlKey)&&!e.altKey&&e.key.toLowerCase()==='z'&&!e.target.closest?.('input,textarea,select,[contenteditable]')){
   e.preventDefault();$(e.shiftKey?'redo':'undo').click();return;
 }
 if(e.key==='Escape'){if(dragging){state=JSON.parse(committed);dragging=null;}placement=null;select(null);note('Selection cleared.');}if(e.target.closest?.('button,input,textarea,select,a'))return;const d={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];if(d&&selected){e.preventDefault();nudge(...d);}});
function download(content,type,name){const url=URL.createObjectURL(new Blob([content],{type}));const a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),500);}
$('exportJson').addEventListener('click',()=>download(JSON.stringify(state,null,2),'application/json','gridline-room.json'));
$('exportSvg').addEventListener('click',()=>{const output=svg('svg',{xmlns:NS,width:state.width*45,height:state.height*45});draw(output,false);download(new XMLSerializer().serializeToString(output),'image/svg+xml','gridline-concept.svg');});
render();
