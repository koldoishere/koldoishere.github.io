import test from 'node:test';import assert from 'node:assert/strict';
class FakeEl{constructor(tag='div'){this.tagName=tag;this.children=[];this.value='';this.style={setProperty(k,v){this[k]=v}};this.attrs={};this.events={};this.dataset={};this.textContent='';} append(...els){this.children.push(...els)} replaceChildren(...els){this.children=els} setAttribute(k,v){this.attrs[k]=v} removeAttribute(k){delete this.attrs[k]} addEventListener(name,fn){(this.events[name]||=[]).push(fn)} fire(name){for(const fn of this.events[name]||[])fn({target:this,preventDefault(){}})}focus(){this.focused=true}}
test('application actions through synthetic DOM',async()=>{
 const ids=Object.fromEntries(['best','sample','summary','art','status','swatches','fg','bg','swap','ratio','ratio-icon','checks','suggest','preview','reset','shuffle','export-css','export-json'].map(id=>[id,new FakeEl()]));
 const preset=new FakeEl('button');preset.dataset.preset='night';
 global.document={getElementById:id=>ids[id],createElement:t=>new FakeEl(t),querySelectorAll:()=>[preset],body:new FakeEl()};
 const storage=new Map();global.localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)};
 await import('./app.mjs');
 assert.equal(ids.swatches.children.length,5);
 assert.equal(ids.checks.children.length,5);
 const fgHex=ids.swatches.children[0].children[1].children[1];
 fgHex.value='#bbb';fgHex.fire('change');assert.equal(fgHex.value,'#BBBBBB');assert.ok(ids.suggest.children[1]);
 ids.suggest.children[1].fire('click');assert.match(ids.suggest.children[0].textContent,/meets AA/);
 fgHex.value='zzz';fgHex.fire('change');assert.equal(fgHex.attrs['aria-invalid'],'true');const err=ids.swatches.children[0].children[1].children[2];assert.equal(err.hidden,false);assert.equal(fgHex.attrs['aria-describedby'],err.id);fgHex.value='#abc';fgHex.fire('change');assert.equal(err.hidden,true);assert.equal(fgHex.attrs['aria-invalid'],undefined);
 ids.reset.fire('click');assert.equal(fgHex.value,'#342B86');
 ids.swap.fire('click');assert.equal(ids.fg.value,'1');assert.equal(ids.bg.value,'0');
 ids.fg.value='0';ids.fg.fire('change');assert.equal(ids.bg.value,'1');
 preset.fire('click');assert.equal(fgHex.value,'#E0E6FF');assert.equal(ids.preview.style.background,'#161C34');
 const persisted=JSON.parse(storage.get('mosaic-palette-v1'));assert.equal(persisted.palette[0],'#E0E6FF');
 assert.equal(ids.art.style['--purple'],'#E0E6FF');
 ids.swatches.children[2].children[2].children[0].fire('click');
 assert.equal(ids.fg.value,'2');
 ids.swatches.children[2].children[2].children[1].fire('click');
 assert.equal(ids.bg.value,'2');assert.equal(ids.fg.value,'1');
 ids.best.fire('click');
 assert.equal(ids.fg.value,'0');assert.equal(ids.bg.value,'1');
 assert.equal(ids.sample.style.background,'#161C34');
 assert.match(ids.summary.textContent,/AA for normal text/);
});
