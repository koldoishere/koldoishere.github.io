import test from 'node:test';
import assert from 'node:assert/strict';
import {scale,resolve,contrast,contrastScore,exportCSS} from './model.mjs';
test('eight scale steps and exact base',()=>{let s=scale(16,1.25);assert.equal(s.length,8);assert.equal(s[2].px,16);assert.deepEqual(s.map(x=>x.name),['xs','sm','base','lg','xl','2xl','3xl','4xl']);assert.equal(s[7].px,48.83);assert.equal(s[3].rem,1.25);});
test('ratio monotonicity',()=>{const s=scale(20,1.618);assert.ok(s.every((x,i)=>!i||x.px>s[i-1].px));});
test('invalid input normalizes, malicious font and color rejected',()=>{const s=resolve({base:-55,ratio:8,heading:'bad; }',fg:'#fff',bg:'url(bad)',tracking:1,leading:0});assert.equal(s.base,12);assert.equal(s.ratio,1.618);assert.equal(s.heading,'Editorial');assert.equal(s.fg,'#121212');assert.equal(s.bg,'#f4f0e7');assert.equal(s.leading,1.1);assert.equal(s.tracking,.1);});
test('contrast known extremes, symmetry and neutral',()=>{assert.equal(contrast('#000000','#ffffff'),21);assert.equal(contrast('#101010','#101010'),1);assert.equal(contrast('#aabbcc','#101010'),contrast('#101010','#aabbcc'));});
test('threshold decisions',()=>{assert.deepEqual(contrastScore('#000000','#ffffff'),{ratio:21,normalAA:true,largeAA:true,normalAAA:true,largeAAA:true});assert.deepEqual(contrastScore('#777777','#ffffff'),{ratio:4.48,normalAA:false,largeAA:true,normalAAA:false,largeAAA:false});assert.throws(()=>contrast('bad','#ffffff'));});
test('export respects selected settings',()=>{const css=exportCSS({base:20,ratio:1.2,heading:'Mono',body:'System',leading:1.4,tracking:.02,fg:'#123456',bg:'#fffefe'});assert.match(css,/--text-base: 1.25rem;/);assert.match(css,/--font-heading: "Courier New"/);assert.match(css,/--font-body: system-ui/);assert.match(css,/--leading-body: 1.4;/);assert.match(css,/--tracking-heading: 0.02em;/);assert.match(css,/--ink: #123456;/);assert.match(css,/--paper: #fffefe;/);});

test('corrupt preferences and inherited font names are rejected',()=>{const d=resolve();assert.deepEqual(resolve(null),d);assert.deepEqual(resolve({base:null,ratio:' ',heading:'constructor',body:'__proto__',fg:['#123456'],bg:null}),d);assert.match(exportCSS({heading:'toString',body:'__proto__'}),/--font-heading: Georgia/);});

test('ink correction reaches unrounded normal AA on light, mid-tone and dark paper',async()=>{
 const {contrast,readableInk}=await import('./model.mjs');
 for (const paper of ['#555555','#777777','#808080','#eeeaff','#080108','#fd58ab']){
   const adjusted=readableInk(paper,paper);
   assert.ok(contrast(adjusted,paper)>=4.5);
   assert.equal(readableInk(adjusted,paper),adjusted);
 }
});
