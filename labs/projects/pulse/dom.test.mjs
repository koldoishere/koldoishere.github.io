import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
let focused;
const html=fs.readFileSync(new URL('index.html',import.meta.url),'utf8');
class Node{constructor(tag='div'){this.tagName=tag;this.children=[];this.attrs={};this.style={};this.dataset={};this.events={};this.hidden=false;this.value='';this.textContent='';this.open=false}append(...nodes){this.children.push(...nodes)}replaceChildren(...nodes){this.children=nodes}setAttribute(k,v){this.attrs[k]=String(v)}addEventListener(k,v){this.events[k]=v}click(){this.events.click?.({preventDefault(){}})}emit(k){this.events[k]?.({preventDefault(){}})}focus(){focused=this}showModal(){this.open=true}close(){this.open=false}}
const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
const map=Object.fromEntries(ids.map(k=>[k,new Node()]));map.sort.value='name'; map['session-type'].value='All';
const controls=[...html.matchAll(/data-status="([^"]+)"/g)].map(m=>{let n=new Node('button');n.dataset.status=m[1];return n});const days=[...html.matchAll(/data-day="([^"]+)"/g)].map(m=>{let n=new Node('button');n.dataset.day=m[1];return n});
let saved=null;globalThis.localStorage={getItem:()=>saved,setItem:(k,v)=>saved=v};globalThis.document={getElementById:id=>map[id]??null,createElement:tag=>new Node(tag),querySelectorAll:sel=>sel==='[data-status]'?controls:days};globalThis.window={print:()=>{}};
const priorSet=globalThis.setTimeout;globalThis.setTimeout=()=>1;
await import('./app.mjs');
test('all DOM IDs unique and JS refs exist',()=>{assert.equal(new Set(ids).size,ids.length);const code=fs.readFileSync(new URL('app.mjs',import.meta.url),'utf8');for(const match of code.matchAll(/\$\('([^']+)'\)/g))assert.ok(map[match[1]],'missing '+match[1]);for(const match of html.matchAll(/\bfor="([^"]+)"/g))assert.ok(map[match[1]])});
test('initial dashboard and local filter events',()=>{assert.equal(map.total.textContent,8);assert.equal(map.rate.textContent,'63%');assert.equal(map['guest-list'].children.length,8);controls[2].click();assert.equal(map['guest-list'].children.length,2);assert.equal(controls[2].attrs['aria-pressed'],'true');controls[0].click();map.query.value='Design';map.query.emit('input');assert.equal(map['guest-list'].children.length,2);map.query.value='';map.query.emit('input')});
test('add, edit, delete actual UI handler',()=>{map['add-guest'].click();assert.ok(map['guest-dialog'].open);map['guest-name'].value='Avery Fiction';map['guest-role'].value='Testing';map['guest-status'].value='Waiting';map['guest-form'].emit('submit');assert.equal(map.total.textContent,9);assert.equal(focused,map['add-guest']);assert.equal(JSON.parse(saved).length,9);const record=map['guest-list'].children.find(tr=>tr.children[0].textContent==='Avery Fiction');record.children[3].children[0].click();assert.equal(map['guest-name'].value,'Avery Fiction');map['guest-status'].value='Confirmed';map['guest-form'].emit('submit');assert.equal(map.confirmed.textContent,6);assert.equal(focused,map['guest-list'].children.find(tr=>tr.children[0].textContent==='Avery Fiction').children[3].children[0]);map['guest-list'].children.find(tr=>tr.children[0].textContent==='Avery Fiction').children[3].children[0].click();map['delete-guest'].click();assert.equal(map.total.textContent,8);assert.equal(focused,map['add-guest'])});
test('whitespace name yields inline error and recovers',()=>{map['add-guest'].click();map['guest-name'].value='   ';map['guest-form'].emit('submit');assert.equal(map['guest-dialog'].open,true);assert.equal(map['guest-error'].hidden,false);assert.equal(map['guest-name'].attrs['aria-invalid'],'true');assert.equal(focused,map['guest-name']);map['guest-name'].value='New sample';map['guest-name'].emit('input');assert.equal(map['guest-error'].hidden,true);assert.equal(map['guest-name'].attrs['aria-invalid'],'false');map['close-guest'].click()});
test('day, type, invite and reset',()=>{assert.equal(map.agenda.children.length,5);days[1].click();assert.equal(map.agenda.children.length,3);map['session-type'].value='Workshop';map['session-type'].emit('change');assert.equal(map.agenda.children.length,1);days[2].click();assert.equal(map.agenda.children[0].textContent,'No sessions of this type on this day.');map['preview-top'].click();assert.ok(map['invite-dialog'].open);map['close-invite'].click();assert.equal(map['invite-dialog'].open,false);map.reset.click();assert.ok(map['reset-dialog'].open);map['confirm-reset'].click();assert.equal(map.total.textContent,8)});
test.after(()=>{globalThis.setTimeout=priorSet});

test('overview drilldown clears conflicting queries and removal can be reversed',()=>{
 map.query.value='No match';map.query.emit('input');
 map['show-waiting'].click();
 assert.equal(map.query.value,'');assert.equal(focused,map.guestbook);
 assert.equal(controls[2].attrs['aria-pressed'],'true');
 assert.equal(map['guest-list'].children.length,2);
 const record=map['guest-list'].children[0],name=record.children[0].textContent;
 record.children[3].children[0].click();map['delete-guest'].click();
 assert.equal(map.waiting.textContent,1);assert.equal(map['undo-delete'].hidden,false);
 map['undo-delete'].click();assert.equal(map.waiting.textContent,2);
 assert.equal(map['undo-delete'].hidden,true);assert.equal(JSON.parse(saved).length,8);
 assert.equal(focused,map['guest-list'].children.find(r=>r.children[0].textContent===name).children[3].children[0]);
 map['show-confirmed'].click();assert.equal(map['guest-list'].children.length,5);
 map['show-all'].click();assert.equal(map['guest-list'].children.length,8);
});
