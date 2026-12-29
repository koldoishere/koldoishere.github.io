'use strict';
/* Deterministic fixture for exercising app event handlers without a browser runtime.
   This is not a DOM or visual rendering substitute. */
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
const source=fs.readFileSync(path.join(__dirname,'app.js'),'utf8');
let focused=null;
class Element{
 constructor(tag='div',attributes={}){this.tagName=tag;this.attributes=attributes;this.children=[];this.style={};this.dataset={};this.value='';this.hidden=false;this.open=false;this.events={};this._text='';const classes=new Set((attributes.class||'').split(' ').filter(Boolean));this.classList={add:s=>classes.add(s),remove:s=>classes.delete(s)}}
 set textContent(s){this._text=String(s)}get textContent(){return this._text+this.children.map(c=>c.textContent).join('')}
 setAttribute(k,v){this.attributes[k]=String(v)}
 removeAttribute(k){delete this.attributes[k]}
 append(...elements){this.children.push(...elements);elements.forEach(e=>{e.parent=this})}
 replaceChildren(...els){this.children=[];this.append(...els)}
 addEventListener(t,cb){this.events[t]=cb}
 click(){if(this.onclick)this.onclick();if(this.events.click)this.events.click()}
 focus(){focused=this}
 showModal(){this.open=true}
 close(){this.open=false}
 remove(){if(this.parent)this.parent.children=this.parent.children.filter(x=>x!==this)}
 closest(tag){return this.parent}
}
const ids=Object.fromEntries([...html.matchAll(/<([\w-]+)[^>]*\bid="([^"]+)"/g)].map(m=>[m[2],new Element(m[1])]));
for(const [id,v] of [['reduction','15'],['month','2027-01'],['category-filter','all']])ids[id].value=v;
const sortable=['name','category','date','amount'].map(sort=>{const b=new Element('button');b.dataset.sort=sort;b.parent=new Element('th');return b});
let dataStore={},downloadedBlob;
const document={getElementById:id=>{assert.ok(ids[id],'Missing HTML element: '+id);return ids[id]},createElement:t=>new Element(t),createElementNS:(_,t)=>new Element(t),querySelectorAll:sel=>sel==='[data-sort]'?sortable:[],body:new Element('body')};
const context={document,localStorage:{getItem:k=>dataStore[k]??null,setItem:(k,v)=>dataStore[k]=v},Intl,Date,JSON,Math,Number,Array,Set,Blob,URL:{createObjectURL:blob=>{downloadedBlob=blob;return 'blob:fixture'},revokeObjectURL(){}},crypto:{randomUUID:()=> 'unique-id'},setTimeout:()=>1,clearTimeout:()=>{},console};
function load(){vm.runInNewContext(source,context)}
const get=id=>ids[id];const value=id=>get(id).textContent;const event=id=>get(id).onclick();const submit=id=>get(id).onsubmit({preventDefault(){}});const count=()=>get('rows').children.length;
(async()=>{
load();
assert.equal(count(),11);
assert.equal(value('income-val'),'$3,400');assert.equal(value('expense-val'),'$2,023');assert.equal(value('left-val'),'$1,377');assert.equal(value('rate-val'),'41%');
assert.equal(value('scenario-savings'),'$100.05');
assert.equal(value('scenario-base'),'$667.00');assert.equal(value('scenario-after'),'$566.95');
const scope=get('scenario-scope').children;assert.equal(scope.length,4);
scope[0].click();assert.equal(value('scenario-savings'),'$43.80');assert.equal(value('scenario-after'),'$623.20');
assert.equal(scope[0].attributes['aria-pressed'],'false');
for(const button of scope.slice(1))button.click();
assert.equal(value('scenario-savings'),'$0.00');assert.equal(value('expense-val'),'$2,023');
event('scenario-reset');assert.equal(value('scenario-savings'),'$100.05');
assert.ok(scope.every(b=>b.attributes['aria-pressed']==='true'));
get('legend').children[2].click();assert.equal(count(),3);assert.equal(value('chart-total'),'$375');assert.match(value('chart-summary'),/18.5%/);assert.equal(focused,get('legend').children[2],'legend preserves matching focus after filter');
get('legend').children[2].click();assert.equal(count(),11);assert.equal(focused,get('legend').children[2],'legend preserves matching focus after toggling');
get('search').value='train';get('search').oninput();assert.equal(count(),1);
get('search').value='no match';get('search').oninput();assert.equal(get('empty').hidden,false);event('clear-filters');assert.equal(count(),11);assert.equal(focused,get('search'));
sortable[3].click();assert.equal(get('rows').children[0].children[3].textContent,'$39.00');
sortable[3].click();assert.equal(get('rows').children[0].children[3].textContent,'$1,220.00');
event('add');assert.equal(get('entry-dialog').open,true);
get('entry-name').value='   ';get('entry-category').value='Other';get('entry-amount').value='25.75';get('entry-date').value='2027-01-27';submit('entry-form');
assert.equal(get('entry-dialog').open,true);assert.equal(get('entry-error').hidden,false);assert.match(value('entry-error'),/non-blank/);assert.equal(get('entry-name').attributes['aria-invalid'],'true');assert.equal(focused,get('entry-name'));assert.equal(count(),11);
get('entry-name').value='=SUM(1,2)';get('entry-name').oninput();assert.equal(get('entry-error').hidden,true);submit('entry-form');
assert.equal(count(),12);assert.equal(value('expense-val'),'$2,048.75');assert.ok(dataStore['pocket-observatory.v1']);
load();assert.equal(count(),12);
let row=get('rows').children.find(r=>r.children[0].textContent==='=SUM(1,2)');row.children[4].children[0].click();get('entry-amount').value='99.25';submit('entry-form');
assert.equal(value('expense-val'),'$2,122.25');
assert.equal(focused,get('rows').children.find(r=>r.children[0].textContent==='=SUM(1,2)').children[4].children[0],'edit returns focus to replacement row');
event('export');assert.ok(downloadedBlob instanceof Blob);assert.match(await downloadedBlob.text(),/"'=SUM\(1,2\)"/);
row=get('rows').children.find(r=>r.children[0].textContent==='=SUM(1,2)');row.children[4].children[0].click();event('delete-entry');assert.equal(count(),11);assert.equal(focused,get('table-add'),'delete returns focus to a surviving action');
event('edit-income');get('income-input').value='2000';submit('income-form');assert.equal(value('left-val'),'-$23');
get('reduction').value='60';get('reduction').oninput();assert.equal(value('scenario-savings'),'$400.20');assert.equal(value('scenario-left'),'$377.20');
event('scenario-reset');assert.equal(value('reduction-value'),'15%');
get('month').value='2027-02';get('month').onchange();assert.equal(value('income-val'),'$3,200');get('month').value='2027-01';get('month').onchange();assert.equal(value('income-val'),'$2,000');
event('reset');event('cancel-reset');assert.equal(value('income-val'),'$2,000');event('reset');event('confirm-reset');assert.equal(value('income-val'),'$3,400');
dataStore['pocket-observatory.v1']='{"invalid":true}';load();assert.equal(value('income-val'),'$3,400');assert.equal(count(),11);
const css=fs.readFileSync(path.join(__dirname,'styles.css'),'utf8');
function luminance(hex){return [0,2,4].map(i=>parseInt(hex.slice(i,i+2),16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((s,v,i)=>s+v*[.2126,.7152,.0722][i],0)}
for(const [fg,bg] of [['59696d','fffdfa'],['59686c','fffdfa'],['59686c','f7f5ef'],['536867','fffdfa'],['596970','fffdfa'],['52675b','edf1e9']]){
 assert.ok(css.includes('#'+fg));const a=luminance(fg),b=luminance(bg);assert.ok((Math.max(a,b)+.05)/(Math.min(a,b)+.05)>=4.5,fg+' contrast against '+bg);
}
console.log('PASS: model/event/CSV/local-storage/focus/inline-validation/contrast assertions (plus HTML ID checks) with deterministic DOM fixture. Not browser or CSS render verification.');
})().catch(e=>{console.error(e);process.exit(1)});
