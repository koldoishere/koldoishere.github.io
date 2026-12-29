export const MAX_DURATION=180;
export const createTimer=(minutes=25,label='Focus session',kind='focus')=>({minutes,label,kind,remainingMs:minutes*60_000,deadline:null,state:'ready'});
export function remaining(timer,now){return timer.state==='running'?Math.max(0,timer.deadline-now):timer.remainingMs}
export function start(timer,now){if(timer.state==='running'||timer.state==='complete')return timer;return {...timer,deadline:now+timer.remainingMs,state:'running'}}
export function pause(timer,now){if(timer.state!=='running')return timer;const left=remaining(timer,now);return {...timer,deadline:null,remainingMs:left,state:left===0?'complete':'paused'}}
export function tick(timer,now){if(timer.state==='running'&&remaining(timer,now)===0)return {...timer,deadline:null,remainingMs:0,state:'complete'};return timer}
export function reset(timer){return createTimer(timer.minutes,timer.label,timer.kind)}
export function format(ms){const seconds=Math.ceil(Math.max(ms,0)/1000);return String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0')}
export function validateTimebox(title,startTime,duration){if(typeof title!=='string'||typeof startTime!=='string')return null;const t=title.trim(),d=Number(duration);if(!t||t.length>70||!/^([01][0-9]|2[0-3]):[0-5][0-9]$/.test(startTime)||!Number.isInteger(d)||d<1||d>MAX_DURATION)return null;return {title:t,startTime,duration:d}}
export function sortBoxes(boxes){return [...boxes].sort((a,b)=>a.startTime.localeCompare(b.startTime))}
export function stats(sessions){const focused=sessions.filter(s=>s.kind==='focus');return {minutes:focused.reduce((sum,s)=>sum+s.minutes,0),count:focused.length,last:focused[0]||null}}
export function createSession(timer,now){return {label:timer.label,kind:timer.kind,minutes:timer.minutes,finishedAt:new Date(now).toISOString()}}
export const defaultBoxes=[{id:'sample-a',title:'Plan the week',startTime:'09:00',duration:25,done:false},{id:'sample-b',title:'Design exploration',startTime:'10:00',duration:50,done:false},{id:'sample-c',title:'Review and reflect',startTime:'14:30',duration:20,done:false}];

// Persisted data is untrusted. Canonicalize fields and reject duplicate IDs and malformed timers.
export function restorePlan(raw,now=Date.now()){
 let value;
 try{value=typeof raw==='string'?JSON.parse(raw):raw}catch{}
 const boxes=[],seen=new Set();
 for(const b of (Array.isArray(value?.boxes)?value.boxes:defaultBoxes).slice(0,500)){
   const data=b&&validateTimebox(b.title,b.startTime,b.duration);
   if(!data||typeof b.id!=='string'||!b.id||seen.has(b.id))continue;
   seen.add(b.id);boxes.push({...data,id:b.id,done:!!b.done});
 }
 const history=(Array.isArray(value?.history)?value.history:[]).filter(s=>s&&typeof s.label==='string'&&['focus','break'].includes(s.kind)&&Number.isInteger(s.minutes)&&s.minutes>0&&s.minutes<=MAX_DURATION&&Number.isFinite(Date.parse(s.finishedAt))).slice(0,100);
 const t=value?.timer;
 let timer=createTimer(), selectedBoxId=null;
 if(t&&Number.isInteger(t.minutes)&&t.minutes>=1&&t.minutes<=MAX_DURATION&&typeof t.label==='string'&&t.label.length<=70&&['focus','break'].includes(t.kind)&&['ready','running','paused','complete'].includes(t.state)&&Number.isFinite(t.remainingMs)&&t.remainingMs>=0&&t.remainingMs<=t.minutes*60_000&&(t.state==='running'?Number.isFinite(t.deadline)&&t.deadline-now<=t.minutes*60_000:t.deadline===null)){
   timer={minutes:t.minutes,label:t.label,kind:t.kind,remainingMs:t.remainingMs,deadline:t.deadline,state:t.state};
   selectedBoxId=typeof value.selectedBoxId==='string'?value.selectedBoxId:null;
 }
 return {boxes,history,timer,selectedBoxId};
}

// Replaying the same timebox resumes its saved remainder, including after reload.
export function launchBox(box, timer, selectedBoxId, now) {
 const same=selectedBoxId===box.id;
 if (same && timer.state==='running') return timer;
 if (same && timer.state==='paused') return start(timer,now);
 return start(createTimer(box.duration,box.title),now);
}
