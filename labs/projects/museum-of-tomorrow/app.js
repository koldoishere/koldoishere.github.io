'use strict';
const objects = [
 {id:'echo',name:'Echo Receiver',category:'Instruments',year:2049,number:'01',image:'echo.svg',alt:'A teal handheld instrument with concentric acoustic rings',tag:'Acoustic object',material:'Recycled glass composite',purpose:'Collects sounds from a shared space',story:'In an imagined city where everything is recorded, the Echo Receiver was designed to capture only a particular kind of silence. Its concentric rings translate the acoustics of a place into a physical imprint, a souvenir of spaces we otherwise forget.'},
 {id:'seed',name:'The Seed Vault',category:'Materials',year:2058,number:'02',image:'seed.svg',alt:'Green layered organic shell with a small yellow seed at the center',tag:'Botanical form',material:'Ivory mycelium & seed resin',purpose:'Stores a miniature ecological memory',story:'A pocket-sized sanctuary for a landscape that no longer exists. Each protective shell layer represents a different season, while the central seed is a symbol of the small acts that sustain an entire ecosystem.'},
 {id:'compass',name:'Anywhere Compass',category:'Instruments',year:2054,number:'03',image:'compass.svg',alt:'A copper compass with a deep green dial and a red needle',tag:'Navigation device',material:'Reclaimed copper & ceramic',purpose:'Offers directions to personal places',story:'Not every journey needs a coordinate. This imagined compass points toward a place associated with a memory rather than magnetic north. The worn copper housing suggests that it has been shared between many generations.'},
 {id:'memento',name:'Memento No. 04',category:'Memory',year:2063,number:'04',image:'memento.svg',alt:'Red intersecting rings in a sculptural arrangement against yellow',tag:'Mnemonic sculpture',material:'Pigmented ceramic',purpose:'A tangible reminder of intersecting memories',story:'An object without obvious utility, designed to be held, rotated and remembered. Its rings overlap in the manner of fragmented recollections: no single path defines the form. A reminder that memory is never entirely linear.'},
 {id:'weave',name:'Weather Weave',category:'Materials',year:2068,number:'05',image:'weave.svg',alt:'Multicolored interwoven curved bands on a lilac textile specimen',tag:'Climate textile',material:'Woven biopolymer fibers',purpose:'Makes subtle weather changes visible',story:'A speculative textile for the changing seasons, composed of woven lines that respond to local atmosphere. Its looping forms are a record of weather as lived sensation, not numbers on a distant forecast.'},
 {id:'light',name:'The Quiet Light',category:'Memory',year:2071,number:'06',image:'light.svg',alt:'A luminous green ribbed globe resting on a small dark stand',tag:'Ambient object',material:'Translucent plant-based polymer',purpose:'Creates a shared moment of rest',story:'A fictional artifact for households that choose to leave a moment unoptimized. It emits no alerts and offers no metrics. Instead, a soft shell of light marks a small interval of uninterrupted attention.'}
];
const $ = id=>document.getElementById(id);
const key='mot.saved.v1';
function loadSaved(){
 try {const val=JSON.parse(localStorage.getItem(key)||'[]');return new Set(Array.isArray(val)?val.filter(id=>objects.some(o=>o.id===id)):[]);}
 catch{return new Set();}
}
const saved=loadSaved();
let category='All', query='', onlySaved=false, activeId=null, opener=null;
let featured=objects.find(o=>o.id==='memento'),tour=objects;
const thumbnails=objects.map(object=>{
 const button=document.createElement('button'),image=document.createElement('img');
 button.type='button';
 button.setAttribute('aria-label','Display '+object.name);
 button.setAttribute('aria-pressed',String(object===featured));
 image.alt='';image.src='./art/'+object.image;
 button.append(image);
 button.addEventListener('click',()=>displayObject(object));
 $('objectReel').append(button);
 return button;
});
function displayObject(object){
 if(featured===object)return;
 featured=object;
 thumbnails.forEach((item,i)=>item.setAttribute('aria-pressed',String(objects[i]===featured)));
 $('featuredImage').src='./art/'+object.image;
 $('featuredImage').alt=object.alt;
 $('featured').setAttribute('aria-label','View featured exhibit, '+object.name);
 $('featuredTitle').textContent=object.name;
 $('featuredIndex').textContent='OBJECT '+object.number+' / 06';
 $('featuredMeta').textContent=object.category.toUpperCase()+' / '+object.year;
 animateArt($('featuredImage'));
}
function animateArt(image){
 if(image.animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
   image.getAnimations().forEach(animation=>animation.cancel());
   image.animate([{opacity:.5,transform:'scale(1.06)'},{opacity:1,transform:'scale(1)'}],{duration:380,easing:'cubic-bezier(.2,.8,.3,1)'});
 }
}
const categories=['All',...new Set(objects.map(o=>o.category))];
const gallery=$('gallery'),dialog=$('detail');
function filtered(){
 const q=query.trim().toLowerCase();
 return objects.filter(o=>(category==='All'||o.category===category)&&(!onlySaved||saved.has(o.id))&&(!q||[o.name,o.year,o.category,o.tag,o.material,o.story,o.purpose].join(' ').toLowerCase().includes(q)));
}
function persist(){
 try{localStorage.setItem(key,JSON.stringify([...saved]));return true;}catch{return false;}
}
function announce(text){$('announcement').textContent=text;}
function saveButton(o,button){
 const isSaved=saved.has(o.id);button.setAttribute('aria-pressed',String(isSaved));
 if(button.id==='detailSave'){button.textContent=isSaved?'♥  Remove from saved':'♡  Save exhibit';}
 else{button.textContent=isSaved?'♥':'♡';button.setAttribute('aria-label',(isSaved?'Remove ':'Save ')+o.name);}
}
function toggleSave(id){
 const o=objects.find(o=>o.id===id);
 if(!o)return;
 if(saved.has(id))saved.delete(id);else saved.add(id);
 const persisted=persist();announce(o.name+(saved.has(id)?' saved.':' removed from saved exhibits.')+(persisted?'':' Local storage unavailable; changes will only last for this session.'));
 if(onlySaved){render();}else{
  document.querySelectorAll('[data-save]').forEach(b=>saveButton(objects.find(o=>o.id===b.dataset.save),b));
  updateTop();
 }
 if(activeId===id)saveButton(o,$('detailSave'));
}
function updateTop(){
 $('savedNav').setAttribute('aria-pressed',String(onlySaved));$('saveCount').textContent=String(saved.size);
}
function createCard(o,i){
 const article=document.createElement('article');article.className='card';article.style.setProperty('--i',Math.min(i,6));
 const wrap=document.createElement('div');wrap.className='card-image-wrap';
 const open=document.createElement('button');open.className='exhibit-open';open.type='button';open.dataset.open=o.id;open.setAttribute('aria-label','View '+o.name);
 const img=document.createElement('img');img.className='card-image';img.src='./art/'+o.image;img.alt=o.alt;img.loading='lazy';img.width=920;img.height=760;
 open.append(img);
 const index=document.createElement('span');index.className='catalog-no';index.textContent='MOT-'+o.number;
 const bookmark=document.createElement('button');bookmark.type='button';bookmark.className='save-btn';bookmark.dataset.save=o.id;saveButton(o,bookmark);
 wrap.append(open,index,bookmark);
 const lower=document.createElement('button');lower.className='exhibit-open';lower.type='button';lower.dataset.open=o.id;lower.setAttribute('aria-label','Read story of '+o.name);
 const body=document.createElement('div');body.className='card-body';
 const text=document.createElement('div'),meta=document.createElement('span'),title=document.createElement('h3'),arrow=document.createElement('span');
 meta.textContent=o.category.toUpperCase()+' / '+o.year;title.textContent=o.name;arrow.className='card-arrow';arrow.textContent='↗';arrow.setAttribute('aria-hidden','true');
 text.append(meta,title);body.append(text,arrow);lower.append(body);article.append(wrap,lower);return article;
}
function render(){
 const list=filtered(), before=document.activeElement,focusSave=before?.dataset?.save;
 gallery.replaceChildren(...list.map(createCard));
 $('resultCount').textContent=list.length+' '+(list.length===1?'object':'objects')+(onlySaved?' saved':' in the archive');
 $('empty').hidden=list.length!==0;
 $('emptyMessage').textContent=onlySaved&&saved.size===0?'Save an exhibit using its heart button to begin your own collection.':'Try a different search or reset the filters.';
 $('clearFilters').hidden=category==='All'&&!query&&!onlySaved;
 document.querySelectorAll('.chip').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.category===category)));
 updateTop();
 if(focusSave&&!dialog.open){
  const target=[...gallery.querySelectorAll('[data-save]')].find(b=>b.dataset.save===focusSave);
  if(target)target.focus();else $('savedNav').focus();
 }
}
function reset(){
 category='All';query='';onlySaved=false;$('query').value='';render();
}
function showSaved(){
 onlySaved=!onlySaved;category='All';query='';$('query').value='';render();$('collection').scrollIntoView({block:'start'});
}
function populate(id){
 const o=objects.find(o=>o.id===id);if(!o)return;
 activeId=id;$('detailImage').src='./art/'+o.image;$('detailImage').alt=o.alt;
 $('detailIndex').textContent='THE ARCHIVE / OBJECT '+o.number+' OF '+objects.length.toString().padStart(2,'0');
 $('detailTitle').textContent=o.name;$('detailMeta').textContent=o.category+' / '+o.tag+' / '+o.year;
 $('detailStory').textContent=o.story;$('detailMaterial').textContent=o.material;$('detailFunction').textContent=o.purpose;saveButton(o,$('detailSave'));
 const i=tour.indexOf(o);
 $('previousExhibit').disabled=i<=0;$('nextExhibit').disabled=i===tour.length-1;
 if(tour.length<objects.length)$('detailIndex').textContent='SELECTION / '+(i+1)+' OF '+tour.length;
 dialog.scrollTop=0;
 animateArt($('detailImage'));
}
function openDetail(id,source){
 if(!objects.some(o=>o.id===id))return;
 // Keep a stable tour while the user saves or removes objects in the dialog.
 tour=source===$('featured')?objects:filtered();
 opener=source||document.activeElement;populate(id);dialog.showModal();$('closeDialog').focus();
}
function stepDetail(dir){
 const i=tour.findIndex(o=>o.id===activeId),next=tour[i+dir];
 if(next){
   populate(next.id);
   if(dir<0&&$('previousExhibit').disabled)$('nextExhibit').focus({preventScroll:true});
   else if(dir>0&&$('nextExhibit').disabled)$('previousExhibit').focus({preventScroll:true});
 }
}
categories.forEach(name=>{
 const button=document.createElement('button');button.type='button';button.className='chip';button.dataset.category=name;button.textContent=name==='All'?'All objects':name;
 button.addEventListener('click',()=>{category=name;render();});$('chips').append(button);
});
$('query').addEventListener('input',e=>{query=e.target.value;render();});
$('searchForm').addEventListener('submit',e=>{e.preventDefault();query=$('query').value;render();});
$('savedNav').addEventListener('click',showSaved);
$('clearFilters').addEventListener('click',()=>{reset();$('query').focus();});
$('emptyReset').addEventListener('click',()=>{reset();$('chips').firstElementChild.focus();});
$('featured').addEventListener('click',e=>openDetail(featured.id,e.currentTarget));
gallery.addEventListener('click',e=>{
 const save=e.target.closest('[data-save]'),open=e.target.closest('[data-open]');
 if(save){toggleSave(save.dataset.save);return;}if(open)openDetail(open.dataset.open,open);
});
$('closeDialog').addEventListener('click',()=>dialog.close());
$('detailSave').addEventListener('click',()=>toggleSave(activeId));
$('previousExhibit').addEventListener('click',()=>stepDetail(-1));$('nextExhibit').addEventListener('click',()=>stepDetail(1));
dialog.addEventListener('keydown',e=>{
 if(e.altKey||e.metaKey||e.ctrlKey||e.shiftKey)return;
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
   e.preventDefault();stepDetail(e.key==='ArrowLeft'?-1:1);
 }
});
dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
dialog.addEventListener('close',()=>{if(opener?.isConnected)opener.focus();else $('savedNav').focus();activeId=null;opener=null;tour=objects;});
render();
