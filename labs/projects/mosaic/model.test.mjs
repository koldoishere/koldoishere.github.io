import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeHex,rgb,luminance,contrast,evaluate,suggest,restore,cssExport,initialPalette} from './model.mjs';
test('validation and conversion',()=>{assert.equal(normalizeHex('abc'),'#AABBCC');assert.deepEqual(rgb('#aabbcc'),[170,187,204]);assert.throws(()=>normalizeHex('#12345'));assert.throws(()=>normalizeHex('red'));});
test('reference luminance and ratios',()=>{assert.equal(luminance('#000'),0);assert.equal(luminance('#fff'),1);assert.equal(contrast('#000','#FFF'),21);assert.equal(contrast('#123456','#123456'),1);assert.equal(contrast('#fff','#777'),contrast('#777','#fff'));assert.ok(Math.abs(luminance('#ff0000')-.2126)<1e-12);});
test('WCAG threshold decisions without rounding',()=>{assert.equal(evaluate('#777','#fff').normalAA,false);assert.equal(evaluate('#767676','#fff').normalAA,true);assert.equal(evaluate('#aaa','#fff').largeAA,false);assert.equal(evaluate('#000','#fff').normalAAA,true);});
test('suggestion produces actual AA contrast',()=>{for(const [a,b] of [['#aaa','#fff'],['#331111','#222222'],['#a0a0a0','#808080']]){const x=suggest(a,b);assert.ok(x);assert.ok(contrast(x.color,b)>=4.5);}assert.equal(suggest('#000','#fff').changed,false);assert.equal(suggest('#777','#777',21),null);});
test('storage validation, distinct selection, exports',()=>{assert.deepEqual(restore('broken').palette,initialPalette);assert.equal(restore(JSON.stringify({palette:initialPalette,fg:2,bg:2})).fg,0);const s=restore(JSON.stringify({palette:['#fff','#000','#123','#f82','#aba'],fg:4,bg:2}));assert.equal(s.palette[2],'#112233');assert.equal(s.fg,4);assert.match(cssExport(s.palette,s.fg,s.bg),/--foreground: var\(--color-5\)/);});

test('CSS export rejects malformed, duplicate and string indexes',()=>{for(const pair of [[5,1],[2,2],['1',2],[NaN,0],[null,1]])assert.throws(()=>cssExport(initialPalette,...pair));});

import {strongestPair} from './model.mjs';
test('highest contrast checks all distinct pairs and resolves ties predictably',()=>{
 assert.deepEqual(strongestPair(['#aaa','#333','#fff','#777','#000']),{fg:2,bg:4,ratio:21});
 assert.deepEqual(strongestPair(Array(5).fill('#abc')),{fg:0,bg:1,ratio:1});
 assert.throws(()=>strongestPair([]));
});
