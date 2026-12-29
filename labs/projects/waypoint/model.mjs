export const DAYS = [
  {id:'one',label:'Day 01',date:'Monday, 12 May',title:'The slow arrival',subtitle:'Harborside walks, old streets & sunset cafés.'},
  {id:'two',label:'Day 02',date:'Tuesday, 13 May',title:'Into the hills',subtitle:'Discover the quiet mountain terraces and gardens.'},
  {id:'three',label:'Day 03',date:'Wednesday, 14 May',title:'A little longer',subtitle:'Market stalls, museums and one last coastal view.'},
];
const seed=[
 {id:'a',day:'one',name:'Harbor promenade',start:'09:00',duration:90,cost:0,place:'Port district',note:'A gentle walk beside the pale-blue water.',kind:'Walk'},
 {id:'b',day:'one',name:'Breakfast at Sol House',start:'10:45',duration:60,cost:18,place:'Saffron Lane',note:'Coffee, pastries and a shaded terrace.',kind:'Food'},
 {id:'c',day:'one',name:'Tile & light gallery',start:'14:00',duration:120,cost:12,place:'Old Quarter',note:'Ceramics, regional patterns and an airy courtyard.',kind:'Culture'},
 {id:'d',day:'one',name:'Golden hour lookout',start:'17:30',duration:75,cost:0,place:'Cape Point',note:'Watch the harbor shift into evening colors.',kind:'Walk'},
 {id:'e',day:'two',name:'Terrace garden path',start:'09:30',duration:120,cost:8,place:'Cedar Hills',note:'A loop through terraced gardens.',kind:'Walk'},
 {id:'f',day:'two',name:'Lunch by the olive grove',start:'12:30',duration:90,cost:25,place:'Olive Court',note:'A quiet afternoon lunch.',kind:'Food'},
 {id:'g',day:'two',name:'Pottery workshop',start:'15:00',duration:90,cost:28,place:'Artisan Lane',note:'Discover how patterned clay tiles are made.',kind:'Culture'},
 {id:'h',day:'three',name:'Morning market',start:'09:00',duration:90,cost:10,place:'Market Square',note:'Browse flowers, spices and small keepsakes.',kind:'Food'},
 {id:'i',day:'three',name:'Lighthouse museum',start:'11:15',duration:80,cost:9,place:'Sea Wall',note:'A little history of the fictional coast.',kind:'Culture'},
 {id:'j',day:'three',name:'Last sea breeze',start:'16:00',duration:45,cost:0,place:'South Bay',note:'One final walk before departure.',kind:'Walk'}
];
export const initialState=()=>({activities:seed.map(x=>({...x})),day:'one'});
export const kinds=['Walk','Food','Culture','Other'];
export function validActivity(a){return a && typeof a.id==='string' && typeof a.name==='string'&&a.name.trim().length>0&&a.name.length<=90&&DAYS.some(d=>d.id===a.day)&&/^([01]\d|2[0-3]):[0-5]\d$/.test(a.start)&&Number.isInteger(a.duration)&&a.duration>=5&&a.duration<=720&&Number.isFinite(a.cost)&&a.cost>=0&&a.cost<=100000&&typeof a.place==='string'&&a.place.length<=80&&typeof a.note==='string'&&a.note.length<=240&&kinds.includes(a.kind)}
export function restore(raw){try{const s=JSON.parse(raw); if(s && Array.isArray(s.activities)&&s.activities.length<=400&&s.activities.every(validActivity)&&new Set(s.activities.map(x=>x.id)).size===s.activities.length&&DAYS.some(d=>d.id===s.day))return s}catch{} return initialState()}
export function summary(items){return {count:items.length,cost:Math.round(items.reduce((v,x)=>v+x.cost,0)*100)/100,minutes:items.reduce((v,x)=>v+x.duration,0)}}
export function portion(start){const hour=Number(start.slice(0,2));return hour<12?'morning':hour<17?'afternoon':'evening'}
export function select(items,{day,cost='all',time='all',query=''}){const q=query.toLocaleLowerCase().trim();return items.filter(x=>x.day===day&&(cost==='all'||(cost==='free'?x.cost===0:x.cost>0))&&(time==='all'||time===portion(x.start))&&(!q||[x.name,x.place,x.note,x.kind].some(s=>s.toLocaleLowerCase().includes(q))))}
export function move(items,id,delta,visibleIds=null){const index=items.findIndex(a=>a.id===id);if(index<0||![-1,1].includes(delta))return items;const inDay=items.map((x,i)=>[x,i]).filter(([x])=>x.day===items[index].day&&(!visibleIds||visibleIds.includes(x.id)));const dayIndex=inDay.findIndex(([,i])=>i===index),target=inDay[dayIndex+delta];if(dayIndex<0||!target)return items;const copy=items.slice();[copy[index],copy[target[1]]]=[copy[target[1]],copy[index]];return copy}
export const formatDuration=m=>m>=60?`${Math.floor(m/60)}h${m%60?' '+m%60+'m':''}`:`${m}m`;
export function csv(items){const row=(values)=>values.map(v=>{const str=String(v);return '"'+(/^(?:[\s\uFEFF]*[=+\-@]|[\t\r\n])/.test(str)?"'"+str:str).replaceAll('"','""')+'"'}).join(',');return [row(['Day','Activity','Time','Duration (mins)','Cost (fictional credits)','Place','Category','Notes']),...items.map(a=>row([DAYS.find(d=>d.id===a.day).label,a.name,a.start,a.duration,a.cost,a.place,a.kind,a.note]))].join('\r\n')}

// Evaluate the whole itinerary, including visits that run into the next day.
export function overlaps(items) {
  const sorted = items.map(item => {
    const [h, m] = item.start.split(':').map(Number);
    const start = DAYS.findIndex(d => d.id === item.day) * 1440 + h * 60 + m;
    return { id: item.id, start, end: start + item.duration };
  }).sort((a, b) => a.start - b.start);
  const conflicts = new Set();
  let latest;
  for (const current of sorted) {
    if (latest && current.start < latest.end) {
      conflicts.add(latest.id);
      conflicts.add(current.id);
    }
    if (!latest || current.end > latest.end) latest = current;
  }
  return conflicts;
}
