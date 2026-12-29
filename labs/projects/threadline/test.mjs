import test from 'node:test';import assert from 'node:assert/strict';
import {seeded,generate,paint,points,bounds,validHex,initial,safePattern,loadSaved,exportSVG,tileMarkup,SHAPES,SYMMETRIES} from './model.mjs';
test('seeded determinism and different variants',()=>{assert.deepEqual(generate(8,42),generate(8,42));assert.notDeepEqual(generate(8,42),generate(8,43));assert.equal(seeded(3)(),seeded(3)())});
test('all symmetry strategies and resolutions generate valid matrices',()=>{for(let n=6;n<=16;n++){for(let sym of SYMMETRIES){let c=generate(n,42,sym);assert.equal(c.length,n*n);for(let i=0;i<c.length;i++){for(let [x,y] of points(i%n,Math.floor(i/n),n,sym)){assert.equal(c[i].color,c[y*n+x].color);assert.equal(c[i].shape,c[y*n+x].shape)}}}}});
test('paint maintains four-way symmetry and old state',()=>{let s=initial(),b={color:3,shape:'weave',turn:2},n=paint(s.cells,s.size,1,2,b,'quad');assert.equal(n.length,s.cells.length);assert.deepEqual(n[1+2*s.size],{...b,flip:false});assert.deepEqual(n[6+2*s.size],{...b,turn:2,flip:true});assert.deepEqual(n[1+5*s.size],{...b,turn:0,flip:true});assert.deepEqual(n[6+5*s.size],{...b,turn:0,flip:false});assert.notEqual(n,s.cells);assert.equal(paint(s.cells,s.size,-1,0,b,'quad'),s.cells)});
test('round trip and invalid persistence rejection',()=>{let s=initial();assert.deepEqual(safePattern(JSON.parse(JSON.stringify(s))),s);assert.equal(safePattern({...s,colors:['bad']}),null);assert.equal(safePattern({...s,cells:[]}),null);assert.equal(safePattern({...s,sym:'bad'}),null);assert.deepEqual(loadSaved('x'),[]);assert.equal(loadSaved(JSON.stringify([s,{}])).length,1)});
test('export reproduces grid and dimensions in a safe svg',()=>{let s=initial(),out=exportSVG(s,3);assert.match(out,/viewBox="0 0 2400 2400"/);assert.match(out,/<pattern id="tile" width="800" height="800"/);assert.equal((out.match(/<g transform="translate\(/g)||[]).length,64);assert.doesNotMatch(out,/<script|foreignObject|href=/);for(let shape of SHAPES)assert.match(tileMarkup({color:0,shape,turn:3},s.colors),/rotate\(270 50 50\)/)});
test('safe bounds and hexadecimal input',()=>{assert.equal(bounds(2),6);assert.equal(bounds(33),16);assert.equal(bounds('9'),9);assert.equal(validHex('#e0aabb'),true);assert.equal(validHex('<script>'),false)});

test('directional motifs reflect and rotate consistently on distinct paired cells',()=>{
 const n=8,base=generate(n,23,'none'),brush={shape:'quarter',color:1,turn:1,flip:false};
 for(const [sym,otherX,otherY,turn,flip] of [['mirror-x',6,2,3,true],['mirror-y',1,5,1,true],['rotate',6,5,3,false]]){
  const newCells=paint(base,n,1,2,brush,sym);assert.deepEqual(newCells[otherX+otherY*n],{...brush,turn,flip});assert.equal(base[1+2*n]===newCells[1+2*n],false);
 }
 const reflected=tileMarkup({...brush,flip:true},initial().colors);assert.match(reflected,/translate\(100 0\) scale\(-1 1\)/);
});
test('all even-grid generated mirrors preserve orientation across each reflection',()=>{
 for(const n of [6,8,10,12,14,16]){
  const cells=generate(n,32,'quad');
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const c=cells[i+j*n],x=cells[(n-1-i)+j*n],y=cells[i+(n-1-j)*n],r=cells[(n-1-i)+(n-1-j)*n];
    assert.equal(x.turn,(4-c.turn)%4);assert.equal(x.flip,!c.flip);assert.equal(y.turn,(6-c.turn)%4);assert.equal(y.flip,!c.flip);assert.equal(r.turn,(c.turn+2)%4);assert.equal(r.flip,c.flip);
  }
 }
});
test('legacy swatches migrate, malformed flip flags reject, export rounds repetitions',()=>{
 const old=initial();old.cells=old.cells.map(({flip,...c})=>c);assert.ok(safePattern(old).cells.every(c=>c.flip===false));assert.equal(safePattern({...old,cells:old.cells.map(c=>({...c,flip:'bad'}))}),null);
 assert.match(exportSVG(initial(),2.6),/viewBox="0 0 2400 2400"/);
});
