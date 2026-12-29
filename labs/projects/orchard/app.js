'use strict';
const M=OrchardModel;
const STORE='orchard-journal-v1';
const $=(id)=>document.getElementById(id);
let state, persistent=true;
try{state=M.load(localStorage.getItem(STORE))}catch{state=M.seed();persistent=false}
let view='garden',filter='all',sort='care',query='';
let selected=M.today(),month=selected.slice(0,7),timer;
const button=(text,cls,fn)=>{const el=document.createElement('button');el.textContent=text;el.className=cls;el.addEventListener('click',fn);return el};
const make=(name,cls='',str='')=>{const el=document.createElement(name);el.className=cls;el.textContent=str;return el};
const toast=(s)=>{clearTimeout(timer);$('toast').textContent=s;$('toast').classList.add('show');timer=setTimeout(()=>$('toast').classList.remove('show'),3300)};
function persist(){try{localStorage.setItem(STORE,JSON.stringify(state));return true}catch{persistent=false;return false}}
function focusKey(key,fallback){const el=key&&Array.from(document.querySelectorAll('[data-focus-key]')).find(node=>node.dataset.focusKey===key&&!node.disabled&&node.getClientRects().length);(el||fallback)?.focus()}
function saveAndTell(message,key,fallback){const ok=persist();render();if(key||fallback)focusKey(key,fallback);toast(message+(ok?'':' — saved for this session only.'))}
const bg={monstera:'#dce9d0',rubber:'#ecdfcd',pothos:'#e6e7c9',snake:'#d6e6dd',other:'#e9d4c4'};
const art={
monstera:'<g stroke="#365e46" stroke-width="2.1" fill="none"><path d="M119 147V31m0 90q-35-38-67-38m67 27q29-38 67-44m-67 12Q92 50 68 41"/></g><g fill="#66875a" stroke="#3b654b" stroke-width="1.4"><path d="M119 87C74 84 60 45 48 17q46-9 71 70Z"/><path d="M118 123Q40 124 32 72q49-19 86 51Z"/><path d="M122 110q12-63 78-53-3 50-78 53Z"/><path d="M118 67Q92 27 124 7q33 30-6 60Z"/></g><g stroke="#d1ddab" stroke-width="1.3" fill="none"><path d="M50 20l65 64m-81-8 80 44m83-59-72 46m0-96-5 55"/><path d="M67 40l13-4m-3 17-11 5m28 4 10-4M63 89l10-9m12 23 8-13m77-8 3-15m-11 26 12 3"/></g>',
rubber:'<g fill="none" stroke="#5c6340" stroke-width="2.5"><path d="M120 150V20m0 86q-19-13-58-17m58-14q26-17 61-21m-61-7q-23-18-40-23m40 94 54-8"/></g><g fill="#617e54" stroke="#365743" stroke-width="1.5"><ellipse cx="80" cy="29" rx="36" ry="15" transform="rotate(34 80 29)"/><ellipse cx="172" cy="50" rx="40" ry="19" transform="rotate(-25 172 50)"/><ellipse cx="69" cy="85" rx="41" ry="17" transform="rotate(18 69 85)"/><ellipse cx="166" cy="107" rx="42" ry="15" transform="rotate(-18 166 107)"/><ellipse cx="120" cy="24" rx="18" ry="34" transform="rotate(12 120 24)"/></g><g stroke="#b7cb91" fill="none" stroke-width="1.1"><path d="M52 9l55 39m30 14 67-27m-175 39 78 20m21 26 75-26M124-4l-8 56"/></g>',
pothos:'<g stroke="#66845b" stroke-width="2.4" stroke-linecap="round" fill="none"><path d="M120 143Q114 60 64 40q-19 29-26 76m82-12q42-79 88-61 4 36-11 88M118 82q-13-38 8-71"/></g><g fill="#8aa45f" stroke="#50744b" stroke-width="1.4"><path d="M65 44C6 18 24 93 65 44Z"/><path d="M46 80C-1 56 10 119 46 80Z"/><path d="M39 116C-1 95 12 152 39 116Z"/><path d="M83 66c-17-50 45-15 0 0Z"/><path d="M128 38c-47-32 20-64 0 0Z"/><path d="M155 73c-12-55 58-23 0 0Z"/><path d="M192 44c26-41 58 24 0 0Z"/><path d="M202 78c53-25 38 45 0 0Z"/><path d="M196 126c48-20 26 43 0 0Z"/></g><g fill="none" stroke="#c9d89b"><path d="M30 35l35 9M12 79l34 1m92-69-10 27m27 35 25-32m17 85 28-10"/></g>',
snake:'<g fill="#6a8d69" stroke="#4d7950" stroke-width="2"><path d="M112 146C80 103 86 51 102 1q37 43 17 145Z"/><path d="M125 146c-13-68 9-107 28-130 23 61-1 106-28 130Z"/><path d="M105 146C62 130 35 86 42 41q47 16 77 105Z"/><path d="M134 146q11-70 58-101 1 64-49 101Z"/><path d="M119 145q-12-81 7-140 22 65 4 140Z"/></g><g stroke="#d6df9c" stroke-width="4" stroke-linecap="round" opacity=".85" fill="none"><path d="M102 6q-21 68 13 133m38-117q7 72-25 116M44 46q-2 52 59 91m85-86q-9 61-49 87M127 10l-4 126"/></g>',
other:'<g stroke="#365e46" stroke-width="2" fill="none"><path d="M120 145V38m0 92-49-35m49 6 57-40m-57 22-39-46"/></g><g fill="#78985f" stroke="#476548"><ellipse cx="74" cy="39" rx="33" ry="15" transform="rotate(45 74 39)"/><ellipse cx="170" cy="61" rx="39" ry="19" transform="rotate(-35 170 61)"/><ellipse cx="68" cy="96" rx="40" ry="17" transform="rotate(22 68 96)"/><ellipse cx="120" cy="31" rx="17" ry="30"/></g>'
};
function plantArt(type){return '<svg viewBox="0 0 240 200" aria-hidden="true"><ellipse cx="120" cy="100" rx="77" ry="77" fill="#ffffff" opacity=".25"/><g stroke="#829a77" stroke-width=".6" stroke-dasharray="3 4" opacity=".6"><path d="M25 43h22m-11-11v22m163 72h26m-13-13v26"/><circle cx="199" cy="37" r="10" fill="none"/></g><ellipse cx="120" cy="185" rx="63" ry="5" fill="#526449" opacity=".2"/><g transform="translate(0 6) scale(1 .94)">'+art[type]+'</g><path d="M84 143h72l-8 39H92z" fill="#c78064" stroke="#9e604c" stroke-width="1.5"/><path d="M79 138h82v12H79z" fill="#e2a68a" stroke="#9e604c" stroke-width="1.5"/><path d="M97 152l5 27m8-27 3 27m13-27-1 27m13-27-4 27" stroke="#b86e55" stroke-width="1" fill="none"/></svg>'}
function handleWater(id){const p=state.plants.find(p=>p.id===id);if(p&&M.water(state,id))saveAndTell(p.name+' watered. Next care '+M.dateText(M.next(p))+'. Undo in the journal.',view==='garden'?'edit:'+id:'day:'+selected,view==='garden'?$('search'):$('month-today'))}
function undoButton(entry){
  const undo=button('Undo','undo-water',()=>{
    if(!M.undoWater(state,entry)){render();toast('That watering can no longer be undone.');return}
    saveAndTell('Restored the previous schedule for '+entry.name+'.','edit:'+entry.plantId,document.querySelector('.nav.active'));
  });
  undo.setAttribute('aria-label','Undo watering '+entry.name);
  return undo;
}
function plantCard(p){
const due=M.isDue(p),left=M.remaining(p),watered=p.lastWatered===M.today();
const card=make('article','plant-card');
const artwork=make('div','plant-art');artwork.style.background=bg[p.type]; artwork.innerHTML=plantArt(p.type);
artwork.append(make('span','tag'+(due?' due':''),due?'●  Needs water':'●  On track'));
const edit=button('✎','edit-btn',()=>openEditor(p));edit.setAttribute('aria-label','Edit '+p.name);edit.dataset.focusKey='edit:'+p.id;artwork.append(edit);
const body=make('div','plant-body'),detail=make('div','plant-detail');
detail.append(make('h3','',p.name),make('p','',M.TYPES[p.type]+' · '+p.location));
const care=make('div','plant-care');care.append(make('span','','Next watering'),make('strong','',left<0?Math.abs(left)+'d overdue':left===0?'Today':M.dateText(M.next(p))+' · '+left+'d'));
const wb=button(watered?'✓ Watered today':'◒  Mark watered','water-btn'+(watered?' watered':''),()=>handleWater(p.id));wb.setAttribute('aria-label',(watered?'Watered today: ':'Mark watered: ')+p.name);wb.disabled=watered;
body.append(detail,care,wb);
if(watered){
  const entry=state.journal.find(j=>j.plantId===p.id);
  if(entry&&M.canUndoWater(state,entry))body.append(undoButton(entry));
}card.append(artwork,body);return card;
}
function renderGarden(){
let plants=M.filtered(state,filter,query,sort);let all=state.plants.length,due=state.plants.filter(p=>M.isDue(p)).length;
const watered=state.plants.filter(p=>p.lastWatered===M.today()).length;
$('care-summary').textContent=all?due?(due===1?'One plant needs water.':due+' plants need water.')+(watered?' '+watered+' watered today.':''):'All caught up for today.':'Add a plant to start your care schedule.';
$('view-due').textContent=due?"See today's care":all?'Open care calendar':'Add a plant';
$('stat-plants').textContent=all;$('stat-due').textContent=due;$('stat-happy').textContent=all-due;$('nav-count').textContent=all;$('garden-count').textContent='('+plants.length+')';
document.querySelectorAll('[data-filter]').forEach(b=>{const on=b.dataset.filter===filter;b.classList.toggle('selected',on);b.setAttribute('aria-pressed',String(on))});
$('plant-grid').replaceChildren(...plants.map(plantCard));
if(!plants.length){const empty=make('div','empty');empty.append(make('h3','',all?'Nothing to tend here.':'Your garden is waiting.'),make('p','',all?'Try another filter or search.':'Add your first plant to start a care journal.'));empty.append(button(all?'Show all plants':'Add your first plant','primary',all?()=>{query='';$('search').value='';setFilter('all')}:()=>openEditor()));$('plant-grid').append(empty)}
}
function renderCalendar(){
const [year,mo]=month.split('-').map(Number),start=month+'-01';
const count=new Date(Date.UTC(year,mo,0)).getUTCDate(),end=month+'-'+String(count).padStart(2,'0');
$('month-label').textContent=new Intl.DateTimeFormat('en',{month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(start+'T00:00:00Z'));
const map={};for(const p of state.plants)for(const day of M.calendarDates(p,start,end))(map[day]??=[]).push(p);
const grid=$('calendar-grid');grid.replaceChildren(...['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(d=>make('div','calendar-weekday',d)));
const startWeek=(new Date(start+'T00:00:00Z').getUTCDay()+6)%7;
for(let j=0;j<startWeek;j++)grid.append(make('div','day empty-day'));
for(let i=1;i<=count;i++){const date=month+'-'+String(i).padStart(2,'0'),n=(map[date]||[]).length;const b=button(String(i),'day'+(date===M.today()?' today':'')+(date===selected?' selected-day':''),()=>{selected=date;renderCalendar();focusKey('day:'+date,$('month-today'))});b.dataset.focusKey='day:'+date;b.setAttribute('aria-label',M.dateText(date)+(n?', '+n+' scheduled':'')+(date===M.today()?', today':''));b.setAttribute('aria-pressed',String(date===selected));if(n)b.append(make('span','',String(n)));grid.append(b)}
const detail=$('calendar-detail');detail.replaceChildren(make('h3','',M.dateText(selected)+' care plan'));
const list=map[selected]||[];if(!list.length)detail.append(make('p','','No watering scheduled. Enjoy a slower day.'));
for(const p of list){const row=make('div','journal-row');row.append(make('span','journal-icon','◒'),make('strong','',p.name),make('small','',p.location));if(selected===M.today()&&M.isDue(p))row.append(button('Mark watered','water-btn',()=>handleWater(p.id)));detail.append(row)}
}
function renderJournal(){const box=$('journal-list');box.replaceChildren();if(!state.journal.length){box.append(make('div','empty','Your watering notes will appear here when you mark a plant watered.'));return}for(const j of state.journal){const row=make('div','journal-row');row.append(make('span','journal-icon','✓'),make('strong','',j.name+' watered'),make('small','',M.dateText(j.date)));if(M.canUndoWater(state,j))row.append(undoButton(j));box.append(row)}}
function render(){renderGarden();renderCalendar();renderJournal();if(!persistent)$('storage-state').textContent='Local storage unavailable. Your changes may not persist.'}
function setView(value){view=value;document.querySelector('.hero').classList.toggle('hidden',view!=='garden');document.querySelectorAll('.nav').forEach(b=>{const active=b.dataset.view===view;b.classList.toggle('active',active);if(active)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});document.querySelectorAll('.view').forEach(s=>s.classList.toggle('hidden',s.id!=='view-'+view));$('crumb').lastElementChild.textContent={garden:'MY GARDEN',calendar:'CARE CALENDAR',journal:'WATERING JOURNAL'}[value];render()}
function setFilter(value){filter=value;setView('garden')}
function shiftMonth(diff){const [y,m]=month.split('-').map(Number),d=new Date(Date.UTC(y,m-1+diff,1));month=d.toISOString().slice(0,7);selected=month+'-01';renderCalendar()}
const dialog=$('plant-dialog'),form=$('plant-form');
function openEditor(p=null){form.reset();$('form-error').textContent='';$('dialog-title').textContent=p?'Edit plant':'Add a plant';for(const k of ['id','name','type','location','interval','lastWatered'])form.elements[k].value=p?p[k]:({id:'',name:'',type:'monstera',location:'',interval:7,lastWatered:M.today()})[k];form.elements.lastWatered.max=M.today();$('delete-plant').classList.toggle('hidden',!p);dialog.showModal();form.elements.name.focus()}
form.addEventListener('submit',e=>{e.preventDefault();try{const p=M.savePlant(state,Object.fromEntries(new FormData(form)));dialog.close();saveAndTell('Plant saved.',view==='garden'?'edit:'+p.id:null,$('new-plant'))}catch(err){$('form-error').textContent=err.message}});
$('delete-plant').addEventListener('click',()=>{const id=form.elements.id.value;const name=form.elements.name.value;if(!id)return;if(!confirm('Remove '+name+' from your garden? Watering notes will remain.'))return;M.remove(state,id);dialog.close();saveAndTell('Plant removed.',null,$('new-plant'))});
$('close-dialog').addEventListener('click',()=>dialog.close());
$('new-plant').addEventListener('click',()=>openEditor());
$('view-due').addEventListener('click',()=>{
if(!state.plants.length){openEditor();return;}
if(!state.plants.some(p=>M.isDue(p))){
  selected=M.today();month=selected.slice(0,7);setView('calendar');$('month-today').focus();return;
}
query='';$('search').value='';setFilter('due');$('garden-title').tabIndex=-1;$('garden-title').focus({preventScroll:true});$('garden-title').scrollIntoView({block:'start'})});
$('search').addEventListener('input',e=>{query=e.target.value;renderGarden()});
$('sort').addEventListener('change',e=>{sort=e.target.value;renderGarden()});
document.querySelectorAll('[data-filter]').forEach(b=>b.addEventListener('click',()=>setFilter(b.dataset.filter)));
document.querySelectorAll('.nav').forEach(b=>b.addEventListener('click',()=>setView(b.dataset.view)));
$('prev-month').addEventListener('click',()=>shiftMonth(-1));$('next-month').addEventListener('click',()=>shiftMonth(1));$('month-today').addEventListener('click',()=>{selected=M.today();month=selected.slice(0,7);renderCalendar()});
$('today-label').textContent=new Intl.DateTimeFormat('en',{weekday:'long',month:'long',day:'numeric'}).format(new Date());
setView('garden');
