import {circuits,evaluate,table,quizzes,quizOptions} from './logic.mjs';
let mode='half', input=[0,0], quiz=0, score=0, answered=false;
const get=id=>document.getElementById(id);
const element=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e};
function wire(points,b){return '<path class="wire '+(b?'high':'')+'" d="M '+points.map(p=>p.join(' ')).join(' L ')+'"/>'}
function node(x,y,b){return '<circle class="node '+(b?'high':'')+'" cx="'+x+'" cy="'+y+'" r="4"/>'}
function port(x,y,name,b,right=false){return '<text class="svg-label" text-anchor="'+(right?'end':'start')+'" x="'+x+'" y="'+(y-13)+'">'+name+'</text><text class="svg-bit '+(b?'high':'')+'" text-anchor="'+(right?'end':'start')+'" x="'+x+'" y="'+(y+7)+'">'+b+'</text>'}
function gate(x,y,kind,b){
 let shape,extra='';
 const cls='gate '+(b?'high':'');
 if(kind==='AND')shape='M0 -24 H32 A24 24 0 0 1 32 24 H0 Z';
 else if(kind==='OR'||kind==='XOR'){
  shape='M0 -24 Q32 -24 59 0 Q32 24 0 24 Q18 0 0 -24 Z';
  if(kind==='XOR')extra='<path class="'+cls+'" style="fill:none" d="M-7 -24 Q11 0 -7 24"/>';
 }else {shape='M0 -24 L48 0 L0 24 Z';extra='<circle class="'+cls+'" cx="55" cy="0" r="7"/>'}
 return '<g transform="translate('+x+' '+y+')"><path class="'+cls+'" d="'+shape+'"/>'+extra+'<text class="gate-label" text-anchor="middle" x="'+(kind==='NOT'?18:27)+'" y="4">'+kind+'</text></g>';
}
function renderDiagram(){
 const [a,b,c]=input, result=evaluate(mode,input), title=circuits[mode].name;
 let body='';
 if(mode==='half'){
  const [s,k]=result;
  body+=port(24,50,'A',a)+port(24,150,'B',b);
  body+=wire([[65,50],[135,50],[135,68],[240,68]],a)+wire([[65,150],[165,150],[165,90],[240,90]],b);
  body+=wire([[135,50],[135,182],[240,182]],a)+wire([[165,150],[165,204],[240,204]],b);
  body+=node(135,50,a)+node(165,150,b);
  body+=gate(240,79,'XOR',s)+gate(240,193,'AND',k);
  body+=wire([[299,79],[500,79]],s)+wire([[296,193],[500,193]],k)+port(562,79,'SUM',s,true)+port(562,193,'CARRY',k,true);
 }else if(mode==='full'){
  const [s,k]=result, x=a^b, p=a&b,q=c&x;
  body+=port(24,40,'A',a)+port(24,110,'B',b)+port(24,235,'Cin',c);
  body+=wire([[66,40],[105,40],[105,57],[150,57]],a)+wire([[66,110],[125,110],[125,79],[150,79]],b);
  body+=wire([[105,40],[105,125],[150,125]],a)+wire([[125,110],[125,147],[150,147]],b);
  body+=node(105,40,a)+node(125,110,b)+gate(150,68,'XOR',x)+gate(150,136,'AND',p);
  body+=wire([[209,68],[248,68],[248,57],[315,57]],x)+wire([[248,68],[248,180],[315,180]],x)+node(248,68,x);
  body+=wire([[66,235],[277,235],[277,79],[315,79]],c)+wire([[277,235],[294,235],[294,202],[315,202]],c)+node(277,235,c);
  body+=gate(315,68,'XOR',s)+gate(315,191,'AND',q);
  body+=wire([[374,68],[510,68]],s)+port(562,68,'SUM',s,true);
  body+=wire([[206,136],[428,136],[428,169],[460,169]],p)+wire([[371,191],[460,191]],q);
  body+=gate(453,180,'OR',k)+wire([[512,180],[529,180]],k)+port(577,180,'COUT',k,true);
 }else{
  const k=result[0],g=mode.toUpperCase();
  body+=port(30,mode==='not'?128:82,'A',a);
  if(mode==='not'){
   body+=wire([[70,128],[250,128]],a)+gate(250,128,g,k)+wire([[312,128],[500,128]],k)+port(565,128,'Q',k,true);
  }else{
   body+=port(30,174,'B',b)+wire([[70,82],[190,82],[190,117],[mode==='or'?257:250,117]],a)+wire([[70,174],[190,174],[190,139],[mode==='or'?257:250,139]],b)+gate(250,128,g,k)+wire([[mode==='and'?306:309,128],[500,128]],k)+port(565,128,'Q',k,true)
  }
 }
 get('svg-wrap').innerHTML='<svg viewBox="0 0 600 270" role="img" aria-label="'+title+' schematic with outputs '+result.join(', ')+'"><title>'+title+' schematic</title><desc>Green wires carry binary 1, gray wires carry binary 0. Inputs and outputs are labeled.</desc>'+body+'</svg>';
}
function update(){
 const spec=circuits[mode], result=evaluate(mode,input);
 const stateIndex = parseInt(input.join(''),2);
 get('state-index').textContent='State '+(stateIndex+1)+' / '+(2**input.length);
 get('equation').textContent = result.length===2
  ? input.join(' + ')+' = '+result[1]+result[0]+'₂'
  : (mode==='not' ? 'NOT '+input[0] : input.join(' '+mode.toUpperCase()+' '))+' = '+result[0];
 get('schematic-label').textContent=spec.code;
 get('explanation').textContent=spec.description;
 get('formula').replaceChildren(...spec.formulas.map(f=>element('div','',f)));
 get('modes').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)));
 const panel=get('inputs');const previous=panel.querySelectorAll('button');
 // Preserve the focused input button during toggles; rebuild only when mode changes.
 if(previous.length!==spec.inputs.length||Array.from(previous).some((b,i)=>b.dataset.name!==spec.inputs[i])){
  panel.replaceChildren(...spec.inputs.map((name,i)=>{
   const btn=element('button','toggle');btn.type='button';btn.dataset.name=name;
   const tr=element('span','tr');tr.setAttribute('aria-hidden','true');tr.append(element('span','knob'));
   const bit=element('span','bit');btn.append(element('span','',name),tr,bit);
   btn.addEventListener('click',()=>{input[i]^=1;update()});return btn
  }));
 }
 Array.from(panel.children).forEach((btn,i)=>{
  btn.setAttribute('aria-pressed',String(input[i]===1));btn.setAttribute('aria-label',spec.inputs[i]+' input');btn.querySelector('.bit').textContent=input[i];
 });
 get('output-values').replaceChildren(...spec.outputs.map((label,i)=>{
  const o=element('div','output '+(result[i]?'high':''));o.append(element('span','',label),element('span','bit',result[i]));return o
 }));
 renderDiagram();
 renderTable();
}
function renderTable(){
 const t=element('table'), caption=element('caption','sr-only',circuits[mode].name+' truth table');t.append(caption);
 const header=element('thead'),hr=element('tr');
 [...circuits[mode].inputs,...circuits[mode].outputs,'Load'].forEach(label=>{const th=element('th','',label);th.scope='col';hr.append(th)});
 header.append(hr);t.append(header);const body=element('tbody');
 for(const row of table(mode)){
  const active=row.input.every((v,i)=>v===input[i]),r=element('tr',active?'active':'');
  row.input.forEach(v=>r.append(element('td','',v)));
  row.output.forEach(v=>r.append(element('td','output-cell',v)));
  const td=element('td'),btn=element('button','load',active?'Active':'Load');
  btn.type='button';btn.setAttribute('aria-label','Load inputs '+row.input.join(', '));
  if(active)btn.setAttribute('aria-current','true');
  btn.addEventListener('click',()=>{input=[...row.input];update();const activeButton=get('truth-table').querySelector('button[aria-current="true"]');if(activeButton)activeButton.focus()});td.append(btn);r.append(td);body.append(r);
 }
 t.append(body);get('truth-table').replaceChildren(t)
}
get('modes').querySelectorAll('button').forEach(btn=>btn.addEventListener('click',()=>{if(mode===btn.dataset.mode)return;mode=btn.dataset.mode;input=circuits[mode].inputs.map(()=>0);update()}));
get('step').addEventListener('click',()=>{
 const states=table(mode);
 input=states[(parseInt(input.join(''),2)+1)%states.length].input;
 update();
});
get('replay').addEventListener('click',()=>{
 const lesson=quizzes[quiz];
 mode=lesson.mode;input=[...lesson.input];update();
 get('back-quiz').hidden=false;
 get('inputs').querySelector('button').focus();
 get('bench').scrollIntoView({block:'start'});
});
get('reset').addEventListener('click',()=>{input=input.map(()=>0);update()});
function optionText(mode, values){return circuits[mode].outputs.map((label,i)=>label+' = '+values[i]).join(' · ')}
function renderQuiz(){
 get("replay").hidden=true;
 get("back-quiz").hidden=true;
 const area=get('quiz-content'),feedback=get('quiz-feedback'),next=get('next');feedback.textContent='';feedback.className='';next.hidden=true;
 if(quiz>=quizzes.length){
  get('quiz-status').textContent='COMPLETE';
  const h=element('p','question','Score: '+score+' / '+quizzes.length), msg=element('p','','Try another round or explore unfamiliar circuits on the bench.');area.replaceChildren(h,msg);
  next.hidden=false;next.textContent='Restart quiz ↺';return;
 }
 const lesson=quizzes[quiz],spec=circuits[lesson.mode];answered=false;get('quiz-status').textContent=(quiz+1)+' / '+quizzes.length;
 const question=element('p','question',spec.name+': what is the output?'),given=element('div','given');
 spec.inputs.forEach((name,i)=>given.append(element('span','',name+' = '+lesson.input[i])));
 const opts=element('div','options'),correct=evaluate(lesson.mode,lesson.input);
 const options=quizOptions(lesson.mode);
 for(const vals of options){
  const b=element('button','',optionText(lesson.mode,vals));b.type='button';
  b.addEventListener('click',()=>{
   if(answered)return;answered=true;const ok=vals.every((v,i)=>v===correct[i]);if(ok)score++;
   Array.from(opts.children).forEach((other,i)=>{other.disabled=true;if(options[i].every((v,j)=>v===correct[j]))other.classList.add('correct');});
   if(!ok)b.classList.add('wrong');feedback.className=ok?'correct':'wrong';feedback.textContent=(ok?'Correct! ':'Not quite. The correct output is '+optionText(lesson.mode,correct)+'. ')+lesson.tip;
   get('replay').hidden=false;next.hidden=false;next.textContent='Next challenge →';get('replay').focus();
  });opts.append(b)
 }
 area.replaceChildren(question,given,opts);
}
get('next').addEventListener('click',()=>{if(quiz>=quizzes.length){quiz=0;score=0}else if(answered)quiz++;renderQuiz();get('quiz-content').querySelector('button')?.focus()});
update();renderQuiz();
