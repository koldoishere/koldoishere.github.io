// Deliberately minimal DOM harness, verifying the actual app's event and state transitions.
// This is not a browser or CSS/layout test.
const assert=require('node:assert/strict');
const fs=require('node:fs');
class Fake {
 constructor(tag){this.tag=tag;this.children=[];this.dataset={};this.attributes={};this.listeners={};this.className='';this.textContent='';this.hidden=false;this.disabled=false;}
 append(...children){this.children.push(...children)}
 replaceChildren(...children){this.children=children}
 setAttribute(name,value){this.attributes[name]=String(value)}
 getAttribute(name){return this.attributes[name]??null}
 addEventListener(name,fn){this.listeners[name]=fn}
 click(){if(!this.disabled)this.listeners.click?.()}
 focus(){global.focused=this}
 scrollIntoView(){global.scrolled=this}
 get classList(){return {add:(cls)=>{if(!this.className.split(' ').includes(cls))this.className+=' '+cls}}}
 matches(selector){if(selector==='button')return this.tag==='button';if(selector==='.bit')return this.className.split(' ').includes('bit');if(selector==='button[aria-current="true"]')return this.tag==='button'&&this.attributes['aria-current']==='true';throw Error(selector)}
 querySelectorAll(s){return this.children.flatMap(c=>[...(c.matches(s)?[c]:[]),...c.querySelectorAll(s)])}
 querySelector(s){return this.querySelectorAll(s)[0]??null}
}
const roots={};
for(const id of ['back-quiz','bench','replay','step','equation','state-index','modes','inputs','reset','svg-wrap','schematic-label','explanation','formula','output-values','truth-table','quiz-status','quiz-content','quiz-feedback','next'])roots[id]=new Fake('div');
for(const mode of ['half','full','and','or','xor','not']){const b=new Fake('button');b.dataset.mode=mode;roots.modes.append(b)}
global.document={getElementById:id=>roots[id],createElement:tag=>new Fake(tag)};
(async()=>{
 const {circuits,table,quizzes,evaluate,quizOptions}=await import('./logic.mjs');
 await import('./app.mjs');
 let assertions=0;
 function assertEqual(actual,expected){assert.deepEqual(actual,expected);assertions++}
 function outputs(){return roots['output-values'].children.map(e=>e.children[1].textContent)}
 for(const mode of Object.keys(circuits)){
  roots.modes.children.find(b=>b.dataset.mode===mode).click();
  assertEqual(roots.inputs.children.length,circuits[mode].inputs.length);
  const rows=table(mode);
  for(const row of rows){
   const button=roots['truth-table'].querySelectorAll('button').find(b=>b.getAttribute('aria-label')==='Load inputs '+row.input.join(', '));
   button.click();
   assertEqual(outputs(),row.output);
   assertEqual(roots.inputs.children.map(b=>b.getAttribute('aria-pressed')),row.input.map(b=>String(!!b)));
   assertEqual(roots['truth-table'].querySelector('button[aria-current="true"]').getAttribute('aria-label'),'Load inputs '+row.input.join(', '));
   assertEqual(global.focused,roots['truth-table'].querySelector('button[aria-current="true"]'));
  }
  roots.reset.click();assertEqual(outputs(),evaluate(mode,circuits[mode].inputs.map(()=>0)));
  for(let n=1;n<=rows.length;n++){
   roots.step.click();
   assertEqual(outputs(),rows[n%rows.length].output);
   assertEqual(roots['state-index'].textContent,'State '+(n%rows.length+1)+' / '+rows.length);
  }
  const btn=roots.inputs.children[0];btn.click();assertEqual(roots.inputs.children[0],btn);assertEqual(outputs(),evaluate(mode,[1,...circuits[mode].inputs.slice(1).map(()=>0)]));
  assertEqual(typeof roots['svg-wrap'].innerHTML,'string');
  if(mode==='or')assertEqual(roots['svg-wrap'].innerHTML.includes('L 257 117'),true);
  if(mode==='full')assertEqual(roots['svg-wrap'].innerHTML.includes('L 460 169')&&roots['svg-wrap'].innerHTML.includes('L 460 191'),true);
 }
 quizzes.forEach((q,i)=>{
  assertEqual(roots['quiz-status'].textContent,(i+1)+' / '+quizzes.length);
  const opts=roots['quiz-content'].querySelectorAll('button');
  let n=quizOptions(q.mode).findIndex(v=>v.every((bit,j)=>bit===evaluate(q.mode,q.input)[j]));
  opts[n].click();assertEqual(roots['quiz-feedback'].textContent.startsWith('Correct!'),true);
  assertEqual(roots.next.hidden,false);
  assertEqual(opts.every(b=>b.disabled),true);
  assertEqual(roots.replay.hidden,false);
  roots.replay.click();
  assertEqual(outputs(),evaluate(q.mode,q.input));
  assertEqual(global.scrolled,roots.bench);
  assertEqual(roots['back-quiz'].hidden,false);
  assertEqual(global.focused,roots.inputs.children[0]);
  roots.next.click()
 });
 assertEqual(roots['quiz-status'].textContent,'COMPLETE');assertEqual(roots['quiz-content'].children[0].textContent,'Score: 6 / 6');roots.next.click();assertEqual(roots['quiz-status'].textContent,'1 / 6');roots['quiz-content'].querySelectorAll('button')[0].click();
 assertEqual(roots['quiz-feedback'].textContent.startsWith('Not quite.'),true);
 const markup=fs.readFileSync('index.html','utf8');
 assertEqual(/id="truth-table" tabindex="0" role="region"/.test(markup),true);
 assertEqual(/id="svg-wrap" class="svg-wrap" tabindex="0" role="region"/.test(markup),true);
 const ids=[...markup.matchAll(/\bid="([^"]+)"/g)].map(x=>x[1]);
 assertEqual(new Set(ids).size,ids.length);
 for(const id of Object.keys(roots))assertEqual(ids.includes(id),true);
 console.log(assertions+' deterministic DOM and markup assertions passed (not a real browser)');
})().catch(e=>{console.error(e);process.exitCode=1});
