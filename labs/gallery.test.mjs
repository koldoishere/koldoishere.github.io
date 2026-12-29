import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {projects} from './catalog.mjs';
import {collection,findProject,matches,step,frameSize} from './gallery.mjs';

test('one gallery item, entry point and local preview image per lab',()=>{
  assert.equal(collection.length,20);
  assert.deepEqual(new Set(collection),new Set(projects));
  for(const p of projects){
    assert.equal(findProject(p.slug),p);
    assert.ok(p.hint);
    assert.ok(existsSync('projects/'+p.slug+'/index.html'));
    const svg=readFileSync('thumbnails/'+p.slug+'.svg','utf8');
    assert.match(svg,/<svg/);
    assert.doesNotMatch(svg,/<script|href=["']https?:/i);
  }
});
test('search, compound category filters and empty results',()=>{
  assert.equal(matches('All','').length,20);
  assert.equal(matches('Design','').length,6);
  assert.equal(matches('Design','   MoSaIC   PAIR  ')[0].slug,'mosaic');
  assert.equal(matches('Education','Mosaic').length,0);
  assert.equal(matches('All','zzzzzz').length,0);
});
test('browsing wraps and navigates a new subset even if the old project is absent',()=>{
  const subset=matches('Culture','');
  assert.equal(step(subset,subset[0],-1),subset.at(-1));
  assert.equal(step(subset,subset.at(-1),1),subset[0]);
  assert.equal(step(subset,collection[0],1),subset[0]);
  assert.equal(step([],collection[0],1),collection[0]);
});
test('device sizes fit small and large stages without overflowing',()=>{
  for (const w of [320,360,390,768,960,1100,1440,2048]){
    for (const h of [340,680,1000]) for (const mode of ['desktop','tablet','mobile']){
      const frame=frameSize(mode,w,h);
      assert.ok(frame.width*frame.scale<=w+0.01);
      assert.ok(frame.height*frame.scale<=h+0.01);
      if(mode==='tablet')assert.equal(frame.width,768);
      if(mode==='mobile')assert.equal(frame.width,Math.min(390,w));
      if(mode==='desktop')assert.ok(frame.width>=1100);
    }
  }
});

test('expanded mode uses every available pixel at native size',()=>{
  for (const [w,h] of [[320,442],[390,752],[768,720],[1360,810],[2560,1832]]) {
    assert.deepEqual(frameSize('expanded',w,h),{width:w,height:h,scale:1});
  }
});
