import test from 'node:test';import assert from 'node:assert/strict';
import{MAX_GUESTS,seed,normalizeGuest,parseGuests,counts,filterGuests,upsert,remove,csvCell,exportCSV,sessionsFor}from './model.mjs';
test('initial counts',()=>assert.deepEqual(counts(seed()),{Confirmed:5,Waiting:2,Declined:1,total:8,confirmedRate:63}));
test('empty rates',()=>assert.equal(counts([]).confirmedRate,0));
test('filter and sorting',()=>{assert.equal(filterGuests(seed(),{status:'Waiting'}).length,2);assert.equal(filterGuests(seed(),{query:'research'}).length,2);assert.equal(filterGuests(seed(),{sort:'status'}).at(-1).status,'Declined')});
test('CRUD immutable and normalized',()=>{let initial=seed(),next=upsert(initial,{id:'new',name:'  Fiction ',role:'',status:'Waiting'});assert.equal(initial.length,8);assert.equal(next.length,9);assert.equal(next.at(-1).name,'Fiction');assert.equal(next.at(-1).role,'Guest');assert.equal(remove(next,'new').length,8);assert.equal(upsert(initial,{...initial[0],status:'Declined'})[0].status,'Declined')});
test('invalid input',()=>{for(const x of [{id:'a',name:'',status:'Waiting'},{id:'x',name:'a',status:'X'},{id:'',name:'a',status:'Waiting'}])assert.throws(()=>normalizeGuest(x))});
test('storage validation',()=>{assert.deepEqual(parseGuests(JSON.stringify(seed())),seed());assert.deepEqual(parseGuests('{bad'),seed());assert.deepEqual(parseGuests(JSON.stringify([seed()[0],seed()[0]])),seed());assert.deepEqual(parseGuests('[]'),[])});
test('CSV formula and escaping',()=>{assert.equal(csvCell('  =1+1'),'"\'  =1+1"');assert.equal(csvCell('@x'),'"\'@x"');assert.equal(csvCell('a"b'),'"a""b"');assert.ok(exportCSV(seed()).startsWith('"Fictional guest","Role","RSVP"'));assert.ok(exportCSV(seed()).endsWith('\r\n'))});
test('schedule filters',()=>{assert.equal(sessionsFor(0).length,5);assert.equal(sessionsFor(1,'Workshop').length,1);assert.equal(sessionsFor(2,'Workshop').length,0)});

test('guest capacity prevents accepted entries being lost on reload',()=>{const full=Array.from({length:MAX_GUESTS},(_,i)=>({id:'guest'+i,name:'Sample '+i,role:'Guest',status:'Waiting'}));assert.equal(parseGuests(JSON.stringify(full)).length,MAX_GUESTS);assert.throws(()=>upsert(full,{id:'overflow',name:'Extra Sample',status:'Waiting'}),/supports up to/);assert.equal(upsert(full,{...full[0],status:'Confirmed'}).length,MAX_GUESTS)});
test('malformed nonstring persisted identity fields rejected',()=>{assert.throws(()=>normalizeGuest({id:'x',name:{},status:'Waiting'}));assert.throws(()=>normalizeGuest({id:123,name:'Sample',status:'Waiting'}))});
