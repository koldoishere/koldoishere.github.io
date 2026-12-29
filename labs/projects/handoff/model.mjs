export const statuses=['Draft','Review','Ready','Shipped'];
export const kinds=['Navigation','Forms','Feedback','Data display','Foundations'];
export const initial=()=>[
{id:'HF-01',title:'Command palette',kind:'Navigation',status:'Review',summary:'Universal launcher for actions, navigation and recent items. Preserve the current workspace state on dismissal.',criteria:[{text:'Opens with the keyboard shortcut',done:true},{text:'Supports arrow key selection',done:true},{text:'Returns focus to opener on close',done:false}]},
{id:'HF-02',title:'Input field',kind:'Forms',status:'Ready',summary:'Single-line input with accessible labels, helpful context, and predictable feedback on errors.',criteria:[{text:'Label stays visible while typing',done:true},{text:'Error text is associated with input',done:true},{text:'Focus ring remains visible',done:true}]},
{id:'HF-03',title:'Toast system',kind:'Feedback',status:'Draft',summary:'Quiet confirmation and error messages with sensible timing. Messages are non-blocking and can be dismissed.',criteria:[{text:'Success and error variants are defined',done:true},{text:'Announce important updates politely',done:false},{text:'Provide dismissal control',done:false}]},
{id:'HF-04',title:'Table / compact',kind:'Data display',status:'Review',summary:'Dense but readable data rows, sortable headings and a persistent empty state.',criteria:[{text:'Headers identify column sort state',done:false},{text:'Text can wrap at mobile widths',done:true}]},
{id:'HF-05',title:'Primary button',kind:'Foundations',status:'Shipped',summary:'A single prominent action with clear disabled and loading states.',criteria:[{text:'Keyboard and pointer supported',done:true},{text:'States documented with token names',done:true}]},
{id:'HF-06',title:'Segmented control',kind:'Navigation',status:'Draft',summary:'Select one of several related views while retaining a consistent layout.',criteria:[{text:'Selected state announced to assistive tech',done:false},{text:'Labels wrap without overflow',done:false}]}
];
export const defaultTokens=()=>({ink:'#171717',surface:'#F8F5EF',accent:'#5D35F5',accentText:'#FFFFFF'});
export function validHex(v){return typeof v==='string'&&/^#[0-9a-fA-F]{6}$/.test(v)}
function lum(hex){let n=hex.slice(1).match(/../g).map(x=>parseInt(x,16)/255).map(c=>c<=.04045?c/12.92:((c+.055)/1.055)**2.4);return .2126*n[0]+.7152*n[1]+.0722*n[2]}
export function contrast(a,b){if(!validHex(a)||!validHex(b))return null;const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)}
const clean=(v,max)=>typeof v==='string'?v.trim().slice(0,max):'';
export function validateSpec(s){
 if(!s||typeof s!=='object')return null;
 const id=clean(s.id,40),title=clean(s.title,80);
 if(!id||!title||!kinds.includes(s.kind)||!statuses.includes(s.status))return null;
 const criteria=Array.isArray(s.criteria)?s.criteria.slice(0,12).map(c=>({text:clean(c?.text,200),done:c?.done===true})).filter(c=>c.text):[];
 return {id,title,kind:s.kind,status:s.status,summary:clean(s.summary,500),criteria};
}
export function load(raw){try{const obj=JSON.parse(raw);if(!obj||!Array.isArray(obj.specs)||obj.specs.length>100)throw 0;let all=obj.specs.map(validateSpec);if(all.some(x=>!x)||new Set(all.map(s=>s.id)).size!==all.length)throw 0;const tok=Object.fromEntries(Object.entries(defaultTokens()).map(([k,v])=>[k,validHex(obj.tokens?.[k])?obj.tokens[k].toUpperCase():v]));return {specs:all,tokens:tok}}catch{return {specs:initial(),tokens:defaultTokens()}}}
export function upsert(specs,item){const s=validateSpec(item);if(!s)return specs;return specs.some(x=>x.id===s.id)?specs.map(x=>x.id===s.id?s:x):specs.length<100?[...specs,s]:specs}
export function toggle(specs,id,index){return specs.map(s=>s.id===id?{...s,criteria:s.criteria.map((a,i)=>i===index?{...a,done:!a.done}:a)}:s)}
export function filter(specs,status,query){const q=query.toLowerCase().trim();return specs.filter(s=>(status==='All'||s.status===status)&&[s.title,s.id,s.kind,s.summary,...s.criteria.map(a=>a.text)].join(' ').toLowerCase().includes(q))}
export function metrics(specs){const done=specs.reduce((n,s)=>n+s.criteria.filter(a=>a.done).length,0),total=specs.reduce((n,s)=>n+s.criteria.length,0);return {done,total,percent:total?Math.round(done/total*100):0,ready:specs.filter(s=>['Ready','Shipped'].includes(s.status)).length}}
export function nextId(specs){let n=1;while(specs.some(s=>s.id==='HF-'+String(n).padStart(2,'0')))n++;return 'HF-'+String(n).padStart(2,'0')}
const md=s=>s.replace(/[\x00-\x1f]/g,' ').replace(/[\\`*_{}\[\]<>#+.!|]/g,'\\$&');
export function markdown(specs,tokens){return ['# Handoff — component specifications','',...specs.flatMap(s=>['## '+md(s.title),'','**'+md(s.id)+' · '+md(s.kind)+' · '+md(s.status)+'**','',md(s.summary),'',...s.criteria.map(c=>'- ['+(c.done?'x':' ')+'] '+md(c.text)),'']),'## Design tokens','',...Object.entries(tokens).map(([k,v])=>'- '+k+': '+v),''].join('\n')}

// Preserve each unchanged criterion's completion state once, including duplicates.
export function reconcileCriteria(prior,lines){const queues=new Map();for(const c of prior??[]){const queue=queues.get(c.text)??[];queue.push(c.done===true);queues.set(c.text,queue)}return lines.map(text=>({text,done:queues.get(text)?.shift()??false}))}

// An empty definition of done should stay visible during a review.
export function requiresWork(spec){
  return spec.criteria.length===0||spec.criteria.some(criterion=>!criterion.done);
}
export function cssTokens(tokens){
  const declarations=Object.entries(defaultTokens()).map(([key,fallback])=>{
    const name=key.replace(/[A-Z]/g,c=>'-'+c.toLowerCase());
    return '  --'+name+': '+(validHex(tokens?.[key])?tokens[key].toUpperCase():fallback)+';';
  });
  return [':root {',...declarations,'}',''].join('\n');
}
