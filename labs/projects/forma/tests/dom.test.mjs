// Minimal deterministic DOM double to run state/interaction handlers without a
// browser executable. It intentionally does not claim layout or pointer tests.
import test from 'node:test';
import assert from 'node:assert/strict';
class Node{
  constructor(tag='div',id=''){this.tagName=tag;this.id=id;this.children=[];this.dataset={};this.attrs={};this.listeners={};this.style={setProperty:(k,v)=>{this.style[k]=v}};this.classes=new Set;this.classList={toggle:(k,on)=>{if(on===undefined)on=!this.classes.has(k);if(on)this.classes.add(k);else this.classes.delete(k)},add:k=>this.classes.add(k),remove:k=>this.classes.delete(k)};this.textContent='';this.value='';this.checked=false}
  append(...xs){this.children.push(...xs)} prepend(...xs){this.children.unshift(...xs)} replaceChildren(...xs){this.children=xs}
  setAttribute(k,v){this.attrs[k]=String(v);if(k==='class')this.classes=new Set(v.split(' '));if(k==='id')this.id=v}
  getAttribute(k){return this.attrs[k]??null}
  addEventListener(k,cb){(this.listeners[k]??=[]).push(cb)}
  fire(k,extra={}){const e={preventDefault(){},button:0,pointerType:'mouse',...extra};for(const fn of this.listeners[k]??[])fn(e)}
  querySelector(sel){for(const x of this.children){if(sel.startsWith('.')&&x.classes.has(sel.slice(1)))return x;const n=x.querySelector?.(sel);if(n)return n}return null}
  focus(){document.activeElement=this;this.fire('focus')}
  get valueAsNumber(){return Number(this.value)}
  setPointerCapture(){}
}
const ids=new Map;
const names=['undo','redo','speed','canvas-coords','canvas','announce','construction','samples','axes','handles','point-inputs','curve-guide','curve-trace','point-at-t','tangent','metric-point','metric-length','metric-tangent','t-value','density-value','weights','t','density','toggle-construction','toggle-samples','toggle-tangent','reset','step-back','step-forward','play','download'];
for(const n of names)ids.set(n,new Node('div',n));
const $=id=>ids.get(id);
for(const n of ['toggle-construction','toggle-samples','toggle-tangent'])$(n).checked=true;
Object.assign($('t'),{min:0,max:1,value:.45});Object.assign($('density'),{min:6,max:60,value:24});
const presets=['sweep','wave','loop'].map(n=>{const node=new Node('button');node.dataset.preset=n;node.textContent=n;return node});
globalThis.document={getElementById:$,createElement:t=>new Node(t),createElementNS:(_,t)=>new Node(t),querySelectorAll:s=>s==='.preset'?presets:[],activeElement:null};
globalThis.requestAnimationFrame=fn=>{globalThis.nextFrame=fn;return 1};
globalThis.cancelAnimationFrame=()=>{};
await import('../app.mjs');
const field=(i,key)=>$('point-inputs').children[i].children[key==='x'?1:2];
test('initial drawing has four handles, 23 samples, 4 weights',()=>{
 assert.equal($('handles').children.length,4);assert.equal($('samples').children.length,23);assert.equal($('weights').children.length,4);assert.equal(presets[0].attrs['aria-pressed'],'true');assert.equal($('t-value').value,'0.45')
});
test('presets, parameter and display controls respond',()=>{
 presets[1].fire('click');assert.equal(field(0,'x').value,98);assert.equal(presets[1].attrs['aria-pressed'],'true');
 $('step-forward').fire('click');assert.equal($('t-value').value,'0.50');
 $('toggle-construction').checked=false;$('toggle-construction').fire('change');assert.equal($('construction').children.length,0);
 $('density').value=12;$('density').fire('input');assert.equal($('samples').children.length,11);
 $('toggle-tangent').checked=false;$('toggle-tangent').fire('change');assert.equal($('tangent').attrs.visibility,'hidden');
 $('toggle-samples').checked=false;$('toggle-samples').fire('change');assert.equal($('samples').children.length,0)
});
test('keyboard and number-input edit coordinates and clear preset selection',()=>{
 $('handles').children[0].fire('keydown',{key:'ArrowRight',shiftKey:true});assert.equal(field(0,'x').value,108);assert.ok(presets.every(x=>x.attrs['aria-pressed']==='false'));
 field(0,'y').focus();field(0,'y').value='800';field(0,'y').fire('change');assert.equal(field(0,'y').value,416)
});
test('reset and animation',()=>{
 $('reset').fire('click');assert.equal(field(0,'x').value,104);assert.equal($('samples').children.length,23);assert.equal($('t-value').value,'0.45');
 $('play').fire('click');assert.equal($('play').attrs['aria-pressed'],'true');nextFrame(100);nextFrame(580);assert.equal($('t-value').value,'0.55');$('play').fire('click');assert.equal($('play').attrs['aria-pressed'],'false')
})

test('two-axis handles expose accurate button semantics and coordinates',()=>{
 $('reset').fire('click');
 const handles=$('handles').children;
 assert.equal(handles[0].attrs.role,'button');
 assert.equal(handles[1].attrs['aria-pressed'],'true');
 assert.match(handles[0].attrs['aria-label'],/x 104, y 342/);
 handles[0].fire('keydown',{key:'Enter'});
 assert.equal(handles[0].attrs['aria-pressed'],'true');
 assert.equal(handles[1].attrs['aria-pressed'],'false');
 handles[0].fire('keydown',{key:'ArrowUp'});
 assert.match(handles[0].attrs['aria-label'],/x 104, y 341/);
 assert.equal(handles[0].listeners.lostpointercapture.length,1);
});

test('a shape edit can be undone, redone, or replaced without losing t',()=>{
 $('reset').fire('click');presets[2].fire('click');
 $('step-forward').fire('click');
 $('undo').fire('click');assert.equal(field(0,'x').value,104);assert.equal($('t-value').value,'0.50');
 $('redo').fire('click');assert.equal(field(0,'x').value,254);
 $('undo').fire('click');$('handles').children[0].fire('keydown',{key:'ArrowRight'});
 assert.equal($('redo').disabled,true);assert.match($('canvas-coords').textContent,/105,/);
 $('canvas').fire('keydown',{key:'z',ctrlKey:true});
 assert.equal(field(0,'x').value,104);
});
test('playback speed can change during playback without jumping',()=>{
 $('reset').fire('click');$('speed').fire('click');$('play').fire('click');nextFrame(100);nextFrame(580);
 assert.equal($('t-value').value,'0.65');
 $('speed').fire('click');nextFrame(600);nextFrame(1080);assert.equal($('t-value').value,'0.70');
 $('reset').fire('click');assert.equal($('speed').textContent,'1×');
});
