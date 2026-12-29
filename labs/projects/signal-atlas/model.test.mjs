import test from 'node:test';
import assert from 'node:assert/strict';
import {sampleSeries,serviceHealth,eventRecords,filterEvents,linePoints} from './model.mjs';
test('range selects recent samples',()=>{assert.equal(sampleSeries(6).length,6);assert.equal(sampleSeries(6)[0].hour,18);assert.equal(sampleSeries(12)[0].hour,12);assert.equal(sampleSeries(24).at(-1).label,'23:00');assert.equal(sampleSeries(-2).length,24);});
test('incident only degrades final hours and gateway',()=>{const a=sampleSeries(),b=sampleSeries(24,true);assert.deepEqual(a.slice(0,20),b.slice(0,20));assert.ok(b.at(-1).latency>a.at(-1).latency);assert.ok(b.at(-1).requests<a.at(-1).requests);assert.equal(serviceHealth(true)[0].score,68.4);assert.equal(serviceHealth()[0].score,99.9);assert.deepEqual(serviceHealth(true).slice(1),serviceHealth().slice(1));});
test('event state, query and severity work',()=>{assert.equal(eventRecords().length,6);assert.equal(eventRecords(true).length,7);assert.equal(filterEvents(eventRecords(),'', 'critical').length,0);assert.equal(filterEvents(eventRecords(true),'gateway','critical').length,1);assert.equal(filterEvents(eventRecords(),'  CACHE ','all').length,1);assert.equal(filterEvents(eventRecords(),'not-a-real-event').length,0);});
test('line point math and clipping',()=>{assert.deepEqual(linePoints([0,5,10],100,80,10),[[0,80],[50,40],[100,0]]);assert.deepEqual(linePoints([-5,20],100,80,10),[[0,80],[100,0]]);});
test('resetting derived sample state is deterministic',()=>{assert.deepEqual(sampleSeries(12),sampleSeries(12,false));assert.equal(eventRecords(false).some(x=>x.level==='critical'),false);});

import {readFileSync} from 'node:fs';
test('fixed snapshot and relative scales have visible labels; event inspector has a matching title',()=>{const html=readFileSync(new URL('./index.html',import.meta.url),'utf8');const app=readFileSync(new URL('./app.mjs',import.meta.url),'utf8');assert.match(html,/24-HOUR SNAPSHOT/);assert.match(html,/100% = 3,000 req \/ 180 ms/);assert.match(html,/<dialog id="detail" aria-labelledby="detail-title"/);assert.match(app,/heading.id='detail-title'/);assert.match(app,/aria-valuetext.*requests.*milliseconds/)});
