import{SHAPES,PALETTES,generate,points,paint,tileMarkup,exportSVG,safePattern,initial,loadSaved,bounds}from './model.mjs';
const $=id=>document.getElementById(id),el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
const key='threadline.swatches.v1';let state=initial(),brush={color:1,shape:'diamond',turn:0},history=[],future=[],selected=0,repeat=2,showGrid=true,saved=[];
try{saved=loadSaved(localStorage.getItem(key))}catch{}
function status(s){$('status').textContent=s}
function collectionNotice(text){
  status(text);
  if(!$('status').getBoundingClientRect)return;
  const rect=$('status').getBoundingClientRect();
  if(rect.top<0||rect.bottom>window.innerHeight){
    $('message').hidden=false;
    $('message').textContent=text;
    clearTimeout(hideMessage);
    hideMessage=setTimeout(()=>$('message').hidden=true,3500);
  }
}
let hideMessage;
$('canvas').addEventListener('keydown',e=>{
  if(!(e.ctrlKey||e.metaKey)||e.altKey||e.key.toLowerCase()!=='z')return;
  const onTile=e.target?.dataset?.index!==undefined;
  e.preventDefault();
  $(e.shiftKey?'redo':'undo').click();
  if(onTile)$('grid').children[selected]?.focus({preventScroll:true});
});
function commit(next){
  const reveal=state.seed!==next.seed||state.size!==next.size||state.sym!==next.sym;history.push(state);if(history.length>40)history.shift();state=next;future=[];refresh(reveal)}
function svg(content){return '<svg viewBox="0 0 100 100" aria-hidden="true">'+content+'</svg>'}
function renderPalette(){const box=$('palette');box.replaceChildren();state.colors.forEach((color,i)=>{let wrap=el('div','swatch'),b=el('button'),input=el('input'),label=el('small','',i===4?'Base':'Ink '+(i+1));b.type='button';b.style.background=color;b.setAttribute('aria-label',(i===4?'Base paper':'Ink '+(i+1))+' '+color);b.setAttribute('aria-pressed',String(i===brush.color));b.disabled=i===4;b.onclick=()=>{brush.color=i;renderPalette();renderShapes();box.children[i]?.children[0]?.focus();status('Selected ink '+(i+1))};input.type='color';input.value=color;input.setAttribute('aria-label','Customize '+label.textContent);input.onchange=()=>{let colors=[...state.colors];colors[i]=input.value;commit({...state,colors});box.children[i]?.children[1]?.focus()};wrap.append(b,input,label);box.append(wrap)})}
function renderShapes(){const box=$('shapes');box.replaceChildren();SHAPES.forEach((shape,i)=>{const b=el('button');b.type='button';b.setAttribute('aria-pressed',String(brush.shape===shape));b.setAttribute('aria-label','Select '+shape+' motif');b.innerHTML=svg(tileMarkup({...brush,shape},state.colors));b.append(el('span','',shape));b.onclick=()=>{brush.shape=shape;renderShapes();box.children[i]?.focus();status('Selected '+shape)};box.append(b)})}
// Outline the complete symmetry group before the user commits a stroke.
let guide=[];
function trace(index){
  for(const cell of guide) cell.classList.toggle('guided',false);
  guide=[];
  if(index===null)return;
  const n=state.size;
  guide=points(index%n,Math.floor(index/n),n,state.sym).map(([x,y])=>$('grid').children[x+y*n]);
  for(const cell of guide) cell.classList.toggle('guided',true);
}
function drawGrid(reveal=false){const g=$('grid');g.style.setProperty('--n',state.size);g.classList.toggle('lines',showGrid);g.classList.toggle('reveal',reveal);guide=[];g.replaceChildren();state.cells.forEach((tile,i)=>{let b=el('button','cell');b.type='button';b.dataset.index=i;
  b.style.setProperty('--lag',Math.round((i%state.size+Math.floor(i/state.size))*160/(state.size*2))+'ms');
  b.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')trace(i)});
  b.addEventListener('pointerleave',()=>trace(null));
  b.addEventListener('blur',()=>trace(null));b.tabIndex=i===selected?0:-1;b.setAttribute('aria-label','Row '+(Math.floor(i/state.size)+1)+', column '+(i%state.size+1)+', '+tile.shape+', ink '+(tile.color+1)+', '+tile.turn*90+' degrees'+(tile.flip?', reflected':''));b.innerHTML=svg(tileMarkup(tile,state.colors));b.addEventListener('focus',()=>{selected=i;trace(i);for(const c of g.children)c.tabIndex=Number(c.dataset.index)===i?0:-1});b.onclick=()=>{selected=i;const x=i%state.size,y=Math.floor(i/state.size);commit({...state,cells:paint(state.cells,state.size,x,y,brush,state.sym)});g.children[i]?.focus();status('Painted '+brush.shape+' · row '+(y+1)+', column '+(x+1))};b.onkeydown=e=>{let j=i,n=state.size;if(e.key==='ArrowRight')j=Math.min(i+1,Math.floor(i/n)*n+n-1);else if(e.key==='ArrowLeft')j=Math.max(Math.floor(i/n)*n,i-1);else if(e.key==='ArrowUp')j=i>=n?i-n:i;else if(e.key==='ArrowDown')j=i+n<n*n?i+n:i;else if(e.key==='Home')j=Math.floor(i/n)*n;else if(e.key==='End')j=Math.floor(i/n)*n+n-1;else return;e.preventDefault();g.children[j]?.focus()};g.append(b)});}
