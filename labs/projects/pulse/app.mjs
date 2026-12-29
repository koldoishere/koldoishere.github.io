import{MAX_GUESTS,seed,parseGuests,counts,filterGuests,upsert,remove,exportCSV,sessionsFor,STATUS}from './model.mjs';
const key='pulse-fictional-guests-v1';let rows;try{rows=parseGuests(localStorage.getItem(key))}catch{rows=seed()}
let removed=null;
let filter='All',day=0,editing=null,editorOpener=null,toastTimer;const editButtons=new Map();
const $=id=>document.getElementById(id);
const el=(tag,cls,text)=>{const x=document.createElement(tag);if(cls)x.className=cls;if(text!=null)x.textContent=text;return x};
function notify(text){$('toast').textContent=text;$('toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,3500)}
function save(){try{localStorage.setItem(key,JSON.stringify(rows));return true}catch{notify('Saved for this session only; local storage unavailable.');return false}}
const colors={Confirmed:'#526e34',Waiting:'#e7b95e',Declined:'#e9947c'};
function render(){
 const c=counts(rows);$('total').textContent=c.total;$('confirmed').textContent=c.Confirmed;$('waiting').textContent=c.Waiting;$('rate').textContent=c.confirmedRate+'%';$('rate-meter').setAttribute('aria-valuenow',c.confirmedRate);$('fill').style.width=c.confirmedRate+'%';$('chart-total').textContent=c.total;
 let start=0;const parts=STATUS.map(s=>{const end=start+(c.total?c[s]/c.total*100:0),str=colors[s]+' '+start+'% '+end+'%';start=end;return str});$('donut').style.background=c.total?'conic-gradient('+parts.join(',')+')':'#dcded1';
 $('legend').replaceChildren(...STATUS.map(s=>{const r=el('div','legend-row');const sw=el('span','legend-mark');sw.style.backgroundColor=colors[s];sw.setAttribute('aria-hidden','true');r.append(sw,el('span','',s),el('strong','',c[s]));return r}));
 $('undo-delete').hidden=!removed;
 $('undo-delete').disabled=rows.length>=MAX_GUESTS;
 const visible=filterGuests(rows,{query:$('query').value,status:filter,sort:$('sort').value});
 editButtons.clear();$('guest-list').replaceChildren(...visible.map(r=>{const tr=el('tr');const a=el('td','',r.name),b=el('td','',r.role),d=el('td');d.append(el('span','status '+r.status.toLowerCase(),r.status));const e=el('td'),edit=el('button','edit','Edit');edit.type='button';edit.setAttribute('aria-label','Edit '+r.name);editButtons.set(r.id,edit);edit.addEventListener('click',()=>openGuest(r,edit));e.append(edit);tr.append(a,b,d,e);return tr}));
 $('guest-summary').textContent=visible.length+' of '+rows.length+' fictional guests';$('guest-empty').hidden=visible.length>0;
}
function clearError(){$('guest-error').hidden=true;$('guest-error').textContent='';$('guest-name').setAttribute('aria-invalid','false')}
function openGuest(row=null,opener=$('add-guest')){editing=row?.id??null;editorOpener=opener;clearError();$('dialog-title').textContent=row?'Edit guest':'Add a guest';$('guest-name').value=row?.name??'';$('guest-role').value=row?.role??'';$('guest-status').value=row?.status??'Waiting';$('delete-guest').hidden=!row;$('guest-dialog').showModal();$('guest-name').focus()}
$('add-top').addEventListener('click',()=>openGuest(null,$('add-top')));$('add-guest').addEventListener('click',()=>openGuest(null,$('add-guest')));$('guest-name').addEventListener('input',clearError);$('close-guest').addEventListener('click',()=>$('guest-dialog').close());
$('guest-form').addEventListener('submit',e=>{e.preventDefault();try{const id=editing??(crypto.randomUUID?crypto.randomUUID():'guest-'+Date.now()+'-'+Math.random());rows=upsert(rows,{id,name:$('guest-name').value,role:$('guest-role').value,status:$('guest-status').value});const stored=save();$('guest-dialog').close();render();(editing?(editButtons.get(id)??$('add-guest')):(editorOpener??$('add-guest'))).focus();if(stored)notify('Fictional guest saved locally.')}catch(error){$('guest-error').textContent=error.message.includes('supports up to')?error.message:'Please enter an invented name, role and valid RSVP.';$('guest-error').hidden=false;$('guest-name').setAttribute('aria-invalid','true');$('guest-name').focus()}});
$('delete-guest').addEventListener('click',()=>{if(editing){removed=rows.find(r=>r.id===editing);rows=remove(rows,editing);const stored=save();$('guest-dialog').close();render();$('add-guest').focus();if(stored)notify('Fictional guest removed.')}});
function filterBy(status,fromOverview=false){
 filter=status;
 if(fromOverview)$('query').value='';
 document.querySelectorAll('[data-status]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.status===filter)));
 render();
 if(fromOverview){
   $('guestbook').focus();
   $('guestbook').scrollIntoView?.({block:'start'});
 }
}
document.querySelectorAll('[data-status]').forEach(btn=>btn.addEventListener('click',()=>filterBy(btn.dataset.status)));
for(const [id,status] of [['show-all','All'],['show-confirmed','Confirmed'],['show-waiting','Waiting'],['clear-guests','All']]){
 $(id).addEventListener('click',()=>filterBy(status,true));
}
$('undo-delete').addEventListener('click',()=>{
 if(!removed||rows.length>=MAX_GUESTS)return;
 const guest=removed;
 rows=upsert(rows,guest);
 removed=null;
 const stored=save();
 filterBy('All',true);
 editButtons.get(guest.id)?.focus();
 if(stored)notify('Guest restored.');
});
$('query').addEventListener('input',render);$('sort').addEventListener('change',render);
$('export').addEventListener('click',()=>{const url=URL.createObjectURL(new Blob([exportCSV(filterGuests(rows,{query:$('query').value,status:filter,sort:$('sort').value}))],{type:'text/csv;charset=utf-8'}));const a=el('a');a.href=url;a.download='pulse-fictional-rsvp.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);notify('Filtered fictional guest list exported.')});
function renderAgenda(){const sessions=sessionsFor(day,$('session-type').value);$('agenda').replaceChildren(...sessions.map(s=>{const row=el('article','session'),icon=el('span','session-icon',s.emoji);icon.setAttribute('aria-hidden','true');const content=el('div');content.append(el('h3','',s.title),el('p','',s.place));row.append(el('time','session-time',s.time),icon,content,el('span','kind',s.kind));return row}));if(!sessions.length)$('agenda').append(el('p','empty','No sessions of this type on this day.'))}
document.querySelectorAll('[data-day]').forEach(btn=>btn.addEventListener('click',()=>{day=Number(btn.dataset.day);document.querySelectorAll('[data-day]').forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));renderAgenda()}));$('session-type').addEventListener('change',renderAgenda);
$('preview-top').addEventListener('click',()=>$('invite-dialog').showModal());$('close-invite').addEventListener('click',()=>$('invite-dialog').close());$('print-invite').addEventListener('click',()=>window.print());
$('reset').addEventListener('click',()=>$('reset-dialog').showModal());$('cancel-reset').addEventListener('click',()=>$('reset-dialog').close());$('confirm-reset').addEventListener('click',()=>{rows=seed();removed=null;const stored=save();$('reset-dialog').close();$('query').value='';filterBy('All');if(stored)notify('Demo guestbook restored.')});render();renderAgenda();
