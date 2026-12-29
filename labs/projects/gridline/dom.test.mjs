import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const html=readFileSync(new URL('./index.html',import.meta.url),'utf8');
const nodes=new Map([...html.matchAll(/\bid="([^"]+)"/g)].map(m=>[m[1],null]));
const store=new Map();
class Fake {
 constructor(tag='div'){this.tagName=tag;this.children=[];this.attrs={};this.dataset={};this.events={};this.style={setProperty(){}};this.classList={toggle(){}};this.value='';this.checked=false;this.disabled=false;this.textContent='';}
 setAttribute(k,v){this.attrs[k]=String(v);if(k==='data-id')this.dataset.id=String(v);}
 append(...els){for(const e of els){e.parent=this;this.children.push(e);}}
 replaceChildren(...els){this.children=[];this.append(...els);}
 addEventListener(k,f){(this.events[k]??=[]).push(f);}
 trigger(k,extra={}){for(const f of this.events[k]??[])f({target:this,button:0,pointerId:1,clientX:0,clientY:0,preventDefault(){},...extra});}
 click(){if(!this.disabled)this.trigger('click');}
 closest(sel){if(sel==='[data-id]')return this.dataset.id?this:this.parent?.closest(sel);return null;}
 focus(){document.activeElement=this;}
 getScreenCTM(){return null;}
 getBoundingClientRect(){return {left:0,top:0,width:160,height:120};}
 setPointerCapture(){}
}
for(const [id] of nodes)nodes.set(id,new Fake());
globalThis.document={getElementById:id=>nodes.get(id),createElement:t=>new Fake(t),createElementNS:(n,t)=>new Fake(t),addEventListener(){},body:new Fake('body'),activeElement:null};
globalThis.localStorage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)};
globalThis.confirm=()=>true;
await import('./app.mjs');
const $=id=>nodes.get(id);
const current=()=>JSON.parse(store.get('gridline-room-v1'));
test('initial render updates all metrics and palette/layers',()=>{assert.equal($('palette').children.length,8);assert.equal($('layers').children.length,6);assert.equal($('area').textContent,'48.0 m²');assert.equal($('count').textContent,'6');assert.ok($('plan').children.find(e=>e.dataset.id==='f1'));});
test('keyboard-equivalent add by two library presses and rotate/nudge/delete',()=>{const bed=$('palette').children.find(b=>b.dataset.kind==='bed');bed.click();assert.equal(bed.attrs['aria-pressed'],'true');bed.click();assert.equal(current().items.length,7);assert.match($('selection').textContent,/Double bed/);assert.equal($('rotate').disabled,false);$('rotate').click();assert.equal(current().items.at(-1).rotation,90);const x=current().items.at(-1).x;$('left').click();assert.equal(current().items.at(-1).x,x-1);$('remove').click();assert.equal(current().items.length,6);assert.equal(document.activeElement,$('selectMode'));});
test('canvas placement and drag wiring update persisted model',()=>{const p=$('palette').children.find(b=>b.dataset.kind==='plant');p.click();$('plan').trigger('pointerdown',{clientX:120,clientY:90});assert.equal(current().items.at(-1).kind,'plant');const a=current().items.at(-1);assert.equal(a.x,12);const group=$('plan').children.find(g=>g.dataset.id===a.id);$('plan').trigger('pointerdown',{target:group,clientX:120,clientY:90});$('plan').trigger('pointerdown',{target:group,clientX:140,clientY:110,pointerId:2,isPrimary:false});$('plan').trigger('pointermove',{pointerId:2,clientX:150,clientY:110});$('plan').trigger('pointermove',{clientX:100,clientY:70});$('plan').trigger('pointerup');assert.equal(current().items.at(-1).x,10);assert.equal(current().items.at(-1).y,7);});
test('resize, layer selection, manual position and reset',()=>{$('roomWidth').value='5';$('roomHeight').value='4';$('resize').click();assert.equal(current().width,10);assert.equal(current().height,8);assert.equal($('area').textContent,'20.0 m²');$('layers').children[0].click();$('posX').value=1;$('posY').value=.5;$('move').click();assert.equal(current().items[0].x,2);assert.equal(current().items[0].y,1);$('reset').click();assert.equal(current().width,16);assert.equal(current().items.length,6);});

test('undo and redo keep a whole drag together, discard a cancelled drag and branch from undo',()=>{
 const start=current(), plan=$('plan');
 const drag=()=>{const item=plan.children.find(g=>g.dataset.id==='f1');
   plan.trigger('pointerdown',{target:item,clientX:10,clientY:10});
   plan.trigger('pointermove',{clientX:30,clientY:30});
   plan.trigger('pointermove',{clientX:50,clientY:50});};
 drag();plan.trigger('pointercancel',{type:'pointercancel'});assert.deepEqual(current(),start);
 drag();plan.trigger('pointerup');const moved=current();assert.equal(moved.items[0].x,5);
 $('undo').click();assert.deepEqual(current(),start);
 $('redo').click();assert.deepEqual(current(),moved);
 $('undo').click();$('rotate').click();assert.equal($('redo').disabled,true);
});
