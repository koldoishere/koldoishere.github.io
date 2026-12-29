import {fonts,readableInk,resolve,scale,contrastScore,exportCSS} from './model.mjs';
const $=id=>document.getElementById(id);
let defaults={base:16,ratio:1.25,leading:1.5,tracking:-.02,heading:'Editorial',body:'Grotesk',fg:'#121212',bg:'#f4f0e7'};
let initial=defaults;let initialText='A little room to breathe.';
try{const saved=JSON.parse(localStorage.getItem('typefoundry-v1'));if(saved){initial=resolve(saved.settings);if(typeof saved.copy==='string')initialText=saved.copy.slice(0,100)}}catch{}
for(const id of ['headFont','bodyFont'])for(const name of Object.keys(fonts)){let option=document.createElement('option');option.value=name;option.textContent=name;$(id).append(option)}
function setInputs(s){for(const k of ['base','ratio','leading','tracking','fg','bg'])$(k).value=s[k];$('headFont').value=s.heading;$('bodyFont').value=s.body}
setInputs(initial);$('copy').value=initialText;
let current;
function update(){
 current=resolve({base:$('base').value,ratio:$('ratio').value,leading:$('leading').value,tracking:$('tracking').value,heading:$('headFont').value,body:$('bodyFont').value,fg:$('fg').value,bg:$('bg').value});
 const typeScale=scale(current.base,current.ratio), score=contrastScore(current.fg,current.bg), title=$('copy').value.trim()||'A little room to breathe.';
 for(const k of ['base','ratio','leading','tracking'])$(k+'Out').textContent=k==='base'?current[k]+' px':k==='tracking'?current[k].toFixed(2)+' em':Number(current[k]).toFixed(k==='ratio'?3:2).replace(/0+$/,'').replace(/\.$/,'');
 for(const k of ['base','ratio','leading','tracking'])$(k).setAttribute('aria-valuetext',$(k+'Out').textContent);
 for(const k of ['fg','bg'])$(k+'Value').textContent=current[k].toUpperCase();
 const root=$('specimen').style;for(const t of typeScale)root.setProperty('--text-'+t.name,t.rem+'rem');
 Object.entries({'--font-heading':fonts[current.heading],'--font-body':fonts[current.body],'--leading':current.leading,'--tracking':current.tracking+'em','--paper-ink':current.fg,'--paper':current.bg}).forEach(([k,v])=>root.setProperty(k,v));
 $('fix').hidden = score.normalAA;
 $('fix-note').textContent='';
 $('art-font').textContent = current.heading.toUpperCase()+' / '+current.body.toUpperCase();
 $('art-ratio').textContent = '× '+current.ratio;
 const letters=document.querySelector('.art-grid');
 letters.style.setProperty('--display',fonts[current.heading]);
 letters.style.setProperty('--body',fonts[current.body]);
 letters.style.setProperty('--ratio',current.ratio);
 $('headline').textContent=title;document.querySelectorAll('.compare-title').forEach(e=>e.textContent=title);
 $('labelHead').textContent='DISPLAY / '+current.heading.toUpperCase();$('labelBody').textContent='BODY / '+current.body.toUpperCase();
 $('scaleList').replaceChildren(...typeScale.slice().reverse().map(t=>{let row=document.createElement('div');row.className='scale-row';let label=document.createElement('span');label.textContent=t.name+' / '+t.label;let sample=document.createElement('span');sample.textContent='Aa Bb';sample.style.fontSize=t.rem+'rem';sample.style.setProperty('--sample-size',t.rem+'rem');let size=document.createElement('span');size.textContent=t.px+'px';row.append(label,sample,size);return row}));
 $('contrast').replaceChildren();let ratio=document.createElement('strong');ratio.textContent=score.ratio.toFixed(2)+':1';$('contrast').append(ratio);[['AA normal text',score.normalAA],['AA large text',score.largeAA],['AAA normal text',score.normalAAA],['AAA large text',score.largeAAA]].forEach(([label,pass])=>{let p=document.createElement('p');p.textContent=(pass?'✓ ':'✕ ')+label+' · '+(pass?'Pass':'Fail');p.className=pass?'pass':'fail';$('contrast').append(p)});
 $('metaBase').textContent=current.base+'px';$('metaRatio').textContent=current.ratio;$('metaDisplay').textContent=typeScale.at(-1).px+'px';$('metaContrast').textContent=score.ratio.toFixed(2)+':1';$('cssCode').textContent=exportCSS(current);
 document.querySelectorAll('[data-ratio]').forEach(b=>b.setAttribute('aria-pressed',String(Math.abs(+b.dataset.ratio-current.ratio)<.0005)));
 try{localStorage.setItem('typefoundry-v1',JSON.stringify({settings:current,copy:$('copy').value.slice(0,100)}))}catch{}
}
for(const id of ['base','ratio','leading','tracking','headFont','bodyFont','fg','bg','copy'])$(id).addEventListener('input',update);
document.querySelectorAll('[data-ratio]').forEach(b=>b.addEventListener('click',()=>{$('ratio').value=b.dataset.ratio;update()}));
document.querySelectorAll('[data-view]').forEach(b=>b.addEventListener('click',()=>{let view=b.dataset.view;document.querySelectorAll('[data-view]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));document.querySelectorAll('.preview-view').forEach(x=>x.hidden=x.id!==view)}));
$('fix').addEventListener('click',()=>{
 const original=current.fg;
 $('fg').value=readableInk(original,current.bg);
 update();
 $('fg').focus();
 $('fix-note').textContent='Ink changed from '+original+' to '+current.fg+' for AA normal text.';
});
$('swap').addEventListener('click',()=>{let fg=$('fg').value;$('fg').value=$('bg').value;$('bg').value=fg;update()});
$('reset').addEventListener('click',()=>{setInputs(defaults);$('copy').value='A little room to breathe.';update();$('exportStatus').textContent='Defaults restored.'});
$('copyCss').addEventListener('click',async()=>{const value=exportCSS(current);try{await navigator.clipboard.writeText(value);$('exportStatus').textContent='Copied CSS to clipboard.'}catch{const range=document.createRange();range.selectNodeContents($('cssCode'));const selection=getSelection();selection.removeAllRanges();selection.addRange(range);$('cssCode').focus();$('exportStatus').textContent='CSS selected. Use Ctrl+C or Copy.'}});
$('download').addEventListener('click',()=>{const blob=new Blob([exportCSS(current)],{type:'text/css'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='type-foundry.css';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);$('exportStatus').textContent='Your CSS download is ready.'});
update();
