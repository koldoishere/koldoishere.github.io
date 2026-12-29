import test from 'node:test';
import assert from 'node:assert/strict';
import {circuits,evaluate,table,quizzes,quizOptions} from './logic.mjs';
const expected={half:[[0,0],[1,0],[1,0],[0,1]],full:[[0,0],[1,0],[1,0],[0,1],[1,0],[0,1],[0,1],[1,1]],and:[[0],[0],[0],[1]],or:[[0],[1],[1],[1]],xor:[[0],[1],[1],[0]],not:[[1],[0]]};
for(const [mode,outputs] of Object.entries(expected)){
 test(mode+' exhaustive truth table',()=>{
  assert.deepEqual(table(mode).map(x=>x.output),outputs);
  const rows=table(mode);
  assert.equal(rows.length,2**circuits[mode].inputs.length);
  assert.equal(new Set(rows.map(x=>x.input.join(''))).size,rows.length);
  rows.forEach(r=>assert.deepEqual(evaluate(mode,r.input),r.output))
 })
}
test('adder arithmetic exhaustive',()=>{
 for(const mode of ['half','full']){
  for(const row of table(mode))assert.equal(row.output[0]+2*row.output[1],row.input.reduce((a,b)=>a+b,0));
 }
});
test('quiz answer present uniquely',()=>{
 for(const q of quizzes){
  const expected=evaluate(q.mode,q.input);
  assert.equal(quizOptions(q.mode).filter(o=>o.every((v,i)=>v===expected[i])).length,1);
 }
});
test('invalid input rejected',()=>{
 for(const [mode,input] of [['half',[0,2]],['half',[1]],['full',[0,0,0,0]],['bad',[0]],['not',null],['not',['0']]])assert.throws(()=>evaluate(mode,input),RangeError);
});
