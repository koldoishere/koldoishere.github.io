import assert from 'node:assert/strict';
import fs from 'node:fs';
class Element{
 constructor(tag='div'){this.tag=tag;this.children=[];this.dataset={};this.attributes={};this.value='';this.style={setProperty(){}};this.classList={toggle(){}};this.listeners={};this.innerHTML='';this.disabled=false}
 append(...c){this.children.push(...c)}
 replaceChildren(...c){this.children=c}
 setAttribute(k,v){this.attributes[k]=v}
 addEventListener(k,fn){this.listeners[k]=fn}
 focus(){document.activeElement=this;this.listeners.focus?.()}
 click(){if(!this.disabled)this.onclick?.()}
}
const ids=[...fs.readFileSync(new URL('./index.html',import.meta.url),'utf8').matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
const obj=Object.fromEntries(ids.map(id=>[id,new Element()]));
globalThis.document={getElementById:id=>obj[id],createElement:t=>new Element(t)};
const storage={};globalThis.localStorage={getItem:k=>storage[k]??null,setItem:(k,v)=>storage[k]=v};
await import('./app.mjs');
assert.equal(obj.grid.children.length,64);
assert.equal(obj.palette.children.length,5);
assert.equal(obj.shapes.children.length,6);
assert.match(obj.preview.innerHTML,/id="threadline-preview"/);
const before=obj.grid.children[0].innerHTML;
obj.palette.children[2].children[0].click();assert.equal(document.activeElement,obj.palette.children[2].children[0]);
obj.shapes.children[4].click();assert.equal(document.activeElement,obj.shapes.children[4]);obj.grid.children[0].click();assert.equal(document.activeElement,obj.grid.children[0]);
assert.notEqual(obj.grid.children[0].innerHTML,before);
assert.equal(obj.undo.disabled,false);obj.undo.click();assert.equal(obj.grid.children[0].innerHTML,before);obj.redo.click();assert.notEqual(obj.grid.children[0].innerHTML,before);
obj.sym.value='none';obj.sym.onchange();
obj.size.value='10';obj.size.onchange();assert.equal(obj.grid.children.length,100);
obj.seed.value='123';obj.generate.click();assert.equal(obj.seed.value,123);
obj.name.value='Tester';obj.name.onchange();assert.equal(obj.patternLabel.textContent,'Tester');
obj.save.click();assert.equal(obj.saved.children.length,1);assert.equal(JSON.parse(storage['threadline.swatches.v1'])[0].name,'Tester');assert.match(obj.saved.children[0].children[0].innerHTML,/id="threadline-saved-0"/);
obj.saved.children[0].children[3].click();assert.equal(JSON.parse(storage['threadline.swatches.v1']).length,0);assert.equal(document.activeElement,obj.save);
obj.grid.children[9].focus();obj.grid.children[9].onkeydown({key:'ArrowRight',preventDefault(){}});assert.equal(document.activeElement,obj.grid.children[9]);
obj.grid.children[10].focus();obj.grid.children[10].onkeydown({key:'ArrowLeft',preventDefault(){}});assert.equal(document.activeElement,obj.grid.children[10]);
obj.grid.children[3].focus();obj.grid.children[3].onkeydown({key:'ArrowUp',preventDefault(){}});assert.equal(document.activeElement,obj.grid.children[3]);
obj.grid.children[97].focus();obj.grid.children[97].onkeydown({key:'ArrowDown',preventDefault(){}});assert.equal(document.activeElement,obj.grid.children[97]);
obj.repeat.value='3';obj.repeat.oninput();assert.equal(obj.repeatOut.textContent,'3 × 3');

obj.random.click();assert.equal(obj.seed.value,124);
obj.preset.value='2';obj.preset.onchange();assert.equal(obj.preset.value,'2');
obj.palette.children[0].children[1].value='#000000';obj.palette.children[0].children[1].onchange();
assert.equal(obj.preset.value,'-1');
obj.undo.click();assert.equal(obj.preset.value,'2');
obj.grid.children[0].listeners.pointerenter({pointerType:'mouse'});
obj.grid.children[0].listeners.pointerleave();
obj.canvas.listeners.keydown({ctrlKey:true,preventDefault(){},key:'z'});
assert.equal(obj.preset.value,'0');
obj.canvas.listeners.keydown({ctrlKey:true,shiftKey:true,preventDefault(){},key:'Z'});
assert.equal(obj.preset.value,'2');
obj.grid.children[4].click();
const lastCell=obj.grid.children[4];
obj.canvas.listeners.keydown({target:lastCell,ctrlKey:true,preventDefault(){},key:'z'});
assert.equal(document.activeElement,obj.grid.children[4]);
assert.notEqual(document.activeElement,lastCell);
localStorage.setItem=()=>{throw Error('Unavailable')};
obj.save.click();assert.match(obj.status.textContent,/session only/);
for(let i=1;i<24;i++)obj.save.click();
assert.equal(obj.saved.children.length,24);
const oldest=obj.saved.children.at(-1);
obj.save.click();
assert.match(obj.status.textContent,/Collection full/);
assert.equal(obj.saved.children.at(-1),oldest);
console.log('Threadline interaction, history, palette and storage checks passed.');
