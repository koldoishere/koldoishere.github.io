import assert from 'node:assert/strict';
import test from 'node:test';
import {initialState,restore,summary,select,move,portion,csv,validActivity,formatDuration} from './model.mjs';
test('sample trip valid and totals accurate',()=>{const s=initialState();assert.equal(s.activities.length,10);assert.ok(s.activities.every(validActivity));assert.deepEqual(summary(s.activities),{count:10,cost:110,minutes:860})});
test('filter by day, price and time',()=>{const a=initialState().activities;assert.deepEqual(select(a,{day:'one',cost:'free',time:'morning'}).map(x=>x.id),['a']);assert.deepEqual(select(a,{day:'one',query:'tile'}).map(x=>x.id),['c']);assert.equal(portion('17:00'),'evening')});
test('reorder is immutable and same-day only',()=>{const a=initialState().activities;const b=move(a,'b',-1);assert.equal(b[0].id,'b');assert.equal(a[0].id,'a');assert.equal(move(a,'e',-1),a);assert.equal(move(a,'j',1),a)});
test('local data recovery rejects malformed, bad time and duplicate IDs',()=>{assert.deepEqual(restore('bad'),initialState());const s=initialState();s.activities[0].start='99:00';assert.deepEqual(restore(JSON.stringify(s)),initialState());const x=initialState();x.activities.push({...x.activities[0]});assert.deepEqual(restore(JSON.stringify(x)),initialState());const t=initialState();t.day='two';assert.deepEqual(restore(JSON.stringify(t)),t)});
test('CSV escapes quotes and neutralizes spreadsheet formula injection',()=>{const a=initialState().activities[0];let out=csv([{...a,name:'=1+1',note:'two "words"'}]);assert.ok(out.includes("'=1+1"));assert.ok(out.includes('two ""words""'));assert.ok(out.includes('fictional credits'));assert.ok(out.includes('\r\n'))});
test('duration and cost validation',()=>{let a=initialState().activities[0];assert.ok(!validActivity({...a,cost:-1}));assert.ok(!validActivity({...a,duration:1}));assert.equal(formatDuration(125),'2h 5m');assert.equal(formatDuration(45),'45m')})

test('filtered reorder swaps only visible same-day slots and leaves hidden items in place',()=>{const a=initialState().activities;const b=move(a,'d',-1,['a','d']);assert.deepEqual(b.slice(0,4).map(x=>x.id),['d','b','c','a']);assert.equal(move(a,'b',-1,['a','d']),a);assert.equal(move(a,'a',1,['a','e']),a)});
test('CSV guards formula prefixes after whitespace and newline-leading cells',()=>{const a=initialState().activities[0];const s=csv([{...a,name:'  =2+2',note:'\ntext',place:'\uFEFF@formula'}]);assert.ok(s.includes("'  =2+2"));assert.ok(s.includes("'\ntext"));assert.ok(s.includes("'\uFEFF@formula"))});

test('overlap detection includes nested visits and overnight stays, excludes touching times',async()=>{
  const {overlaps} = await import('./model.mjs');
  const visits = [['b','one','23:45',5],['a','one','23:30',120],['c','two','00:20',10],['d','two','01:30',90]];
  assert.deepEqual(overlaps(visits.map(([id,day,start,duration])=>({id,day,start,duration}))),new Set(['a','b','c']));
});
