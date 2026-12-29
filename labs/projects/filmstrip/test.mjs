import assert from 'node:assert/strict';
import { seed,TYPES,MOODS,normalizeScene,deserialize,timeline,totalDuration,clipTime,moveScene,duplicateScene } from './model.mjs';
let checks=0;const run=(name,fn)=>{fn();checks++;console.log('PASS '+name)};
run('seed totals 27s',()=>assert.equal(totalDuration(seed),27));
run('timeline has correct offsets and end',()=>assert.deepEqual(timeline(seed).map(x=>[x.start,x.end]),[[0,8],[8,14],[14,18],[18,27]]));
run('move preserves order and input',()=>{let next=moveScene(seed,'frame-04',0);assert.deepEqual(next.map(s=>s.id),['frame-04','frame-01','frame-02','frame-03']);assert.equal(seed[0].id,'frame-01')});
run('move invalid bounds no-op',()=>assert.deepEqual(moveScene(seed,'frame-01',-1),seed));
run('duplicate preserves selected content and unique identity',()=>{let next=duplicateScene(seed,'frame-02','copy');assert.equal(next[2].id,'copy');assert.equal(next[2].duration,6);assert.equal(next[2].title,'A threshold — copy');assert.equal(seed.length,4)});
run('duplicate cannot collide',()=>assert.deepEqual(duplicateScene(seed,'frame-02','frame-01'),seed));
run('scene normalization bounds invalid data',()=>assert.deepEqual(normalizeScene({id:'x',title:' ',shot:'other',duration:999,mood:'bad',notes:'x'}),{id:'x',title:'Untitled',shot:'Medium',duration:180,mood:'mono',notes:'x'}));
run('empty and negative durations clamped',()=>{assert.equal(normalizeScene({duration:-4}).duration,1);assert.equal(normalizeScene({duration:'xyz'}).duration,1);assert.equal(normalizeScene({duration:7.6}).duration,8)});
run('every shot and mood retained',()=>{for(const shot of TYPES)for(const mood of MOODS){const x=normalizeScene({shot,mood});assert.equal(x.shot,shot);assert.equal(x.mood,mood)}});
run('roundtrip local state, title, no mutation',()=>{let v={version:1,title:'Test',scenes:seed};assert.deepEqual(deserialize(JSON.stringify(v)),v)});
run('corrupt storage and duplicate ids rejected',()=>{assert.equal(deserialize('{'),null);assert.equal(deserialize(JSON.stringify({version:2,scenes:[]})),null);assert.equal(deserialize(JSON.stringify({version:1,scenes:[seed[0],seed[0],null,{}]})).scenes.length,1)});
run('clip formatting',()=>{assert.equal(clipTime(0),'00:00');assert.equal(clipTime(62),'01:02');assert.equal(clipTime(6011),'100:11')});
run('invalid time display falls back safely',()=>{assert.equal(clipTime(Infinity),'00:00');assert.equal(clipTime(NaN),'00:00')});


const {shotAt}=await import('./model.mjs');
const cuts=timeline(seed);
run('empty playback',()=>assert.equal(shotAt([],0),-1));
run('cut boundaries and final frame',()=>assert.deepEqual([0,7.99,8,14,18,27].map(t=>shotAt(cuts,t)),[0,0,1,2,3,3]));
console.log(checks+' deterministic tests passed');
