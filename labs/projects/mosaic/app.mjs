import {strongestPair,normalizeHex,evaluate,contrast,suggest,initialPalette,restore,cssExport} from './model.mjs';
const $=id=>document.getElementById(id);
const STORE='mosaic-palette-v1';
let state;
try{state=restore(localStorage.getItem(STORE))}catch{state=restore(null)}
const presets={original:initialPalette,morning:['#723B27','#FFF3DF','#EEA035','#B4CC9C','#DB6B57'],night:['#E0E6FF','#161C34','#A7A8FA','#8CC7BF','#F3A7AB'],studio:['#121D36','#F4E7D4','#EC5A32','#CCC85A','#88B4C1']};
const names=['One','Two','Three','Four','Five'];
const inputs=[];
function announce(text){$('status').textContent=text}
function persist(){try{localStorage.setItem(STORE,JSON.stringify(state))}catch{announce('Local storage is unavailable; your changes are temporary.')}}
function setColor(i,value){
 let color;try{color=normalizeHex(value)}catch{inputs[i].text.setAttribute('aria-invalid','true');inputs[i].error.hidden=false;announce('Enter a valid 3 or 6 digit HEX color.');return false}
 state.palette[i]=color;render();announce(names[i]+' color updated.');persist();return true
}
function el(tag,cls,txt){let e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e}
for(let i=0;i<5;i++){
 const card=el('div','swatch'),color=el('div','swatch-color'),num=el('span','',String(i+1).padStart(2,'0')),picker=el('input');
 picker.type='color';picker.setAttribute('aria-label','Choose color '+(i+1));color.append(num,picker);
 const box=el('div','swatch-label'),label=el('label','',names[i]+' / HEX'),hex=el('input');
 hex.id='hex-'+i;label.htmlFor=hex.id;hex.type='text';hex.maxLength=7;hex.spellcheck=false;hex.setAttribute('autocomplete','off');
 const error=el('span','swatch-error','Use 3 or 6 HEX digits.');error.id='hex-error-'+i;error.hidden=true;hex.setAttribute('aria-describedby',error.id);
 const choices=el('div','pair-choices');
 const roles=['fg','bg'].map((role,j)=>{
   const button=el('button','',j?'Base':'Text');
   button.type='button';
   button.setAttribute('aria-label',(j?'Base background':'Text color')+' · swatch '+(i+1));
   button.addEventListener('click',()=>selectPair(role,i));
   choices.append(button);
   return button;
 });
 box.append(label,hex,error);card.append(color,box,choices);$('swatches').append(card);inputs.push({color,picker,text:hex,error,roles});
 picker.addEventListener('input',()=>setColor(i,picker.value));hex.addEventListener('change',()=>setColor(i,hex.value));
 hex.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();setColor(i,hex.value)}});
}
function options(select,index){select.replaceChildren(...state.palette.map((c,i)=>{const opt=el('option','',names[i]+' · '+c);opt.value=String(i);return opt}));select.value=String(index)}
const artColors=['--purple','--paper','--accent','--coral','--green'];
function render(){
 state.palette.forEach((color,i)=>{
   $('art').style.setProperty(artColors[i],color);
   inputs[i].roles.forEach((button,j)=>button.setAttribute('aria-pressed',String(i===(j?state.bg:state.fg))));
 });
 document.querySelectorAll('[data-preset]').forEach(button=>{
   button.setAttribute('aria-pressed',String(presets[button.dataset.preset].every((color,i)=>state.palette[i]===color)));
 });
 state.palette.forEach((c,i)=>{let item=inputs[i];item.color.style.background=c;item.color.style.color=contrast('#000000',c)>=contrast('#FFFFFF',c)?'#000000':'#FFFFFF';item.picker.value=c.toLowerCase();item.text.value=c;item.text.removeAttribute('aria-invalid');item.error.hidden=true});
 options($('fg'),state.fg);options($('bg'),state.bg);
 let fg=state.palette[state.fg],bg=state.palette[state.bg],result=evaluate(fg,bg);
 $('summary').textContent=result.ratio.toFixed(2)+':1 · '+(result.normalAA?'AA for normal text':'Below AA for normal text');
 $('sample').style.background=bg;
 $('sample').style.color=fg;
 $('ratio').textContent=result.ratio.toFixed(2)+' : 1';$('ratio-icon').textContent=result.normalAA?'✳':'◐';$('ratio-icon').style.background=result.normalAA?'#C4E9C5':'#F9DBD2';
 let checks=[['Normal text · AA (4.5)',result.normalAA],['Large text · AA (3)',result.largeAA],['Normal text · AAA (7)',result.normalAAA],['Large text · AAA (4.5)',result.largeAAA],['Non-text · AA (3)',result.nonTextAA]];
 $('checks').replaceChildren(...checks.map(([label,pass])=>{let row=el('div','check');row.append(el('span','',label),el('b',pass?'pass':'fail',pass?'PASS ✓':'FAIL ×'));return row}));
 $('preview').style.background=bg;$('preview').style.color=fg;
 const hint=$('suggest');hint.replaceChildren();
 if(result.normalAA){hint.append(el('span','','✓ This pair meets AA for normal text.'))}
 else{
 const candidate=suggest(fg,bg,4.5);
 if(!candidate){hint.append(el('span','','Try a different background or foreground.'))}
 else{
 hint.append(el('span','','Suggested foreground: '+candidate.color+' ('+candidate.ratio.toFixed(2)+':1).'));
 const apply=el('button','','Apply suggestion');apply.type='button';apply.addEventListener('click',()=>{state.palette[state.fg]=candidate.color;persist();render();announce('Suggested foreground applied.');$('fg').focus()});hint.append(apply);
 }
 }
}
function selectPair(which,value){
 const idx=Number(value),other=which==='fg'?'bg':'fg';
 if(!Number.isInteger(idx)||idx<0||idx>4)return;
 if(state[other]===idx)state[other]=state[which];
 state[which]=idx;
 persist();render();
}
$('best').addEventListener('click',()=>{
 const {fg,bg,ratio}=strongestPair(state.palette);
 state.fg=fg;state.bg=bg;
 render();
 announce('Highest contrast pair selected. '+ratio.toFixed(2)+' to 1.');
 persist();
});
$('fg').addEventListener('change',e=>selectPair('fg',e.target.value));
$('bg').addEventListener('change',e=>selectPair('bg',e.target.value));
$('swap').addEventListener('click',()=>{[state.fg,state.bg]=[state.bg,state.fg];persist();render();announce('Foreground and background swapped.')});
document.querySelectorAll('[data-preset]').forEach(button=>button.addEventListener('click',()=>{state={palette:[...presets[button.dataset.preset]],fg:0,bg:1};persist();render();announce('Palette loaded.')}));
$('reset').addEventListener('click',()=>{state=restore(null);persist();render();announce('Original palette restored.')});
$('shuffle').addEventListener('click',()=>{
 let current=Object.keys(presets).filter(key=>JSON.stringify(presets[key])!==JSON.stringify(state.palette));let name=current[Math.floor(Math.random()*current.length)];state={palette:[...presets[name]],fg:0,bg:1};persist();render();announce('Surprise palette loaded.')});
function download(content,ext,mime){let blob=new Blob([content],{type:mime}),url=URL.createObjectURL(blob),a=el('a');a.href=url;a.download='mosaic-palette.'+ext;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);announce(ext.toUpperCase()+' file prepared.')}
$('export-css').addEventListener('click',()=>download(cssExport(state.palette,state.fg,state.bg),'css','text/css'));
$('export-json').addEventListener('click',()=>download(JSON.stringify({palette:state.palette,foreground:state.palette[state.fg],background:state.palette[state.bg],contrast:Number(contrast(state.palette[state.fg],state.palette[state.bg]).toFixed(4))},null,2),'json','application/json'));
render();
