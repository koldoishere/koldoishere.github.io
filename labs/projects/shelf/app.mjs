import {seeds,statuses,palettes,loadState,addBook,updateBook,deleteBook,addCollection,filterBooks,stats,csv} from './model.mjs';
const $=id=>document.getElementById(id), storageKey='fieldwork.shelf.v1';
let state;try{state=loadState(localStorage.getItem(storageKey))}catch{state=seeds()}
let filter={query:'',status:'All',collection:'',sort:'recent'}, editing=null,opener=null,collectionOpener=null,toastTimer;
const editButtons=new Map();
const editor=$('editor'), form=$('book-form'), collectionDialog=$('collection-dialog'),collectionForm=$('collection-form');
const themes={clay:['#ad5c4e','#f9e6c9','#ecd9ce','✺'],orchid:['#806493','#f8eaf9','#e4d8eb','☾'],forest:['#365a50','#e7dfb9','#d8e3d2','❖'],blue:['#374d75','#e5e7ef','#d5ddeb','✳'],gold:['#c39a43','#3d2f24','#eee2ba','✷'],ink:['#292731','#ebd8dd','#dfd9de','⬡']};
function element(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e}
function save(){try{localStorage.setItem(storageKey,JSON.stringify(state));return true}catch{return false}}
function notify(message){const t=$('toast');t.textContent=message;t.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('show'),3300)}
function persist(message){notify(save()?message:'Saved for this session only; local storage unavailable.')}
function options(select,items,current){select.replaceChildren(...items.map(x=>{const o=document.createElement('option');o.value=x;o.textContent=x===''?'All collections':x;return o}));select.value=current}
function render(){
 const totals=stats(state);['books','finished','reading','pages'].forEach(key=>$('stat-'+key).textContent=String(totals[key]).padStart(2,'0'));
 if(filter.collection!==''&&!state.collections.includes(filter.collection))filter.collection='';
 options($('collection-filter'),['',...state.collections],filter.collection);
 const books=filterBooks(state,filter);$('results').textContent='Showing '+books.length+' of '+state.books.length+' books';
 $('empty').hidden=books.length!==0;
 editButtons.clear();
 const cards=books.map(b=>{
  const card=element('article','card'),wrap=element('div','cover-wrap');let theme=themes[b.palette];
  wrap.style.setProperty('--background',theme[2]);
  const cover=element('div','cover');cover.setAttribute('aria-hidden','true');
  cover.style.setProperty('--cover',theme[0]);cover.style.setProperty('--cover-ink',theme[1]);cover.append(element('span','cover-top','SHELF / '+b.year),element('span','cover-title',b.title),element('span','cover-symbol',theme[3]),element('span','cover-author',b.author));
  wrap.append(cover,element('span','chip',b.status));const body=element('div','cardbody');
  const title=element('h3','',b.title);const pct=Math.round(b.progress/b.pages*100);const progress=element('div','progress-row');progress.append(element('span','',b.progress+' / '+b.pages+' pages'),element('span','',pct+'%'));
  const bar=element('div','bar');bar.setAttribute('role','progressbar');bar.setAttribute('aria-label',b.title+' reading progress');bar.setAttribute('aria-valuemin','0');bar.setAttribute('aria-valuemax','100');bar.setAttribute('aria-valuenow',String(pct));const filled=element('span');filled.style.width=pct+'%';bar.append(filled);
  const actions=element('div','card-actions');const edit=element('button','edit-button','Edit book ↗');edit.type='button';edit.setAttribute('aria-label','Edit '+b.title);editButtons.set(b.id,edit);edit.addEventListener('click',()=>openBook(b.id,edit));
  actions.append(element('span','category',b.collection),edit);body.append(title,element('p','byline','by '+b.author+' · '+b.year),progress,bar,actions);card.append(wrap,body);return card;
 });
 $('grid').replaceChildren(...cards);
}
function openBook(id=null,button=$('add')){
 editing=id;opener=button;const data=id?state.books.find(b=>b.id===id):{title:'',author:'',collection:state.collections[0],palette:'orchid',pages:200,progress:0,status:'Want to read',year:2026};
 if(!data)return;
 options(form.elements.collection,state.collections,data.collection);
 for(const k of ['title','author','palette','pages','progress','status','year'])form.elements[k].value=data[k];form.elements.progress.max=data.pages;
 $('editor-title').textContent=id?'Edit this book.':'Add a book.';$('editor-sub').textContent=id?'Make every page count.':'Make a little room for a new story.';$('delete').hidden=!id;$('form-error').textContent='';
 editor.showModal();form.elements.title.focus();
}
function closeBook(){editor.close()}
editor.addEventListener('close',()=>{const target=editing?editButtons.get(editing):opener; if(target?.isConnected)target.focus();else $('add').focus();editing=null;opener=null});
$('add').addEventListener('click',()=>openBook());$('close-editor').addEventListener('click',closeBook);
form.elements.status.addEventListener('change',()=>{if(form.elements.status.value==='Finished')form.elements.progress.value=form.elements.pages.value;else if(form.elements.status.value==='Want to read')form.elements.progress.value='0';});
form.elements.pages.addEventListener('input',()=>{if(form.elements.status.value==='Finished')form.elements.progress.value=form.elements.pages.value;form.elements.progress.max=form.elements.pages.value||'10000'});
form.addEventListener('submit',e=>{e.preventDefault();let raw=Object.fromEntries(new FormData(form));try{if(editing){const id=editing;state=updateBook(state,id,raw);persist('Book updated.')}else{state=addBook(state,{...raw,id:globalThis.crypto?.randomUUID?.()??String(Date.now())+'-'+Math.random().toString(36).slice(2)});filter={...filter,status:'All',collection:'',query:''};$('search').value='';syncStatus();persist('A new story joined your shelf.')}render();closeBook()}catch(err){$('form-error').textContent=err.message}});
$('delete').addEventListener('click',()=>{if(!editing)return;const b=state.books.find(x=>x.id===editing);if(!b||!confirm('Remove "'+b.title+'" from your shelf?'))return;state=deleteBook(state,editing);persist('Book removed.');render();closeBook()});
$('collection-add').addEventListener('click',()=>{collectionOpener=$('collection-add');collectionForm.reset();$('collection-error').textContent='';collectionDialog.showModal();collectionForm.elements.name.focus()});
$('close-collection').addEventListener('click',()=>collectionDialog.close());collectionDialog.addEventListener('close',()=>collectionOpener?.focus());
collectionForm.addEventListener('submit',e=>{e.preventDefault();try{state=addCollection(state,collectionForm.elements.name.value);persist('Collection created. Choose it when adding or editing a book.');collectionDialog.close();render()}catch(err){$('collection-error').textContent=err.message}});
function syncStatus(){for(const b of $('status-tabs').querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.status===filter.status))}
$('status-tabs').addEventListener('click',e=>{const b=e.target.closest('button[data-status]');if(!b)return;filter.status=b.dataset.status;syncStatus();render()});
$('search').addEventListener('input',e=>{filter.query=e.target.value;render()});
$('collection-filter').addEventListener('change',e=>{filter.collection=e.target.value;render()});
$('sort').addEventListener('change',e=>{filter.sort=e.target.value;render()});
$('reset-filters').addEventListener('click',()=>{filter={query:'',status:'All',collection:'',sort:'recent'};$('search').value='';$('sort').value='recent';syncStatus();render();$('search').focus()});
$('export').addEventListener('click',()=>{const a=document.createElement('a');const url=URL.createObjectURL(new Blob([csv(state)],{type:'text/csv;charset=utf-8'}));a.href=url;a.download='shelf-library.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);notify('Library CSV prepared.')});
render();
