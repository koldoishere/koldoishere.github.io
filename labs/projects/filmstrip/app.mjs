import {shotAt,TYPES,MOODS,seed,normalizeScene,deserialize,timeline,totalDuration,clipTime,moveScene,duplicateScene} from './model.mjs';
const $=id=>document.getElementById(id);
const KEY='filmstrip-storyboard-v1';
const palettes={
 amber:['#1b1e20','#dd8b48','#e7cda2','#b56f43'],
 blue:['#0b1e35','#316d8c','#b7e0e8','#293e74'],
 violet:['#261b3a','#916cc1','#f5b9d0','#5d387b'],
 teal:['#112b2a','#4b9d8c','#decd9b','#347568'],
 rose:['#3d202b','#c46672','#f9cfba','#8c394f'],
 mono:['#202128','#676d7e','#e0e5eb','#3d4249']
};
let state;
try{state=deserialize(localStorage.getItem(KEY))}catch{}
if(!state) state={version:1,title:'A study in motion',scenes:seed.map(s=>({...s}))};
let selected=state.scenes[0]?.id??null, dragged=null, sequence=0;
const copy=x=>JSON.parse(JSON.stringify(x));
function id(){let v;do{v='shot-'+Date.now().toString(36)+'-'+(++sequence).toString(36)}while(state.scenes.some(x=>x.id===v));return v}
let toastTimer;
function toast(message){const node=$('status');node.textContent=message;node.classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>node.classList.remove('visible'),1800)}
function save(){try{localStorage.setItem(KEY,JSON.stringify(state));document.querySelector('.live').textContent='SAVED LOCALLY'}catch{document.querySelector('.live').textContent='NOT SAVED'}}
const getSelected=()=>state.scenes.find(s=>s.id===selected);
function make(name,cls,txt){const e=document.createElement(name);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e}
function frameSVG(s){
  const [bg,mid,light,dark]=palettes[s.mood]||palettes.mono;
  let art='';
  switch(s.shot){
    case 'Establishing':
      art=`<circle cx="289" cy="62" r="38" fill="${light}"/><path d="M0 112L81 79 132 102 197 49 269 101 331 73 400 98V225H0Z" fill="${mid}"/><path d="M0 145L120 113 202 142 316 112 400 142V225H0Z" fill="${dark}"/><path d="M170 225L211 149 229 149 280 225Z" fill="${light}" opacity=".65"/><rect x="211" y="136" width="6" height="22" rx="3" fill="${bg}"/><circle cx="214" cy="131" r="5" fill="${bg}"/>`;break;
    case 'Wide':
      art=`<path d="M0 0H400V225H0Z" fill="${dark}"/><path d="M0 0L138 38 138 190 0 225Z M400 0L262 38 262 190 400 225Z" fill="${bg}"/><path d="M138 38H262V190H138Z" fill="${mid}"/><path d="M170 61H230V190H170Z" fill="${light}"/><path d="M0 225L170 190H230L400 225Z" fill="${light}" opacity=".34"/><rect x="195" y="127" width="10" height="45" rx="3" fill="${bg}"/><circle cx="200" cy="116" r="11" fill="${bg}"/>`;break;
    case 'Close-up':
      art=`<circle cx="278" cy="105" r="135" fill="${dark}"/><path d="M40 225Q18 120 108 45T236 109Q256 154 229 225Z" fill="${mid}"/><circle cx="153" cy="87" r="45" fill="${light}"/><path d="M153 50Q211 112 150 126Q99 112 112 67Z" fill="${dark}"/><path d="M111 130L182 139 211 225H80Z" fill="${light}" opacity=".84"/><path d="M244 21L382 208" stroke="${light}" stroke-width="3" opacity=".35"/>`;break;
    case 'Detail':
      art=`<path d="M0 0H400L0 225Z" fill="${dark}"/><circle cx="200" cy="112" r="73" fill="${mid}"/><circle cx="200" cy="112" r="50" fill="none" stroke="${light}" stroke-width="9"/><circle cx="200" cy="112" r="18" fill="${light}"/><path d="M200 26V198M114 112H286" stroke="${bg}" stroke-width="2" opacity=".8"/><path d="M0 196L400 28" stroke="${light}" stroke-width="2" opacity=".4"/>`;break;
    case 'Tracking':
      art=`<circle cx="325" cy="55" r="32" fill="${light}"/><path d="M0 82Q100 36 189 90T400 85V225H0Z" fill="${mid}"/><path d="M0 147L113 133 215 146 339 112 400 134V225H0Z" fill="${dark}"/><path d="M0 196L240 156 400 173V225H0Z" fill="${light}" opacity=".5"/><path d="M66 143l24-16 18 30-21 39m4-35-24 40" stroke="${bg}" stroke-width="11" stroke-linecap="round"/><circle cx="81" cy="115" r="10" fill="${bg}"/><path d="M10 95H153 M28 108H126" stroke="${light}" stroke-width="3" stroke-linecap="round" opacity=".55"/>`;break;
    default:
      art=`<rect x="27" y="28" width="346" height="168" fill="${dark}"/><path d="M27 28L156 77V147L27 196Z" fill="${mid}"/><path d="M373 28L244 77V147L373 196Z" fill="${mid}"/><circle cx="200" cy="75" r="30" fill="${light}"/><path d="M137 225L154 151Q200 109 246 151L262 225Z" fill="${light}"/>`;
  }
  return `<svg viewBox="0 0 400 225" xmlns="http://www.w3.org/2000/svg" role="presentation" focusable="false"><rect width="400" height="225" fill="${bg}"/>${art}<rect x="5" y="5" width="390" height="215" fill="none" stroke="#ffffff" opacity=".07"/><path d="M0 1H400M0 224H400" stroke="#000" opacity=".3"/></svg>`;
}
function renderSequence(){
 const nodes=timeline(state.scenes).map((s,i)=>{
   const card=make('article','shot-card'+(s.id===selected?' selected':''));
   card.dataset.id=s.id; card.draggable=true;
   const top=make('div','shot-top');top.append(make('span','','FRAME '+String(i+1).padStart(2,'0')),make('span','drag','⠿'));
   const b=make('button','frame');b.type='button';b.setAttribute('aria-label','Select shot '+(i+1)+': '+s.title);b.setAttribute('aria-pressed',String(s.id===selected));
   b.innerHTML=frameSVG(s);const corners=make('span','frame-corners');corners.setAttribute('aria-hidden','true');const no=make('span','film-no',clipTime(s.start));no.setAttribute('aria-hidden','true');b.append(corners,no);
   b.addEventListener('click',()=>select(s.id,'card'));
   const info=make('div','shot-info'), label=make('div');
   label.append(make('div','shot-name',s.title),make('div','tiny-meta',s.shot.toUpperCase()+' • '+clipTime(s.start)+'–'+clipTime(s.end)));
   info.append(label,make('span','chip',s.duration+'s'));
   const notes=make('p','print-notes',s.notes||'No direction notes.');
   card.append(top,b,info,notes);
   card.addEventListener('dragstart',e=>{dragged=s.id;e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',s.id)});
   card.addEventListener('dragover',e=>{if(dragged){e.preventDefault();card.classList.add('dragover')}});
   card.addEventListener('dragleave',()=>card.classList.remove('dragover'));
   card.addEventListener('dragend',()=>{dragged=null;document.querySelectorAll('.dragover').forEach(n=>n.classList.remove('dragover'))});
   card.addEventListener('drop',e=>{e.preventDefault();if(dragged){state.scenes=moveScene(state.scenes,dragged,i);selected=dragged;dragged=null;refresh();toast('Shot reordered')}});
   return card;
 });
 $('cards').replaceChildren(...nodes);
 $('empty').hidden=state.scenes.length!==0;
 $('play').disabled=!state.scenes.length;
 const dur=totalDuration(state.scenes);$('scene-count').textContent=String(state.scenes.length).padStart(2,'0');$('runtime').textContent=clipTime(dur);$('total-label').textContent=clipTime(dur)+' TOTAL';$('end').textContent=clipTime(dur);
 const times=timeline(state.scenes).map((s,i)=>{const b=make('button','time-block');b.type='button';b.dataset.id=s.id;b.style.flexGrow=String(s.duration);b.style.flexBasis='0';const p=palettes[s.mood];b.style.background='linear-gradient(130deg,'+p[3]+','+p[0]+')';b.setAttribute('aria-pressed',String(s.id===selected));b.setAttribute('aria-label','Shot '+(i+1)+' '+s.title+', '+s.duration+' seconds');b.append(make('span','tn',String(i+1).padStart(2,'0')+' '+s.title),make('span','tt',clipTime(s.start)+' · '+s.duration+'s'));b.addEventListener('click',()=>select(s.id,'timeline'));return b});$('timeline').replaceChildren(...times);
}
function renderInspector(){
 const s=getSelected(),i=state.scenes.indexOf(s);
 $('editor-controls').hidden=!s;$('no-selection').hidden=!!s;
 $('shot-number').textContent=s?String(i+1).padStart(2,'0'):'—';
 $('duplicate').disabled=!s||state.scenes.length>=80;$('add').disabled=state.scenes.length>=80;
 if(!s)return;
 $('shot-title').value=s.title;$('shot-kind').value=s.shot;$('shot-duration').value=String(s.duration);$('shot-notes').value=s.notes;
 $('preview').innerHTML=frameSVG(s);
 for(const b of $('swatches').children)b.setAttribute('aria-pressed',String(b.dataset.mood===s.mood));
 $('move-left').disabled=i===0;$('move-right').disabled=i===state.scenes.length-1;
}
function select(ident,source){selected=ident;renderSequence();renderInspector();const target=source==='card'?[...$('cards').children].find(e=>e.dataset.id===ident)?.querySelector('button'):[...$('timeline').children].find(e=>e.dataset.id===ident);target?.focus({preventScroll:true});
 if(globalThis.matchMedia?.('(max-width: 690px)').matches){
   $('shot-title').focus({preventScroll:true});
   $('inspector-title').scrollIntoView({block:'start'});
 }}
function refresh(){save();renderSequence();renderInspector()}
function edit(field,v){const s=getSelected();if(!s)return;const updated=normalizeScene({...s,[field]:v});Object.assign(s,updated);save();renderSequence();$('preview').innerHTML=frameSVG(s);if(field==='mood')renderInspector()}
for(const val of TYPES){const o=make('option','',val);o.value=val;$('shot-kind').append(o)}
for(const val of MOODS){const b=make('button');b.type='button';b.dataset.mood=val;b.style.background=palettes[val][1];b.title=val+' palette';b.setAttribute('aria-label',val+' palette');b.addEventListener('click',()=>edit('mood',val));$('swatches').append(b)}
$('project-title').value=state.title;
$('project-title').addEventListener('input',e=>{state.title=e.target.value.slice(0,80).trim()||'Untitled storyboard';save()});
$('project-title').addEventListener('blur',()=>{$('project-title').value=state.title});
$('shot-title').addEventListener('input',e=>edit('title',e.target.value));
$('shot-title').addEventListener('blur',()=>{const s=getSelected();if(s)$('shot-title').value=s.title});
$('shot-kind').addEventListener('change',e=>edit('shot',e.target.value));
$('shot-duration').addEventListener('input',e=>{if(e.target.value!=='')edit('duration',e.target.value)});
$('shot-duration').addEventListener('blur',()=>{const s=getSelected();if(s)$('shot-duration').value=String(s.duration)});
$('shot-notes').addEventListener('input',e=>edit('notes',e.target.value));
$('add').addEventListener('click',()=>{if(state.scenes.length>=80)return;const s=normalizeScene({id:id(),title:'New shot',shot:'Medium',duration:5,mood:MOODS[state.scenes.length%MOODS.length],notes:''});state.scenes.push(s);selected=s.id;refresh();$('shot-title').focus();$('shot-title').select();toast('New shot added')});
$('duplicate').addEventListener('click',()=>{if(!selected||state.scenes.length>=80)return;const newId=id();state.scenes=duplicateScene(state.scenes,selected,newId);selected=newId;refresh();if($('duplicate').disabled)$('shot-title').focus();toast('Shot duplicated')});
$('delete').addEventListener('click',()=>{if(!selected)return;const i=state.scenes.findIndex(s=>s.id===selected);if(!confirm('Remove this shot from the storyboard?'))return;state.scenes.splice(i,1);selected=state.scenes[Math.min(i,state.scenes.length-1)]?.id??null;refresh();if(!selected)$('add').focus();toast('Shot removed')});
for(const [key,dir] of [['move-left',-1],['move-right',1]])$(key).addEventListener('click',()=>{let i=state.scenes.findIndex(s=>s.id===selected);state.scenes=moveScene(state.scenes,selected,i+dir);refresh();if($(key).disabled)$(dir<0?'move-right':'move-left').focus();toast('Shot reordered')});
$('export').addEventListener('click',()=>{const data=copy(state);data.totalSeconds=totalDuration(state.scenes);data.scenes=timeline(data.scenes);const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));const a=make('a');a.href=url;a.download='filmstrip-storyboard.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);toast('Storyboard exported')});
// A silent animatic follows elapsed time, even when a background tab skips frames.
const player=$('player'),scrub=$('scrub');
let cuts=[],length=0,position=0,current=-1,playing=false,origin=0,request;
function drawFrame(){
 const i=shotAt(cuts,position);
 if (i<0) return;
 const cut=cuts[i];
 if(i!==current){
   current=i;
   $('current-cut').textContent=(i+1)+' / '+cuts.length+' · '+cut.title;
   $('projection').innerHTML=frameSVG(cut);
   $('previous-cut').disabled=i===0;
   $('next-cut').disabled=i===cuts.length-1;
 }
 $('projection').style.setProperty('--phase',String((position-cut.start)/cut.duration));
 const time=clipTime(Math.floor(position))+' / '+clipTime(length);
 if($('position').textContent!==time){
   $('position').textContent=time;
   scrub.setAttribute('aria-valuetext',time);
 }
 scrub.value=position;
 const action=playing?'Pause':position>=length?'Replay':'Play';
 if($('pause-player').textContent!==action)$('pause-player').textContent=action;
}
function advance(now){
 if(!playing)return;
 position=Math.min(length,Math.max(0,(now-origin)/1000));
 if(position===length)playing=false;
 drawFrame();
 if(playing)request=requestAnimationFrame(advance);
}
function seek(value,run=playing){
 cancelAnimationFrame(request);
 position=Math.min(length,Math.max(0,value));
 playing=run&&position<length;
 origin=performance.now()-position*1000;
 drawFrame();
 if(playing)request=requestAnimationFrame(advance);
}
function stopPlayer(){playing=false;cancelAnimationFrame(request)}
$('play').addEventListener('click',()=>{
 if(!state.scenes.length)return;
 cuts=timeline(state.scenes);length=cuts.at(-1).end;current=-1;
 $('player-title').textContent=state.title;
 scrub.max=length;
 player.showModal();
 seek(0,true);
});
$('pause-player').addEventListener('click',()=>seek(position===length?0:position,!playing));
$('previous-cut').addEventListener('click',()=>seek(cuts[Math.max(0,current-1)].start));
$('next-cut').addEventListener('click',()=>seek(cuts[Math.min(cuts.length-1,current+1)].start));
scrub.addEventListener('input',()=>seek(Number(scrub.value),false));
$('close-player').addEventListener('click',()=>{stopPlayer();player.close()});
player.addEventListener('close',stopPlayer);
$('edit-cut').addEventListener('click',()=>{
 stopPlayer();player.close();
 selected=cuts[current].id;renderSequence();renderInspector();$('shot-title').focus();
});
$('print').addEventListener('click',()=>window.print());
refresh();
