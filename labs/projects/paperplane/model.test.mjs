import test from 'node:test';import assert from 'node:assert/strict';import{seed,clean,load,makeField,move,validate,schema,cleanOptions,previewIds}from'./model.mjs';
test('seed has four distinct valid fields',()=>{const s=seed();assert.equal(s.fields.length,4);assert.equal(new Set(s.fields.map(f=>f.id)).size,4)});
test('invalid persisted data restore sample',()=>{assert.deepEqual(load('{'),seed());assert.deepEqual(load('null'),seed())});
test('sanitise labels types and duplicate IDs',()=>{const s=clean({title:3,description:'x'.repeat(400),fields:[{id:'foo',label:'a'.repeat(100),type:'unknown'},{id:'foo',type:'email'}]});assert.equal(s.title,'Untitled form');assert.equal(s.description.length,240);assert.equal(s.fields[0].type,'text');assert.equal(s.fields[0].label.length,90);assert.notEqual(s.fields[0].id,s.fields[1].id)});
test('unique added field and movement',()=>{const s=seed();let f=makeField(s);s.fields.push(f);assert.notEqual(makeField(s).id,f.id);assert.equal(move(s.fields,f.id,-1)[3].id,f.id);assert.deepEqual(move(s.fields,s.fields[0].id,-1),s.fields)});
test('options trim deduplicate and limit',()=>{assert.deepEqual(cleanOptions(' x \nx\n\ny'),['x','y']);assert.equal(cleanOptions(Array.from({length:25},(_,i)=>'choice '+i)).length,20)});
test('required text and optional empty',()=>{assert.match(validate({type:'text',required:true},'  '),/required/);assert.equal(validate({type:'text',required:false},''),'')});
test('email, options, and checkbox validation',()=>{assert.ok(validate({type:'email',required:true},'bad'));assert.equal(validate({type:'email'},'x@example.com'),'');assert.ok(validate({type:'select',options:['x']},'y'));assert.equal(validate({type:'select',options:['x']},'x'),'');assert.ok(validate({type:'checkbox',required:true},false));assert.equal(validate({type:'checkbox',required:true},true),'')});
test('schema excludes answer data and non-dropdown options',()=>{let s=seed();s.fields[0].answer='not included';const output=schema(s);assert.equal(output.schemaVersion,1);assert.equal('answer' in output.fields[0],false);assert.equal('options' in output.fields[0],false);assert.deepEqual(output.fields[2].options,['Brand identity','Website','Something else'])});

test('duplicate 40-character IDs remain stable across draft restoration',()=>{const id='a'.repeat(40);const first=clean({fields:Array.from({length:30},()=>({id}))});assert.equal(new Set(first.fields.map(f=>f.id)).size,30);assert(first.fields.every(f=>f.id.length<=40));assert.deepEqual(load(JSON.stringify(first)),first)});
test('preview input and error IDs cannot collide for valid field IDs',()=>{const ids=['a','a-error','error-a','preview-error','new-1'];const all=ids.flatMap(x=>Object.values(previewIds(x)));assert.equal(new Set(all).size,all.length)});
test('required dropdown without options gets builder-specific validation',()=>{assert.match(validate({type:'select',required:true,options:[]},''),/Add at least one/);assert.equal(validate({type:'select',required:false,options:[]},''),'')});

import {duplicateField} from './model.mjs';
test('duplicate inserts an independent dropdown immediately after its source and respects the limit',()=>{
 const model=seed();const copy=duplicateField(model,'f3');
 assert.equal(copy,model.fields[3]);assert.notEqual(copy.id,'f3');
 assert.deepEqual(copy.options,model.fields[2].options);copy.options.pop();
 assert.equal(model.fields[2].options.length,3);assert.equal(copy.required,true);
 assert.equal(duplicateField(model,'invalid'),null);
 for(let i=0;i<40;i++)duplicateField(model,'f3');
 assert.equal(model.fields.length,30);assert.equal(duplicateField(model,'f3'),null);
 assert.equal(new Set(model.fields.map(f=>f.id)).size,30);
});
test('draft ids cannot shadow preview form UI elements',()=>{
 for(const id of ['form','title','fields','form-title','form-description','result','stage'])assert.notEqual(previewIds(id).inputId,'preview-'+id);
});

test('studio events preserve sample answers on edits, keep copies blank and avoid saving answers',async()=>{
 const {readFileSync}=await import('node:fs');
 const html=readFileSync(new URL('./index.html',import.meta.url),'utf8');
 class Node{
   constructor(tag){this.tag=tag;this.type=tag==='select'?'select-one':tag;this.value='';this.dataset={};this.events={};this.children=[];this.attributes={};}
   append(...nodes){this.children.push(...nodes)}
   prepend(node){this.children.unshift(node)}
   replaceChildren(...nodes){this.children=nodes}
   setAttribute(k,v){this.attributes[k]=v}
   removeAttribute(k){delete this.attributes[k]}
   addEventListener(k,f){this.events[k]=f}
   fire(type){this.events[type]({target:this,preventDefault(){}})}
   focus(){document.activeElement=this}
   select(){}
   find(id){if(this.id===id)return this;for(const child of this.children){const hit=child.find(id);if(hit)return hit}}
   querySelectorAll(){return []}
 }
 const ui=Object.fromEntries([...html.matchAll(/id="([^"]+)"/g)].map(m=>[m[1],new Node()]));
 let saved;
 globalThis.localStorage={getItem:()=>null,setItem:(key,value)=>saved=value};
 globalThis.document={getElementById:id=>ui[id]??ui['preview-fields'].find(id),createElement:tag=>new Node(tag)};
 try{
   await import('./app.mjs');
   const answer=id=>document.getElementById('preview-'+id);
   answer('f1').value='Fictional example';
   ui['field-label'].value='Display name';ui['field-label'].fire('input');
   assert.equal(answer('f1').value,'Fictional example');
   ui['duplicate-field'].fire('click');
   assert.equal(ui['preview-fields'].children.length,5);
   assert.equal(answer('new-1').value,'');assert.equal(answer('f1').value,'Fictional example');
   assert.equal(document.activeElement,ui['field-label']);
   assert.ok(!saved.includes('Fictional example'));
   ui['preview-form'].fire('submit');assert.equal(document.activeElement,answer('new-1'));
   ui['remove-field'].fire('click');assert.equal(ui['preview-fields'].children.length,4);
   assert.equal(answer('f1').value,'Fictional example');
 }finally{delete globalThis.document;delete globalThis.localStorage}
});