function inlineSVG(item,reps,id){return exportSVG(item,reps).replace(/^<\?xml[^>]+>\s*/,'').replace('id="tile"','id="'+id+'"').replace('url(#tile)','url(#'+id+')')}
function updatePreview(){$('preview').innerHTML=inlineSVG(state,repeat,'threadline-preview');$('repeatOut').textContent=repeat+' × '+repeat}
function renderSaved(){const box=$('saved');box.replaceChildren();if(!saved.length){box.append(el('p','muted','Save a swatch to start your collection.'));return}saved.forEach((item,i)=>{const card=el('div','saved-card'),thumb=el('div','thumb');thumb.innerHTML=inlineSVG(item,1,'threadline-saved-'+i);const title=el('strong','',item.name),load=el('button','','Load'),del=el('button','','Delete');load.onclick=()=>{selected=0;commit(safePattern(item));status('Loaded '+item.name);$('grid').children[0].focus()};del.onclick=()=>{saved.splice(i,1);const stored=persist();renderSaved();const next=saved.length?box.children[Math.min(i,saved.length-1)]?.children[3]:$('save');next?.focus();collectionNotice(stored?'Deleted saved pattern':'Removed in memory only. Browser storage unavailable.')};card.append(thumb,title,load,del);box.append(card)})}
function persist(){try{localStorage.setItem(key,JSON.stringify(saved));return true}catch{return false}}
function refresh(reveal=false){
  const preset=PALETTES.findIndex(p=>p.colors.every((color,i)=>color===state.colors[i].toUpperCase()));
  $('preset').value=String(preset);
  selected=Math.min(selected,state.cells.length-1);$('name').value=state.name;$('patternLabel').textContent=state.name;$('sym').value=state.sym;$('size').value=state.size;$('sizeOut').textContent=state.size+' × '+state.size;$('seed').value=state.seed;$('turn').textContent=brush.turn*90+'°';$('undo').disabled=!history.length;$('redo').disabled=!future.length;renderPalette();renderShapes();drawGrid(reveal);updatePreview()}
PALETTES.forEach((p,i)=>{const opt=el('option','',p.name);opt.value=i;$('preset').append(opt)});
const custom=el('option','','Custom inks');custom.value='-1';custom.disabled=true;$('preset').append(custom);
$('preset').onchange=()=>{
  const preset=PALETTES[Number($('preset').value)];
  if(preset){commit({...state,colors:[...preset.colors]});status('Applied '+preset.name)}
};
$('name').onchange=()=>commit({...state,name:$('name').value.trim().slice(0,64)||'Untitled'});
$('sym').onchange=()=>commit({...state,sym:$('sym').value,cells:generate(state.size,state.seed,$('sym').value)});
$('size').oninput=()=>{$('sizeOut').textContent=$('size').value+' × '+$('size').value};$('size').onchange=()=>{const size=bounds($('size').value);selected=0;commit({...state,size,cells:generate(size,state.seed,state.sym)})};
function remix(seed){seed=Number(seed)>>>0;selected=0;commit({...state,seed,cells:generate(state.size,seed,state.sym)});status('Generated variation '+seed)}
$('generate').onclick=()=>remix($('seed').value);$('random').onclick=()=>remix(state.seed+1);
$('rotate').onclick=()=>{brush.turn=(brush.turn+1)%4;renderShapes();$('turn').textContent=brush.turn*90+'°'};
$('undo').onclick=()=>{if(history.length){future.push(state);state=history.pop();refresh();if($('undo').disabled)$('redo').focus();status('Last change undone.')}};$('redo').onclick=()=>{if(future.length){history.push(state);state=future.pop();refresh();if($('redo').disabled)$('undo').focus();status('Change restored.')}};
$('gridToggle').onclick=()=>{showGrid=!showGrid;$('gridToggle').setAttribute('aria-pressed',String(showGrid));$('grid').classList.toggle('lines',showGrid)};
$('repeat').oninput=()=>{repeat=Number($('repeat').value);updatePreview()};
$('save').onclick=()=>{
  if(saved.length>=24){
    collectionNotice('Collection full. Delete a saved swatch to free a slot.');
    return;
  }
  const copy=safePattern(state);
  if(!copy)return;
  saved.unshift(copy);
  const stored=persist();
  renderSaved();
  collectionNotice(stored?'Saved '+state.name+' to your collection.':'Saved for this session only. Browser storage unavailable.');
};
$('export').onclick=()=>{const blob=new Blob([exportSVG(state,repeat)],{type:'image/svg+xml'}),url=URL.createObjectURL(blob),a=el('a');a.href=url;a.download=(state.name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'threadline')+'.svg';a.click();setTimeout(()=>URL.revokeObjectURL(url),500);collectionNotice('SVG export prepared.')};
refresh(true);renderSaved();
