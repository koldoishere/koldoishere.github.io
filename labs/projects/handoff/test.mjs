import assert from 'node:assert/strict';
import {initial,defaultTokens,load,validateSpec,upsert,toggle,filter,metrics,nextId,contrast,validHex,markdown,reconcileCriteria,requiresWork,cssTokens} from './model.mjs';
let count=0;function test(name,fn){fn();console.log('PASS',name);count++}
test('six seed specs with valid unique IDs',()=>{const s=initial();assert.equal(s.length,6);assert.equal(new Set(s.map(x=>x.id)).size,6);assert(s.every(validateSpec))});
test('filter matches status, title and criteria',()=>{const s=initial();assert.equal(filter(s,'Review','').length,2);assert.equal(filter(s,'Ready','input').length,1);assert.equal(filter(s,'All','focus ring').length,1);assert.equal(filter(s,'Draft','command').length,0)});
test('immutable upsert and new ID',()=>{const s=initial();let id=nextId(s);assert.equal(id,'HF-07');const next=upsert(s,{id,title:'New',kind:'Forms',status:'Draft',summary:'x',criteria:[]});assert.equal(next.length,7);assert.equal(s.length,6);assert.equal(upsert(next,{...next.at(-1),title:'Edited'}).at(-1).title,'Edited')});
test('invalid spec rejected',()=>{assert.equal(validateSpec({id:'a',title:'',kind:'Forms',status:'Draft'}),null);assert.equal(validateSpec({id:'a',title:'good',kind:'Other',status:'Draft'}),null)});
test('criterion toggle updates metrics, preserves original',()=>{const s=initial(),a=metrics(s),next=toggle(s,'HF-01',2);assert.equal(s[0].criteria[2].done,false);assert.equal(next[0].criteria[2].done,true);assert.equal(metrics(next).done,a.done+1);assert.equal(a.ready,2)});
test('roundtrip and corrupt/local token recovery',()=>{const data={specs:initial(),tokens:defaultTokens()};assert.deepEqual(load(JSON.stringify(data)),data);assert.equal(load('no').specs.length,6);assert.deepEqual(load(JSON.stringify({specs:[],tokens:{ink:'bad'}})),{specs:[],tokens:defaultTokens()});assert.equal(load(JSON.stringify({specs:[data.specs[0],data.specs[0]]})).specs.length,6)});
test('contrast known extremes and symmetry',()=>{assert.equal(contrast('#000000','#FFFFFF'),21);assert.equal(contrast('#000000','#000000'),1);assert.equal(contrast('#FFFFFF','#000000'),21);assert.equal(contrast('bad','#ffffff'),null);assert(validHex('#00ff00'));assert(!validHex('#BEF'))});
test('markdown includes checked tasks and tokens',()=>{const m=markdown(initial(),defaultTokens());assert(m.includes('- [x] Opens with the keyboard shortcut'));assert(m.includes('- [ ] Returns focus to opener on close'));assert(m.includes('accent: #5D35F5'));assert(!markdown([{...initial()[0],title:'<script>'}],defaultTokens()).includes('<script>'))});
test('criteria reconciliation preserves individual duplicate completion states',()=>{const prior=[{text:'Same',done:false},{text:'Other',done:true},{text:'Same',done:true}];assert.deepEqual(reconcileCriteria(prior,['Same','Same','Other','Same','New']),[{text:'Same',done:false},{text:'Same',done:true},{text:'Other',done:true},{text:'Same',done:false},{text:'New',done:false}]);assert.deepEqual(reconcileCriteria(undefined,['New']),[{text:'New',done:false}])});
test('incomplete view handles missing criteria and completed items',()=>{
  const s=initial();
  assert.equal(s.filter(requiresWork).length,4);
  assert(requiresWork({...s[0],criteria:[]}));
  assert.equal(toggle(s,'HF-01',2).filter(requiresWork).length,3);
  assert.equal(filter(s,'Ready','').filter(requiresWork).length,0);
});
test('CSS export follows current values and includes safe fallbacks',()=>{
  const text=cssTokens({...defaultTokens(),accentText:'#0033bb',ink:'bad',extra:'bad'});
  assert.match(text,/--accent-text: #0033BB;/);
  assert.match(text,/--ink: #171717;/);
  assert.equal(text.split(';').length-1,4);assert(!text.includes('bad'));
});
console.log(count+' deterministic model tests passed');
