// A deterministic minimal DOM harness for app event wiring, not a real browser or layout test.
import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';
let active,download,printed=false;
class El{
 constructor(tag='div'){this.tagName=tag;this.children=[];this.attributes={};this.events={};this.value='';this.textContent='';this.hidden=false;this.disabled=false;this.className='';this.dataset={}}
 append(...items){this.children.push(...items);for(const n of items)n.parent=this}
 replaceChildren(...items){this.children=[];this.append(...items)}
 remove(){if(this.parent)this.parent.children=this.parent.children.filter(n=>n!==this)}
 setAttribute(k,v){this.attributes[k]=v}
 getAttribute(k){return this.attributes[k]??null}
 addEventListener(k,v){(this.events[k]??=[]).push(v)}
 emit(k){if(!this.disabled)for(const fn of this.events[k]??[])fn({preventDefault(){},target:this})}
 click(){if(this.download){download=this.download;return}this.emit('click')}
 focus(){active=this}
 showModal(){this.open=true}
 close(){this.open=false}
}
const html=fs.readFileSync(new URL('./index.html',import.meta.url),'utf8'),ids=[...html.matchAll(/<([\w]+)[^>]*\bid="([^"]+)"/g)].map(m=>[m[2],new El(m[1])]);
const elements=Object.fromEntries(ids);const form=elements['activity-form'];form.elements=Object.fromEntries(['name','start','duration','cost','kind','place','note'].map(x=>[x,new El('input')]));
elements.cost.value='all';elements.time.value='all';
const descend=el=>el.children.flatMap(x=>[x,...descend(x)]);
globalThis.document={querySelector:s=>elements[s.slice(1)],getElementById:id=>elements[id],createElement:tag=>new El(tag),querySelectorAll:s=>Object.values(elements).flatMap(descend).filter(x=>x.className?.split(' ').includes(s.slice(1))),body:new El('body'),get activeElement(){return active}};
const db={};
globalThis.localStorage={getItem:k=>db[k]??null,setItem:(k,v)=>db[k]=v};
globalThis.confirm=()=>true;
globalThis.FormData=class{constructor(f){this.fields=f.elements}get(k){return this.fields[k].value}};
globalThis.window={print(){printed=true}};
globalThis.setTimeout=(fn,ms)=>{if(ms===1000)fn();return 1};globalThis.clearTimeout=()=>{};
await import('./app.mjs');
const activityNames=()=>descend(elements.activities).filter(x=>x.tagName==='h3').map(x=>x.textContent);
const byLabel=l=>descend(elements.activities).find(e=>e.attributes['aria-label']===l);
test('initial render shows day total and all sample activities',()=>{assert.equal(elements['trip-cost'].textContent,'110');assert.equal(elements['day-cost'].textContent,'30');assert.equal(elements['day-count'].textContent,4);assert.equal(activityNames().length,4)});
test('working search and free time filters',()=>{elements.query.value='tile';elements.query.emit('input');assert.deepEqual(activityNames(),['Tile & light gallery']);elements.query.value='';elements.cost.value='free';elements.cost.emit('change');assert.deepEqual(activityNames(),['Harbor promenade','Golden hour lookout']);elements.cost.value='all';elements.cost.emit('change')});
test('move plan item, switch day and return',()=>{byLabel('Move Breakfast at Sol House up').click();assert.deepEqual(activityNames().slice(0,2),['Breakfast at Sol House','Harbor promenade']);elements.days.children[1].click();assert.equal(elements['day-cost'].textContent,'61');elements.days.children[0].click();assert.equal(activityNames()[0],'Breakfast at Sol House')});
test('add, edit, delete, and save state',()=>{elements.add.click();assert.ok(elements.editor.open);form.elements.name.value='Test visit';form.elements.cost.value='7';form.emit('submit');assert.equal(activityNames().at(-1),'Test visit');assert.equal(elements['day-cost'].textContent,'37');byLabel('Edit Test visit').click();form.elements.name.value='Revised visit';form.emit('submit');assert.equal(activityNames().at(-1),'Revised visit');assert.ok(JSON.parse(db['waypoint-trip-v1']).activities.some(a=>a.name==='Revised visit'));byLabel('Remove Revised visit').click();assert.equal(activityNames().length,4);assert.equal(elements['day-cost'].textContent,'30')});
test('export and print controls are wired; reset restores sample',()=>{elements.export.click();assert.equal(download,'waypoint-itinerary.csv');elements.print.click();assert.ok(printed);elements.reset.click();assert.equal(activityNames()[0],'Harbor promenade');assert.deepEqual(JSON.parse(db['waypoint-trip-v1']).activities.map(x=>x.id),['a','b','c','d','e','f','g','h','i','j'])})

test('filtered reorder is visible, keeps hidden items, and restores focus; invalid editor status stays inside dialog',()=>{
 elements.cost.value='free';elements.cost.emit('change');
 assert.deepEqual(activityNames(),['Harbor promenade','Golden hour lookout']);
 byLabel('Move Golden hour lookout up').click();
 assert.deepEqual(activityNames(),['Golden hour lookout','Harbor promenade']);
 assert.equal(active.attributes['aria-label'],'Edit Golden hour lookout');
 elements.cost.value='all';elements.cost.emit('change');
 assert.deepEqual(activityNames(),['Golden hour lookout','Breakfast at Sol House','Tile & light gallery','Harbor promenade']);
 elements.add.click();form.elements.name.value='   ';form.emit('submit');assert.ok(elements.editor.open);assert.match(elements['dialog-error'].textContent,/Enter a valid/);elements.cancel.click();
});

test('clear filters returns focus and a conflicting addition flags both visits',()=>{
  elements.query.value='missing';elements.query.emit('input');assert.equal(activityNames().length,0);
  elements.clear.click();assert.equal(active,elements.query);assert.equal(activityNames().length,4);
  elements.add.click();form.elements.name.value='Harbor tour';form.emit('submit');
  assert.match(elements.conflicts.textContent,/2 activities/);
  byLabel('Remove Harbor tour').click();assert.equal(elements.conflicts.hidden,true);
});

test('a filtered-out save prompts for clearing filters without losing the edit',()=>{
  elements.query.value='garden';elements.query.emit('input');
  elements.add.click();form.elements.name.value='Boat ride';form.emit('submit');
  assert.equal(active,elements.clear);assert.match(elements.status.textContent,/Clear filters/);
  elements.clear.click();assert.ok(activityNames().includes('Boat ride'));
});
