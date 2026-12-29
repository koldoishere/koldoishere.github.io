import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const html=fs.readFileSync(new URL('./index.html',import.meta.url),'utf8');
class El{
 constructor(tag='div'){this.tagName=tag;this.children=[];this.listeners={};this.value='';this.dataset={};this.attrs={};this.hidden=false;this.isConnected=true;this.style={setProperty:(k,v)=>{this.style[k]=v}};this.classList={add(){},remove(){}}}
 append(...els){this.children.push(...els)}
 replaceChildren(...els){for(const el of this.children)disconnect(el);this.children=els}
 setAttribute(k,v){this.attrs[k]=v}
 addEventListener(k,fn){this.listeners[k]=fn}
 querySelectorAll(){return this.children}
 closest(){return this}
 focus(){this.focused=true;document.activeElement=this}
 showModal(){this.open=true}
 close(){this.open=false;this.listeners.close?.({target:this})}
 reset(){Object.values(this.elements).forEach(x=>x.value='')}
 fire(k,t=this){this.listeners[k]?.({target:t,preventDefault(){}})}
 click(){this.fire('click')}
}
function disconnect(el){el.isConnected=false;for(const child of el.children)disconnect(child)}
const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(x=>x[1]);assert.equal(ids.length,new Set(ids).size);const els=Object.fromEntries(ids.map(i=>[i,new El()]));
const tabs=['All','Reading','Want to read','Finished'].map(status=>{const e=new El('button');e.dataset.status=status;return e});els['status-tabs'].append(...tabs);
const keys=['title','author','collection','palette','pages','year','status','progress'];els['book-form'].elements=Object.fromEntries(keys.map(k=>[k,new El()]));els['collection-form'].elements={name:new El()};
globalThis.document={getElementById:id=>els[id],createElement:tag=>new El(tag)};
const store=new Map();Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)}});
globalThis.FormData=class{constructor(f){this.entries=Object.entries(f.elements).map(([k,v])=>[k,v.value])}[Symbol.iterator](){return this.entries[Symbol.iterator]()}};
globalThis.confirm=()=>true;
await import('./app.mjs');
test('initial render, filters, editor, CRUD and collection wiring',()=>{
 assert.equal(els.grid.children.length,6);assert.equal(els['stat-pages'].textContent,'654');
 els.search.value='moon';els.search.fire('input');assert.equal(els.grid.children.length,1);
 els['status-tabs'].fire('click',tabs[3]);assert.equal(els.grid.children.length,0);assert.equal(els.empty.hidden,false);
 els['reset-filters'].click();assert.equal(els.grid.children.length,6);assert.equal(document.activeElement,els.search);
 els['collection-add'].click();assert.equal(els['collection-dialog'].open,true);els['collection-form'].elements.name.value='New Collection';els['collection-form'].fire('submit');assert.equal(els['collection-dialog'].open,false);
 els.add.click();assert.equal(els.editor.open,true);
 const f=els['book-form'].elements;
 f.title.value='Fictional new book';f.author.value='Fictional Author';f.collection.value='New Collection';f.status.value='Reading';f.pages.value='100';f.progress.value='30';f.year.value='2026';f.palette.value='gold';
 els['book-form'].fire('submit');assert.equal(els.grid.children.length,7);assert.equal(els.editor.open,false);
 assert.equal(els['stat-pages'].textContent,'684');assert.equal(JSON.parse(store.get('fieldwork.shelf.v1')).books[0].title,'Fictional new book');
 const edit=els.grid.children[0].children[1].children.at(-1).children[1];edit.click();assert.equal(els.editor.open,true);assert.equal(f.title.value,'Fictional new book');f.status.value='Finished';f.status.fire('change');assert.equal(String(f.progress.value),'100');els['book-form'].fire('submit');assert.equal(els['stat-finished'].textContent,'03');assert.notEqual(document.activeElement,edit);assert.equal(document.activeElement,els.grid.children[0].children[1].children.at(-1).children[1]);
 els.grid.children[0].children[1].children.at(-1).children[1].click();els.delete.click();assert.equal(els.grid.children.length,6);assert.equal(document.activeElement,els.add);
});

test('bookmark saves pages for the chosen book, survives filtering, and advances on finish',()=>{
 const select=els.reading;
 assert.equal(select.value,'1');
 select.value='2';select.fire('change');assert.equal(els.page.value,54);
 els.page.value='75';els.search.value='atlas';els.search.fire('input');
 assert.equal(els.page.value,'75');
 els.bookmark.fire('submit');
 assert.equal(els['stat-pages'].textContent,'675');
 assert.equal(JSON.parse(store.get('fieldwork.shelf.v1')).books[1].progress,75);
 els.page.value='128';els.bookmark.fire('submit');
 assert.equal(select.value,'1');assert.equal(els['stat-reading'].textContent,'01');
 assert.equal(els['stat-finished'].textContent,'03');
 assert.equal(document.activeElement,select);
 els.page.value='320';els.bookmark.fire('submit');assert.equal(els.bookmark.hidden,true);
 assert.equal(document.activeElement,els.library);
});
