import {DAYS,overlaps,initialState,restore,summary,select,move,formatDuration,csv,validActivity} from './model.mjs';
const $=s=>document.querySelector(s), storageKey='waypoint-trip-v1';
const overview = document.querySelector('.overview');
if (overview && globalThis.matchMedia?.('(max-width: 680px)').matches) overview.open = false;
let state;try{state=restore(localStorage.getItem(storageKey))}catch{state=initialState()}let editId=null,origin=null,timer;
function save(){try{localStorage.setItem(storageKey,JSON.stringify(state))}catch{status('Could not save locally. Changes remain open in this tab.')}}
function status(msg){$('#status').textContent=msg;clearTimeout(timer);timer=setTimeout(()=>$('#status').textContent='',3000)}
function node(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e}
const money=n=>n.toLocaleString('en-US',{minimumFractionDigits:0,maximumFractionDigits:2});
function icon(symbol,label,fn,disabled=false,cls=''){const b=node('button','icon-button '+cls,symbol);b.type='button';b.title=label;b.setAttribute('aria-label',label);b.addEventListener('click',fn);b.disabled=disabled;return b}
function render(){let day=DAYS.find(x=>x.id===state.day);$('#days').replaceChildren(...DAYS.map(d=>{let b=node('button','day-button');b.type='button';b.dataset.day=d.id;b.setAttribute('aria-current',String(d.id===day.id));b.append(node('span','eyebrow',d.label),node('b','',d.title),node('small','',d.date),node('span','day-arrow','→'));b.addEventListener('click',()=>{state.day=d.id;save();render();[...$('#days').children].find(x=>x.dataset.day===d.id)?.focus()});return b}));const all=summary(state.activities),items=state.activities.filter(a=>a.day===day.id),total=summary(items);$('#trip-cost').textContent=money(all.cost);$('#trip-count').textContent=all.count;$('#trip-time').textContent=formatDuration(all.minutes);$('#day-label').textContent=day.label+' / '+day.date;$('#itinerary-heading').textContent=day.title;$('#day-description').textContent=day.subtitle;$('#day-count').textContent=total.count;$('#day-time').textContent=formatDuration(total.minutes);$('#day-cost').textContent=money(total.cost);renderActivities()}
function renderActivities(){
const conflicts = overlaps(state.activities);
const count = state.activities.filter(x=>x.day===state.day && conflicts.has(x.id)).length;
$('#conflicts').hidden = !count;
$('#conflicts').textContent = count ? count + (count===1 ? ' activity today overlaps' : ' activities today overlap') + ' another visit. Edit the start time or duration to make room.' : '';
$('#clear').hidden = !$('#query').value && $('#cost').value==='all' && $('#time').value==='all';
const all=state.activities.filter(x=>x.day===state.day), visible=select(state.activities,{day:state.day,query:$('#query').value,cost:$('#cost').value,time:$('#time').value});$('#result').textContent=`${visible.length} of ${all.length} activities · ${money(summary(visible).cost)} credits shown`;$('#empty').hidden=visible.length!==0;
$('#activities').replaceChildren(...visible.map(a=>{const idx=visible.findIndex(x=>x.id===a.id),li=node('li','activity'),schedule=node('div','schedule');schedule.append(node('strong','',a.start),node('small','',formatDuration(a.duration)));const detail=node('div','detail');detail.append(node('span','chip '+a.kind,a.kind),node('h3','',a.name),node('span','',a.place||'Location to be decided'));if(a.note)detail.append(node('p','',a.note));if(conflicts.has(a.id))detail.append(node('strong','overlap','Time overlap'));const actions=node('div','activity-actions'),row=node('div','action-row'),price=node('strong','price',a.cost===0?'Free':money(a.cost)+' cr.');const buttons=[icon('↑','Move '+a.name+' up',()=>shift(a.id,-1,visible.map(x=>x.id)),idx===0),icon('↓','Move '+a.name+' down',()=>shift(a.id,1,visible.map(x=>x.id)),idx===visible.length-1),icon('✎','Edit '+a.name,()=>openEditor(a)),icon('×','Remove '+a.name,()=>{if(confirm('Remove this activity?')){state.activities=state.activities.filter(x=>x.id!==a.id);save();render();focusActivity(visible[idx+1]?.id??visible[idx-1]?.id,'remove');status('Activity removed')}} ,false,'remove')];buttons.forEach((b,i)=>{b.dataset.activityId=a.id;b.dataset.action=['up','down','edit','remove'][i]});row.append(...buttons);actions.append(price,row);li.append(schedule,detail,actions);return li}))}
function focusActivity(id,action){const matches=[...document.querySelectorAll('.icon-button')].filter(b=>b.dataset.activityId===id);(matches.find(b=>b.dataset.action===action&&!b.disabled)||matches.find(b=>b.dataset.action==='edit')||$('#add')).focus()}
function shift(id,delta,visibleIds){const previous=state.activities;state.activities=move(previous,id,delta,visibleIds);if(previous!==state.activities){save();renderActivities();status('Agenda order updated');focusActivity(id,delta===-1?'up':'down')}}
const editor=$('#editor'),form=$('#activity-form');
function openEditor(a=null){origin=document.activeElement;$('#dialog-error').textContent='';editId=a?.id??null;$('#dialog-heading').textContent=a?'Edit activity':'Add an activity';form.elements.name.value=a?.name??'';form.elements.start.value=a?.start??'09:00';form.elements.duration.value=String(a?.duration??60);form.elements.cost.value=String(a?.cost??0);form.elements.kind.value=a?.kind??'Walk';form.elements.place.value=a?.place??'';form.elements.note.value=a?.note??'';editor.showModal();form.elements.name.focus()}
function closeEditor(){editor.close();origin?.focus()}
$('#add').addEventListener('click',()=>openEditor());$('#cancel').addEventListener('click',closeEditor);$('#close').addEventListener('click',closeEditor);
form.addEventListener('submit',e=>{e.preventDefault();const data=new FormData(form),a={id:editId??(globalThis.crypto?.randomUUID?.()??'activity-'+Date.now()+'-'+Math.random().toString(36).slice(2)),day:state.day,name:String(data.get('name')).trim(),start:String(data.get('start')),duration:Number(data.get('duration')),cost:Number(data.get('cost')),kind:String(data.get('kind')),place:String(data.get('place')).trim(),note:String(data.get('note')).trim()};if(!validActivity(a)){$('#dialog-error').textContent='Enter a valid activity name, time, duration and cost.';return}if(editId)state.activities=state.activities.map(x=>x.id===editId?a:x);else if(state.activities.length<400)state.activities=[...state.activities,a];else{$('#dialog-error').textContent='Maximum 400 activities. Remove activities before adding more.';return}save();closeEditor();render();
const shown=[...document.querySelectorAll('.icon-button')].some(b=>b.dataset.activityId===a.id);
if(!shown)$('#clear').focus();
else if(editId)focusActivity(editId,'edit');
else $('#add').focus();
status((editId?'Activity updated':'Activity added')+(shown?'':'. Clear filters to see it.'))});
for(const id of ['query','cost','time'])document.getElementById(id).addEventListener(id==='query'?'input':'change',renderActivities);
$('#clear').addEventListener('click',()=>{
  $('#query').value=''; $('#cost').value='all'; $('#time').value='all';
  renderActivities(); $('#query').focus();
});
$('#reset').addEventListener('click',()=>{if(confirm('Reset to the fictional sample itinerary? All current edits will be replaced.')){state=initialState();$('#query').value='';$('#cost').value='all';$('#time').value='all';save();render();status('Sample trip restored')}});
$('#print').addEventListener('click',()=>window.print());
$('#export').addEventListener('click',()=>{const blob=new Blob([csv(state.activities)],{type:'text/csv;charset=utf-8'});const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='waypoint-itinerary.csv';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);status('Itinerary CSV created')});
render();
