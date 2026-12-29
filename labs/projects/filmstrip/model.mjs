export const TYPES=['Establishing','Wide','Medium','Close-up','Detail','Tracking'];
export const MOODS=['amber','blue','violet','teal','rose','mono'];
export const seed=[
  {id:'frame-01',title:'The approach',shot:'Establishing',duration:8,mood:'amber',notes:'A low horizon. The figure crosses the frame as the light begins to fall.'},
  {id:'frame-02',title:'A threshold',shot:'Wide',duration:6,mood:'blue',notes:'Hold on the doorway. Negative space creates a moment of anticipation.'},
  {id:'frame-03',title:'An interruption',shot:'Close-up',duration:4,mood:'violet',notes:'A sharp change in scale. Let the contrast carry the transition.'},
  {id:'frame-04',title:'Into the quiet',shot:'Tracking',duration:9,mood:'teal',notes:'Follow the movement towards the horizon, then hold.'}
];
export function clipTime(seconds){const n=Number(seconds);const s=Number.isFinite(n)?Math.max(0,Math.round(n)):0;return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')}
export function normalizeScene(s){return {id:String(s.id??''),title:String(s.title??'Untitled').trim().slice(0,72)||'Untitled',shot:TYPES.includes(s.shot)?s.shot:'Medium',duration:Math.max(1,Math.min(180,Math.round(Number(s.duration)||1))),mood:MOODS.includes(s.mood)?s.mood:'mono',notes:String(s.notes??'').slice(0,1200)}}
export function timeline(scenes){let t=0;return scenes.map(s=>{let start=t;t+=s.duration;return {...s,start,end:t}})}
export function totalDuration(scenes){return scenes.reduce((sum,s)=>sum+s.duration,0)}
export function moveScene(scenes,id,to){const from=scenes.findIndex(s=>s.id===id);if(from<0||!Number.isInteger(to)||to<0||to>=scenes.length||to===from)return [...scenes];let next=[...scenes];next.splice(to,0,next.splice(from,1)[0]);return next}
export function duplicateScene(scenes,id,newId){if(scenes.some(s=>s.id===newId))return [...scenes];const from=scenes.findIndex(s=>s.id===id);if(from<0)return [...scenes];let next=[...scenes];next.splice(from+1,0,{...scenes[from],id:newId,title:(scenes[from].title+' — copy').slice(0,72)});return next}
export function deserialize(raw){try{const v=JSON.parse(raw);if(!v||v.version!==1||!Array.isArray(v.scenes))return null;const seen=new Set(),scenes=[];for(const entry of v.scenes.slice(0,80)){if(!entry||typeof entry!=='object')continue;const s=normalizeScene(entry);if(!s.id||seen.has(s.id))continue;seen.add(s.id);scenes.push(s)}return {version:1,title:String(v.title??'Untitled storyboard').trim().slice(0,80)||'Untitled storyboard',scenes}}catch{return null}}

// Cuts are half-open intervals. The last frame remains visible at the end.
export function shotAt(cuts, seconds) {
 if(!cuts.length)return -1;
 const i=cuts.findIndex(cut=>seconds<cut.end);
 return i===-1 ? cuts.length-1 : i;
}
