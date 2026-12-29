export const circuits={
 half:{name:'Half adder',code:'HA — 01',inputs:['A','B'],outputs:['Sum','Carry'],formulas:['S = A ⊕ B','C = A · B'],description:'A half adder adds two single bits. XOR produces the sum; AND detects when both bits are 1 and a carry is needed.'},
 full:{name:'Full adder',code:'FA — 02',inputs:['A','B','Cin'],outputs:['Sum','Cout'],formulas:['S = A ⊕ B ⊕ Cin','Cout = AB + Cin(A ⊕ B)'],description:'A full adder adds A, B and an incoming carry. The first XOR feeds the second XOR for the sum. Two AND results combine with OR to make the carry-out.'},
 and:{name:'AND gate',code:'AND — 03',inputs:['A','B'],outputs:['Q'],formulas:['Q = A · B'],description:'AND returns 1 only when both input bits are 1.'},
 or:{name:'OR gate',code:'OR — 04',inputs:['A','B'],outputs:['Q'],formulas:['Q = A + B'],description:'OR returns 1 when at least one input bit is 1.'},
 xor:{name:'XOR gate',code:'XOR — 05',inputs:['A','B'],outputs:['Q'],formulas:['Q = A ⊕ B'],description:'Exclusive OR returns 1 when exactly one of the two inputs is 1.'},
 not:{name:'NOT gate',code:'NOT — 06',inputs:['A'],outputs:['Q'],formulas:['Q = ¬A'],description:'NOT inverts a single input: 0 becomes 1 and 1 becomes 0.'}
};
export function evaluate(mode, input) {
  if(!Object.hasOwn(circuits,mode))throw new RangeError('Unknown circuit');
  const expected=circuits[mode].inputs.length;
  if(!Array.isArray(input)||input.length!==expected||input.some(v=>v!==0&&v!==1))throw new RangeError('Inputs must be binary bits');
  const [a,b,cin]=input;
  switch(mode){
  case 'half': return [a^b,a&b];
  case 'full': return [a^b^cin,(a&b)|(cin&(a^b))];
  case 'and': return [a&b];
  case 'or': return [a|b];
  case 'xor': return [a^b];
  case 'not': return [a^1];
  }
}
export function table(mode){
  if(!Object.hasOwn(circuits,mode))throw new RangeError('Unknown circuit');
  let count=circuits[mode].inputs.length;
  return Array.from({length:2**count},(_,n)=>{
    const input=Array.from({length:count},(_,i)=>(n>>(count-1-i))&1);
    return {input,output:evaluate(mode,input)};
  })
}
export const quizzes=[
  {mode:'half',input:[1,1],tip:'Both inputs HIGH means the XOR is LOW and AND is HIGH.'},
  {mode:'full',input:[1,0,1],tip:'Adding 1 + 0 + 1 equals binary 10.'},
  {mode:'xor',input:[1,1],tip:'XOR is HIGH only if the bits differ.'},
  {mode:'full',input:[1,1,1],tip:'Adding three HIGH bits equals binary 11.'},
  {mode:'not',input:[0],tip:'The inverter flips the signal.'},
  {mode:'or',input:[0,1],tip:'OR needs at least one HIGH input.'}
];
export function quizOptions(mode){
  const len=circuits[mode].outputs.length;
  return Array.from({length:2**len},(_,n)=>Array.from({length:len},(_,i)=>(n>>(len-i-1))&1))
}
