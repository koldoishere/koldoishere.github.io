import test from 'node:test';
import assert from 'node:assert/strict';
import {createTimer,remaining,start,pause,tick,reset,format,validateTimebox,sortBoxes,stats,createSession,restorePlan} from './model.mjs';
test('timer uses elapsed clock',()=>{const t=start(createTimer(25),1000);assert.equal(remaining(t,16000),1485000);assert.equal(remaining(t,9999999),0)});
test('pause freezes time then resume uses remaining',()=>{let t=start(createTimer(5),1000);t=pause(t,61000);assert.equal(remaining(t,2000000),240000);t=start(t,100000);assert.equal(remaining(t,101000),239000)});
test('finish is idempotent',()=>{const t=tick(start(createTimer(1),0),60000);assert.equal(t.state,'complete');assert.equal(tick(t,90000),t);assert.equal(start(t,90000),t)});
test('reset restores selected duration and label',()=>{assert.deepEqual(reset(pause(start(createTimer(50,'Task'),0),1000)),createTimer(50,'Task'))});
test('formatter handles zero and fractional seconds',()=>{assert.equal(format(0),'00:00');assert.equal(format(1500000),'25:00');assert.equal(format(1),'00:01');assert.equal(format(-1),'00:00')});
test('timeboxes accept valid bounded data',()=>{assert.deepEqual(validateTimebox('  Read  ','09:00','25'),{title:'Read',startTime:'09:00',duration:25});for(const data of [['','09:00',25],['Task','24:00',25],['Task','09:60',25],['Task','09:00',181],['Task','09:00',0],['Task','09:00',1.5]])assert.equal(validateTimebox(...data),null)});
test('sort keeps original array unchanged',()=>{const a=[{startTime:'16:00'},{startTime:'09:00'}];assert.equal(sortBoxes(a)[0].startTime,'09:00');assert.equal(a[0].startTime,'16:00')});
test('statistics exclude breaks and session receipt has deterministic timestamp',()=>{const focus=createSession(createTimer(25,'Example'),0),br=createSession(createTimer(5,'Break','break'),10000);assert.deepEqual(stats([br,focus]),{minutes:25,count:1,last:focus});assert.equal(focus.finishedAt,'1970-01-01T00:00:00.000Z');assert.deepEqual(stats([]),{minutes:0,count:0,last:null})});

test('legacy plan recovery canonicalizes duration and rejects duplicate/malformed rows',()=>{
 const raw={boxes:[{id:'x',title:'Read',startTime:'09:00',duration:'25'}, {id:'x',title:'Duplicate',startTime:'09:00',duration:15}, {id:'y',startTime:'10:00',duration:10}],history:[]};
 assert.deepEqual(restorePlan(JSON.stringify(raw),0).boxes,[{id:'x',title:'Read',startTime:'09:00',duration:25,done:false}]);
 assert.equal(validateTimebox(undefined,'09:00',25),null);
});
test('running timer restores elapsed deadline, including closed-tab expiry',()=>{
 const original=start(createTimer(5),1000);
 const stored=JSON.stringify({boxes:[],history:[],timer:original,selectedBoxId:'custom'});
 const restored=restorePlan(stored,61000);
 assert.equal(restored.selectedBoxId,'custom');
 assert.equal(remaining(restored.timer,61000),240000);
 const later=restorePlan(stored,400000);
 const completed=tick(later.timer,400000);
 assert.equal(completed.state,'complete');
 assert.equal(tick(completed,400001),completed);
 assert.equal(createSession(completed,later.timer.deadline).finishedAt,'1970-01-01T00:05:01.000Z');
});
test('paused timer restores remaining time, invalid saved timer resets',()=>{
 const p=pause(start(createTimer(5),1000),61000);
 const restored=restorePlan({boxes:[],history:[],timer:p},500000);
 assert.equal(remaining(restored.timer,500000),240000);
 assert.deepEqual(restorePlan({timer:{...p,remainingMs:1e20}},0).timer,createTimer());
});

test('play starts a timebox, resumes it, protects a running deadline and restarts a finished box',async()=>{
 const {launchBox}=await import('./model.mjs');
 const box={id:'b',duration:10,title:'Read'};
 const fresh=launchBox(box,createTimer(),null,1000);
 assert.equal(fresh.deadline,601000);
 assert.equal(launchBox(box,fresh,'b',5000),fresh);
 const resumed=launchBox(box,pause(fresh,61000),'b',121000);
 assert.equal(resumed.deadline,661000);
 const finished=tick(resumed,661000);
 assert.equal(launchBox(box,finished,'b',700000).deadline,1300000);
});
