import test from 'node:test';
import assert from 'node:assert/strict';
import {CITIES,METRICS,SEASONS,generate,select,summarize,monthly,csv,monthlySegments,heatColors} from './model.mjs';
test('all fictional city calendars have 365 unique dates',()=>{for(const c of Object.keys(CITIES)){const r=generate(c);assert.equal(r.length,365);assert.equal(new Set(r.map(d=>d.date)).size,365);assert.equal(r[0].date,'2025-01-01');assert.equal(r.at(-1).date,'2025-12-31')}});
test('deterministic and city-specific',()=>{assert.deepEqual(generate('arcadia'),generate('arcadia'));assert.notDeepEqual(generate('arcadia'),generate('solara'))});
test('numeric domain constraints',()=>{for(const c of Object.keys(CITIES))for(const day of generate(c)){assert(Number.isFinite(day.temp));assert(day.rain>=0);assert(day.sun>=0&&day.sun<=15)}});
test('all season memberships and day counts',()=>{let expected={winter:90,spring:92,summer:92,autumn:91,year:365};for(const s in SEASONS){let r=select('neve',s);assert.equal(r.length,expected[s]);assert(r.every(d=>SEASONS[s].months.includes(d.month)));assert.equal(monthly(r,'temp').length,SEASONS[s].months.length)}});
test('metric summary matches independently computed values',()=>{for(const metric in METRICS){let r=select('delta','summer'),s=summarize(r,metric),v=r.map(d=>d[metric]);assert.equal(s.max,Math.max(...v));assert.equal(s.min,Math.min(...v));assert.equal(s.mean,Math.round(v.reduce((a,b)=>a+b)/v.length*10)/10);assert.equal(s.maxDay,r[v.indexOf(s.max)].date)}});
test('monthly summary agrees with filtered data',()=>{let r=select('arcadia','spring'),a=monthly(r,'temp');for(const m of a)assert.equal(m.value,summarize(r.filter(d=>d.month===m.index),'temp').mean)});
test('CSV compare aligns days and contains 91 records in autumn',()=>{let lines=csv('arcadia','solara','autumn','rain').trim().split('\r\n');assert.equal(lines.length,92);assert.equal(lines[0],'Date,Arcadia mm/day,Solara mm/day');let data=lines[1].split(',');assert.equal(data[0],'2025-09-01');assert.equal(Number(data[1]),select('arcadia','autumn')[0].rain);assert.equal(Number(data[2]),select('solara','autumn')[0].rain)});
test('CSV without compare has two columns, reject unknown inputs',()=>{let lines=csv('neve',null,'year','sun').trim().split('\r\n');assert.equal(lines.length,366);assert(lines.every(x=>x.split(',').length===2));assert.throws(()=>select('unknown','year'));assert.throws(()=>select('neve','unknown'));assert.throws(()=>summarize([],'rain'))});

test('winter trend never joins February directly to December',()=>{const parts=monthlySegments(monthly(select('neve','winter'),'temp'));assert.deepEqual(parts.map(p=>p.map(v=>v.index)),[[0,1],[11]]);assert.equal(monthlySegments(monthly(select('neve','year'),'temp')).length,1)});
test('all heatmap metric colors select readable text',()=>{for(const m of Object.values(METRICS)){for(let n=0;n<=100;n++){const colors=heatColors(m.color,n/100);assert.match(colors.background,/^#[a-f0-9]{6}$/);assert(colors.contrast>=4.5,JSON.stringify(colors))}}});
test('unknown own keys rejected across data APIs',()=>{assert.throws(()=>generate('constructor'));assert.throws(()=>select('neve','toString'));assert.throws(()=>summarize(select('neve'),'__proto__'));assert.throws(()=>csv('neve',null,'year','constructor'))});

import {dayOffset} from './model.mjs';
test('calendar arrow keys, whole weeks and boundaries across four different month lengths',()=>{
 for(const count of [28,29,30,31]){
   assert.equal(dayOffset(0,'ArrowLeft',count),0);
   assert.equal(dayOffset(3,'ArrowDown',count),10);
   assert.equal(dayOffset(13,'ArrowUp',count),6);
   assert.equal(dayOffset(count-1,'ArrowRight',count),count-1);
   assert.equal(dayOffset(2,'End',count),count-1);
   assert.equal(dayOffset(10,'Home',count),0);
   assert.equal(dayOffset(10,'Tab',count),null);
 }
});

test('explorer events link extremes, the selected day, comparison and monthly targets',async()=>{
 const {readFileSync}=await import('node:fs');
 const html=readFileSync(new URL('./index.html',import.meta.url),'utf8');
 class Node{
   constructor(tag){this.tag=tag;this.children=[];this.style={setProperty(){}};this.events={};this.attributes={}}
   append(...children){this.children.push(...children)}
   replaceChildren(...children){this.children=children}
   setAttribute(key,value){this.attributes[key]=String(value)}
   addEventListener(name,fn){this.events[name]=fn}
   focus(){document.activeElement=this}
   querySelector(){return this.children.find(node=>node.attributes?.['aria-pressed']==='true')}
 }
 const ui=Object.fromEntries([...html.matchAll(/id="([^"]+)"/g)].map(m=>[m[1],new Node()]));
 const buttons=Object.keys(METRICS).map(metric=>Object.assign(new Node('button'),{dataset:{metric}}));
 globalThis.document={getElementById:id=>ui[id],documentElement:new Node(),createElement:tag=>new Node(tag),createElementNS:(_,tag)=>new Node(tag),createTextNode:String,querySelectorAll:()=>buttons};
 try{
   await import('./app.mjs');
   ui.compare.onchange({target:{checked:true}});
   ui.season.onchange({target:{value:'winter'}});buttons[1].onclick();
   const summary=summarize(select('arcadia','winter'),'rain');
   ui.stats.children[1].events.click();
   const primary=select('arcadia','winter').find(d=>d.date===summary.maxDay);
   const secondary=select('solara','winter').find(d=>d.date===summary.maxDay);
   assert.equal(document.activeElement.textContent,primary.day);
   assert.equal(ui['day-details'].children[1].textContent,summary.max.toFixed(1)+' mm/day');
   assert.equal(ui['day-details'].children[3].textContent,secondary.rain.toFixed(1)+' mm/day');
   const targets=ui.chart.children.filter(node=>node.tag==='rect');
   assert.equal(targets.length,3);
   for(const node of targets)assert.ok(Number(node.attributes.x)+Number(node.attributes.width)<=690);
   targets[1].events.click();assert.match(ui['heat-title'].textContent,/Feb/);
   ui.heatmap.querySelector().events.keydown({key:'End',preventDefault(){}});
   assert.equal(document.activeElement.textContent,28);
   assert.equal(ui.heatmap.children.filter(n=>n.tabIndex===0).length,1);
 }finally{delete globalThis.document}
});
