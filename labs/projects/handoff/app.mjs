import {statuses,kinds,initial,defaultTokens,load,validateSpec,upsert,toggle,filter,metrics,nextId,contrast,validHex,markdown,reconcileCriteria,requiresWork,cssTokens} from './model.mjs';
const $=id=>document.getElementById(id), el=(name,cls,text)=>{let x=document.createElement(name);if(cls)x.className=cls;if(text!==undefined)x.textContent=text;return x};
const key='fieldwork-handoff-v1';
let data;try{data=load(localStorage.getItem(key))}catch{data=load(null)}
let pendingOnly=false,activeStatus='All',editId=null,lastFocus=null,toastTimer;
const editor=$('editor'),form=$('form');
function save(){try{localStorage.setItem(key,JSON.stringify(data));return true}catch{notify('Storage unavailable. Changes remain in this session.');return false}}
function notify(s){$('toast').textContent=s;$('toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,3200)}
function makeFilters(){for(const status of ['All',...statuses]){let btn=el('button','',status);btn.type='button';btn.dataset.status=status;btn.setAttribute('aria-pressed',String(status==='All'));btn.addEventListener('click',()=>{activeStatus=status;syncFilters();render()});$('filters').append(btn)}}
function syncFilters(){
 $('pending').setAttribute('aria-pressed',String(pendingOnly));
 for(const b of $('filters').children)b.setAttribute('aria-pressed',String(b.dataset.status===activeStatus))}
function render(){let m=metrics(data.specs);$('total').textContent=String(data.specs.length).padStart(2,'0');$('ready').textContent=String(m.ready).padStart(2,'0');$('percent').textContent=m.percent+'%';$('wheel').style.setProperty('--completion',m.percent+'%');$('progressLabel').textContent=m.done+' of '+m.total+' checked';
let items=filter(data.specs,activeStatus,$('search').value);
const remaining=items.filter(requiresWork);
$('pending').textContent='Incomplete ('+remaining.length+')';
if(pendingOnly)items=remaining;
$('results').textContent=items.length+' / '+data.specs.length+' components';
$('cards').replaceChildren();
if(!items.length){
 const empty=el('div','empty');
 empty.append(el('p','',data.specs.length?'No components match this view.':'Create your first specification.'));
 if(data.specs.length){
   const clear=el('button','ghost','Clear filters');
   clear.onclick=()=>{activeStatus='All';pendingOnly=false;$('search').value='';syncFilters();render();$('search').focus()};
   empty.append(clear);
 }
 $('cards').append(empty);return
}
for(const s of items){
 const card=el('article','card');const head=el('div','card-head');head.append(el('span','micro',s.id));let badge=el('span','status',s.status);badge.dataset.status=s.status;head.append(badge);
 const body=el('div','card-body');body.append(el('span','micro',s.kind.toUpperCase()),el('h3','',s.title),el('p','',s.summary||'No description yet.'),el('span','criteria-label','ACCEPTANCE CRITERIA'));
 if(!s.criteria.length)body.append(el('p','','No criteria yet.'));
 s.criteria.forEach((c,i)=>{let label=el('label','criterion');let input=el('input');input.type='checkbox';input.checked=c.done;input.addEventListener('change',()=>{data.specs=toggle(data.specs,s.id,i);save();let scroll=window.scrollY;render();
 const replacement=Array.from($('cards').querySelectorAll('button[data-id]')).find(b=>b.dataset.id===s.id);
 if(replacement){
   replacement.closest('article').querySelectorAll('input')[i].focus({preventScroll:true});window.scrollTo(0,scroll)
 }else{
   $('pending').focus();
   notify(s.title+' complete. Removed from this filter.')
 }});label.append(input,el('span','',c.text));body.append(label)});
 const foot=el('div','card-foot');let done=s.criteria.filter(c=>c.done).length;foot.append(el('span','micro',done+'/'+s.criteria.length+' CHECKED'));let b=el('button','','Edit');b.type='button';b.dataset.id=s.id;b.setAttribute('aria-label','Edit '+s.title);b.addEventListener('click',()=>openEditor(s.id));const bar=el('progress','check-meter');bar.max=s.criteria.length||1;bar.value=done;
 bar.setAttribute('aria-label',s.title+' criteria checked');
 foot.append(bar,b);card.append(head,body,foot);$('cards').append(card)
}}
function openEditor(id){editId=id;lastFocus=document.activeElement;const s=data.specs.find(x=>x.id===id);$('editorTitle').textContent=s?'Edit spec':'New spec';form.elements.title.value=s?.title??'';form.elements.kind.value=s?.kind??kinds[0];form.elements.status.value=s?.status??statuses[0];form.elements.summary.value=s?.summary??'';form.elements.criteria.value=s?.criteria.map(c=>c.text).join('\n')??'';$('formError').textContent='';form.elements.title.removeAttribute('aria-invalid');form.elements.criteria.removeAttribute('aria-invalid');$('deleteSpec').hidden=!s;editor.showModal();form.elements.title.focus()}
function closeEditor(){editor.close()}
editor.addEventListener('close',()=>{const matching=editId&&Array.from($('cards').querySelectorAll('button[data-id]')).find(b=>b.dataset.id===editId);(matching||(lastFocus&&document.contains(lastFocus)?lastFocus:$('addSpec')))?.focus();editId=null});
$('closeDialog').addEventListener('click',closeEditor);$('cancel').addEventListener('click',closeEditor);$('addSpec').addEventListener('click',()=>openEditor(null));
for(const [id,list]of [['kind',kinds],['status',statuses]])for(const value of list){let o=el('option','',value);o.value=value;$(id).append(o)}
form.addEventListener('input',()=>{$('formError').textContent='';form.elements.title.removeAttribute('aria-invalid');form.elements.criteria.removeAttribute('aria-invalid')});
form.addEventListener('submit',e=>{e.preventDefault();const prior=data.specs.find(s=>s.id===editId),lines=form.elements.criteria.value.split('\n').map(x=>x.trim()).filter(Boolean);
if(lines.length>12||lines.some(x=>x.length>200)){$('formError').textContent='Use up to 12 criteria, each no longer than 200 characters.';form.elements.criteria.setAttribute('aria-invalid','true');form.elements.criteria.focus();return}
if(!prior&&data.specs.length>=100){$('formError').textContent='This local study supports up to 100 specifications.';return}
const item=validateSpec({id:prior?.id??nextId(data.specs),title:form.elements.title.value,kind:form.elements.kind.value,status:form.elements.status.value,summary:form.elements.summary.value,criteria:reconcileCriteria(prior?.criteria,lines)});
if(!item){$('formError').textContent='Please enter a valid component name.';form.elements.title.setAttribute('aria-invalid','true');form.elements.title.focus();return}
data.specs=upsert(data.specs,item);editId=item.id;const stored=save();pendingOnly=false;activeStatus='All';$('search').value='';syncFilters();render();closeEditor();if(stored)notify('Specification saved.');});
$('deleteSpec').addEventListener('click',()=>{if(editId&&confirm('Delete this specification?')){data.specs=data.specs.filter(s=>s.id!==editId);const stored=save();render();closeEditor();if(stored)notify('Specification removed.')}});
$('pending').addEventListener('click',()=>{pendingOnly=!pendingOnly;syncFilters();render()});
$('search').addEventListener('input',render);
const tokenLabels={ink:'Text / ink',surface:'Canvas / surface',accent:'Primary / accent',accentText:'Primary / text'};
function makeTokens(){for(const [k,labelText]of Object.entries(tokenLabels)){let swatch=el('div','swatch'),color=el('input'),label=el('label','',labelText),hex=el('input');color.type='color';color.id='color-'+k;color.value=data.tokens[k];label.htmlFor=color.id;hex.type='text';hex.maxLength=7;hex.value=data.tokens[k];hex.setAttribute('aria-label',labelText+' hex value');hex.spellcheck=false;
const update=v=>{if(!validHex(v))return false;data.tokens[k]=v.toUpperCase();color.value=data.tokens[k];hex.value=data.tokens[k];save();renderPreview();return true};
color.addEventListener('input',()=>update(color.value));hex.addEventListener('change',()=>{if(!update(hex.value.trim())){hex.value=data.tokens[k];notify('Use a six-digit hex color, such as #5D35F5.')}});swatch.append(color,label,hex);$('swatches').append(swatch)}}
function renderPreview(){const t=data.tokens,p=$('preview');for(const [k,v] of Object.entries(t))p.style.setProperty('--sample-'+k.replace(/[A-Z]/g,x=>'-'+x.toLowerCase()),v);$('contrastReport').replaceChildren();for(const [label,a,b] of [['Body text / canvas',t.ink,t.surface],['Button text / accent',t.accentText,t.accent]]){const ratio=contrast(a,b),r=el('div','contrast-row');let desc=ratio>=7?'AAA normal text':ratio>=4.5?'AA normal text':ratio>=3?'AA large text only':'Below AA';r.append(el('span','',label),el('strong','',ratio.toFixed(2)+':1 · '+desc));$('contrastReport').append(r)}}
$('resetTokens').addEventListener('click',()=>{data.tokens=defaultTokens();$('swatches').replaceChildren();makeTokens();renderPreview();if(save())notify('Default tokens restored.')});
function download(name,content,type){let url=URL.createObjectURL(new Blob([content],{type})),a=el('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);notify('Export generated.')}
$('exportJson').addEventListener('click',()=>download('handoff-specs.json',JSON.stringify(data,null,2),'application/json'));$('exportMd').addEventListener('click',()=>download('handoff-specs.md',markdown(data.specs,data.tokens),'text/markdown'));
$('exportCss').addEventListener('click',()=>download('handoff-tokens.css',cssTokens(data.tokens),'text/css'));
makeFilters();makeTokens();renderPreview();render();
