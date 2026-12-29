// Minimal DOM double: verifies actual entry-point event wiring, not rendering.
import assert from 'node:assert/strict';
class Element {
  constructor(tag='div'){this.tagName=tag;this.children=[];this.listeners={};this.dataset={};this.style={setProperty(key,value){this[key]=value}};this.attrs={};this.value='';this._text='';this.className='';this.classList={add:x=>this.className+=' '+x,remove:x=>this.className=this.className.replace(' '+x,'')};}
  set textContent(v){this._text=String(v)} get textContent(){return this._text;}
  append(...nodes){this.children.push(...nodes)}
  replaceChildren(...nodes){this.children=[...nodes]}
  setAttribute(k,v){this.attrs[k]=String(v)}
  addEventListener(name,fn){(this.listeners[name]??=[]).push(fn)}
  fire(name,data={}){for(const fn of this.listeners[name]??[])fn({target:this,preventDefault(){},...data})}
  click(){this.fire('click')}
  showModal(){this.open=true} close(){this.open=false;this.fire('close')}
  focus(){document.activeElement=this} select(){} remove(){}
  querySelector(tag){return this.children.find(el=>el.tagName===tag)||null}
}
const ids=['player','play','position','scrub','projection','current-cut','player-title','close-player','pause-player','next-cut','previous-cut','edit-cut','status','cards','empty','scene-count','runtime','total-label','end','timeline','editor-controls','no-selection','shot-number','duplicate','add','shot-title','shot-kind','shot-duration','shot-notes','preview','swatches','move-left','move-right','project-title','delete','export','print'];
const nodes=Object.fromEntries(ids.map(id=>[id,new Element()]));
const live=new Element();let raw=null;
globalThis.document={getElementById:id=>nodes[id],createElement:tag=>new Element(tag),querySelector:sel=>sel==='.live'?live:null,querySelectorAll:()=>[],body:new Element()};
globalThis.localStorage={getItem:()=>raw,setItem:(_,value)=>raw=value};
globalThis.confirm=()=>true;
globalThis.window={print(){}};
let download;const create=URL.createObjectURL;URL.createObjectURL=blob=>{download=blob;return 'blob:test'};const revoke=URL.revokeObjectURL;URL.revokeObjectURL=()=>{};
const timer=globalThis.setTimeout;globalThis.setTimeout=()=>0;
let frame;
globalThis.requestAnimationFrame=fn=>{frame=fn;return 1};
globalThis.cancelAnimationFrame=()=>{frame=null};
await import('./app.mjs');
assert.equal(nodes.cards.children.length,4);
assert.equal(nodes.runtime.textContent,'00:27');
assert.equal(nodes.timeline.children.length,4);
assert.equal(nodes['shot-title'].value,'The approach');
nodes.play.click();assert.equal(nodes.player.open,true);
assert.match(nodes['current-cut'].textContent,/The approach/);
nodes['next-cut'].click();assert.match(nodes['current-cut'].textContent,/A threshold/);
nodes['previous-cut'].click();assert.match(nodes['current-cut'].textContent,/The approach/);
nodes.scrub.value=14;nodes.scrub.fire('input');assert.match(nodes['current-cut'].textContent,/An interruption/);
assert.equal(nodes['pause-player'].textContent,'Play');
nodes['pause-player'].click();frame(performance.now()+40000);
assert.equal(nodes['pause-player'].textContent,'Replay');
nodes['edit-cut'].click();assert.equal(nodes['shot-title'].value,'Into the quiet');
assert.equal(nodes.player.open,false);
assert.equal(frame,null);
nodes.cards.children[1].querySelector('button').click();
assert.equal(nodes['shot-title'].value,'A threshold');
assert.equal(document.activeElement,nodes.cards.children[1].querySelector('button'));
nodes.timeline.children[1].click();assert.equal(document.activeElement,nodes.timeline.children[1]);
nodes['shot-duration'].value='30';nodes['shot-duration'].fire('input');
assert.equal(nodes.runtime.textContent,'00:51');
assert.equal(JSON.parse(raw).scenes[1].duration,30);
nodes['shot-title'].value='<b>Not markup</b>';nodes['shot-title'].fire('input');assert.equal(JSON.parse(raw).scenes[1].title,'<b>Not markup</b>');
nodes['move-left'].click();assert.equal(JSON.parse(raw).scenes[0].id,'frame-02');assert.equal(document.activeElement,nodes['move-right']);
nodes.duplicate.click();assert.equal(nodes.cards.children.length,5);assert.equal(nodes.runtime.textContent,'01:21');
nodes.add.click();assert.equal(nodes.cards.children.length,6);assert.equal(nodes['shot-title'].value,'New shot');
nodes.swatches.children[2].click();assert.equal(JSON.parse(raw).scenes[5].mood,'violet');
nodes.export.click();const out=JSON.parse(await download.text());assert.equal(out.scenes.length,6);assert.equal(out.totalSeconds,86);assert.equal(out.scenes[5].end,86);
nodes.delete.click();assert.equal(nodes.cards.children.length,5);
for(let i=0;i<5;i++)nodes.delete.click();
assert.equal(nodes.cards.children.length,0);assert.equal(nodes.empty.hidden,false);assert.equal(nodes.duplicate.disabled,true);
nodes.add.click();assert.equal(nodes.empty.hidden,true);assert.equal(nodes.runtime.textContent,'00:05');
URL.createObjectURL=create;URL.revokeObjectURL=revoke;globalThis.setTimeout=timer;
console.log('Actual app DOM-double smoke: selection, duration/title, movement, duplication, add, palette, JSON export, deletion/empty, restore and silent playback completed.');
