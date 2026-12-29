import {launchBox,createTimer,remaining,start,pause,tick,reset,format,validateTimebox,sortBoxes,stats,createSession,restorePlan} from './model.mjs';
const $=id=>document.getElementById(id);
const storeKey='tempo:v1';
function read(){
 try{return restorePlan(localStorage.getItem(storeKey))}catch{return restorePlan(null)}
}
let {boxes,history,timer,selectedBoxId}=read();
function save(){try{localStorage.setItem(storeKey,JSON.stringify({boxes,history,timer,selectedBoxId}))}catch{/* storage is optional */}}
function make(tag,text,className){const el=document.createElement(tag);if(text!==undefined&&text!==null)el.textContent=text;if(className)el.className=className;return el}
function button(text,label,fn){const b=make('button',text,'mini-btn');b.type='button';b.title=label;b.setAttribute('aria-label',label);b.addEventListener('click',fn);return b}
function changeTimer(next,boxId=null){
 renderTimer();
 const isLive=timer.state==='running'||timer.state==='paused';
 const continuing=boxId!==null && boxId===selectedBoxId;
 if (isLive && !continuing && !window.confirm('Replace this interval and discard its remaining time?')) return;
 const now=Date.now();
 renderTimer(now);
 timer=boxId===null?next:launchBox(next,timer,selectedBoxId,now);
 selectedBoxId=boxId;
 save();renderTimer(now);renderBoxes();
 if(boxId!==null) $('toggle').focus();
}
const clock = new Intl.DateTimeFormat(undefined,{hour:'numeric',minute:'2-digit'});
function renderTimer(now=Date.now()){const previous=timer;timer=tick(timer,now);if(previous.state==='running'&&timer.state==='complete'){history.unshift(createSession(timer,previous.deadline));history=history.slice(0,100);save();renderHistory()}
 const ms=remaining(timer,now),state=timer.state;const str=format(ms);
 const finish = state==='running' ? 'Ends at '+clock.format(timer.deadline)
   : state==='complete' ? 'Saved to history' : state==='paused' ? 'Timer paused' : timer.minutes+' minutes · Silent';
 if($('finish').textContent!==finish)$('finish').textContent=finish;
 if(document.body.dataset.timer!==state)document.body.dataset.timer=state;
 const title = (state==='running'||state==='paused' ? str+' · ' : '') + 'Tempo';
 if(document.title!==title) document.title=title;
 if($('timeDisplay').textContent!==str)$('timeDisplay').textContent=str;const fraction=Math.min(1,Math.max(0,ms/(timer.minutes*60_000)));$('progress').setAttribute('stroke-dashoffset',String(804.248*(1-fraction)));const label=state==='running'?'IN PROGRESS':state==='paused'?'PAUSED':state==='complete'?'COMPLETE':'READY';if($('timerStatus').textContent!==label)$('timerStatus').textContent=label;const dialLabel={ready:'A MOMENT FOR YOU',running:'BE HERE NOW',paused:'TAKE YOUR TIME',complete:'WELL DONE'}[state];if($('dialLabel').textContent!==dialLabel)$('dialLabel').textContent=dialLabel;
 if($('sessionName').textContent!==timer.label){$('sessionName').textContent=timer.label;$('sessionName').title=timer.label}
 const toggle=$('toggle');const wording={ready:'Start '+(timer.kind==='break'?'break':'focus'),running:'Pause',paused:'Resume',complete:'Start again'}[state];if(toggle.dataset.state!==state||toggle.dataset.kind!==timer.kind){toggle.replaceChildren(make('span',state==='running'?'Ⅱ':'▶','play-icon'),document.createTextNode(wording));toggle.firstChild.setAttribute('aria-hidden','true');toggle.dataset.state=state;toggle.dataset.kind=timer.kind;}
 document.querySelectorAll('.mode').forEach(b=>{const active=selectedBoxId===null&&Number(b.dataset.minutes)===timer.minutes;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active))});
}
function renderBoxes(){const list=$('timeboxes');const focus=document.activeElement;const previousId=focus?.dataset?.boxId,previousAction=focus?.dataset?.action;list.replaceChildren();for(const box of sortBoxes(boxes)){const row=make('article',null,'box');row.classList.toggle('done',box.done);const strip=make('div',null,'stripe');strip.setAttribute('aria-hidden','true');const body=make('div');body.append(make('p',box.startTime+' · '+box.duration+' min'),make('h3',box.title));const actions=make('div',null,'box-actions');const launch=button('▶','Focus on '+box.title,()=>changeTimer(box,box.id));launch.classList.toggle('active',selectedBoxId===box.id);
 launch.setAttribute('aria-pressed',String(selectedBoxId===box.id));const mark=button(box.done?'✓':'○',(box.done?'Mark incomplete: ':'Mark complete: ')+box.title,()=>{box.done=!box.done;save();renderBoxes()}),remove=button('×','Remove '+box.title,()=>{if(!window.confirm('Remove "'+box.title+'"?'))return;boxes=boxes.filter(b=>b.id!==box.id);save();renderBoxes()});for(const [action, el] of [['launch',launch],['mark',mark],['remove',remove]]){el.dataset.boxId=box.id;el.dataset.action=action};actions.append(launch,mark,remove);row.append(strip,body,actions);list.append(row)}
 if(!boxes.length)list.append(make('div','Your day is a blank canvas. Add a timebox.','empty'));const total=boxes.reduce((s,b)=>s+b.duration,0);$('total').textContent=total>=60?Math.floor(total/60)+'h '+total%60+'m':total+' min';if(previousId){const replacement=[...list.querySelectorAll('button')].find(b=>b.dataset.boxId===previousId&&b.dataset.action===previousAction);(replacement||$('addToggle')).focus()}
}
function renderHistory(){const s=stats(history);$('focused').textContent=s.minutes>=60?Math.floor(s.minutes/60)+'h '+s.minutes%60+'m':s.minutes+'m';$('intervals').textContent=s.count;$('historyCount').textContent=history.length+' SESSION'+(history.length===1?'':'S');$('lastSession').textContent=s.last?new Date(s.last.finishedAt).toLocaleTimeString([], {hour:'numeric',minute:'2-digit'}):'—';$('historyList').replaceChildren();if(history.length===0){$('historyList').append(make('p','Your completed sessions will appear here.','history-empty'));return}for(const h of history.slice(0,8)){const row=make('div',null,'history-item');row.append(make('span',h.label+' · '+new Date(h.finishedAt).toLocaleDateString()),make('span',h.minutes+' min / '+h.kind));$('historyList').append(row)}}
document.querySelectorAll('.mode').forEach(b=>b.addEventListener('click',()=>{const min=Number(b.dataset.minutes);changeTimer(createTimer(min,min===5?'A little break':min===50?'Deep work':'Focus session',min===5?'break':'focus'))}));
$('toggle').addEventListener('click',()=>{const now=Date.now();renderTimer(now);if(timer.state==='running')timer=pause(timer,now);else{if(timer.state==='complete')timer=reset(timer);timer=start(timer,now)}save();renderTimer(now)});
$('reset').addEventListener('click',()=>{renderTimer();if(['running','paused'].includes(timer.state)&&!window.confirm('Reset this interval?'))return;timer=reset(timer);save();renderTimer()});
$('addToggle').addEventListener('click',()=>{const form=$('boxForm');form.hidden=!form.hidden;$('addToggle').setAttribute('aria-expanded',String(!form.hidden));if(!form.hidden)$('title').focus()});
$('boxForm').addEventListener('submit',e=>{e.preventDefault();if(boxes.length>=500){$('title').setCustomValidity('Remove a timebox before adding another (500 maximum).');$('title').reportValidity();return}const box=validateTimebox($('title').value,$('start').value,$('duration').value);if(!box){$('title').setCustomValidity('Enter a nonblank task name, a valid start time and a whole-number duration.');$('title').reportValidity();return}$('title').setCustomValidity('');boxes.push({...box,id:globalThis.crypto?.randomUUID?.()||Date.now()+'-'+Math.random(),done:false});save();renderBoxes();$('boxForm').reset();$('boxForm').hidden=true;$('addToggle').setAttribute('aria-expanded','false');$('addToggle').focus()});for(const id of ['title','start','duration'])$(id).addEventListener('input',()=>{$('title').setCustomValidity('')});
function setSolo(solo){
 document.body.classList.toggle('solo',solo);
 $('isolate').setAttribute('aria-pressed',String(solo));
 $('isolate').textContent=solo?'Show planner':'Timer only';
 $('isolate').focus();
}
$('isolate').addEventListener('click',()=>setSolo(!document.body.classList.contains('solo')));
document.addEventListener('keydown',e=>{
 if (e.key==='Escape' && document.body.classList.contains('solo')) setSolo(false);
});
$('date').textContent=new Date().toLocaleDateString(undefined,{weekday:'short',month:'short',day:'numeric'});renderBoxes();renderHistory();renderTimer();setInterval(()=>{if(timer.state==='running')renderTimer()},250);
